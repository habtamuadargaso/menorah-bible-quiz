"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import { playButtonClick } from "@/lib/sound";
import type { LangCode } from "@/lib/i18n/locales";
import {
  applyRoomRealtimeUpdate,
  advancePhaseIfExpired,
  canSubmitLiveBattleAnswer,
  endBattleIfHostDisconnected,
  ensureAnonymousSession,
  fetchMyAnswers,
  fetchRoomByCode,
  fetchRoomPlayers,
  fetchRoomQuestion,
  HOST_RECONNECT_GRACE_MS,
  isConnected,
  isLiveBattleTerminated,
  leaveRoom,
  resolveRoundIfExpired,
  setPlayerLanguage,
  startHeartbeat,
  submitAnswer,
  toggleReady,
  type AnswerRow,
  type RoomPlayerState,
  type RoomQuestionView,
  type RoomState,
} from "@/lib/liveBattleRoom";
import Countdown from "@/components/multiplayer/Countdown";
import PlayerLobby from "@/components/multiplayer/player/PlayerLobby";
import PlayerQuestion from "@/components/multiplayer/player/PlayerQuestion";
import PlayerQuitDialog from "@/components/multiplayer/player/PlayerQuitDialog";
import BrandedLoadingState from "@/components/ui/BrandedLoadingState";
import PlayerRoundResult from "@/components/multiplayer/player/PlayerRoundResult";
import PlayerFinalResult from "@/components/multiplayer/player/PlayerFinalResult";
import HostLeaderboard from "@/components/multiplayer/host/HostLeaderboard";
import MobileBottomNav from "@/components/mobile/MobileBottomNav";
import BattleEndedScreen from "@/components/multiplayer/BattleEndedScreen";

export default function PlayerRoomPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const code = (params.code ?? "").toUpperCase();

  const [room, setRoom] = useState<RoomState | null>(null);
  const [players, setPlayers] = useState<RoomPlayerState[]>([]);
  const [question, setQuestion] = useState<RoomQuestionView | null>(null);
  const [myAnswers, setMyAnswers] = useState<AnswerRow[]>([]);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionState, setConnectionState] = useState<"connected" | "reconnecting" | "disconnected">("reconnecting");
  const [quitDialogOpen, setQuitDialogOpen] = useState(false);

  // This player's OWN display language — read from their room_players row,
  // never from room.language (that's the host's language and only ever
  // drives the host's own screen). A ref because it needs to be read
  // synchronously from realtime callbacks without becoming a dependency
  // that re-subscribes the channel on every language change.
  const myLanguageRef = useRef<LangCode>("en");

  // Guards the "battle ended" transition so it runs its cleanup exactly
  // once no matter how many terminated-status row updates arrive (Supabase
  // Realtime can redeliver on reconnect) — every effect/callback below that
  // could otherwise keep driving gameplay forward checks this first.
  const hasEndedRef = useRef(false);

  const refreshPlayers = useCallback(async (roomId: string) => {
    try {
      setPlayers(await fetchRoomPlayers(roomId));
    } catch (err) {
      console.error("Failed to refresh players:", err);
    }
  }, []);

  // Phase transitions fire in quick succession (question -> reveal is only
  // ROUND_SECONDS, reveal -> leaderboard -> countdown -> question(next) can
  // be under 15s total), and each one kicks off its own independent
  // fetchRoomQuestion() network round-trip. Nothing about Supabase realtime
  // or fetch guarantees those round-trips SETTLE in the order they were
  // ISSUED — a slow "reveal question N" response can resolve after a
  // faster "question N+1" response and silently revert `question` back to
  // N, which then makes N's real answer look like it belongs to N+1. This
  // request-id guard discards any response that isn't from the most
  // recently issued call, so only the latest request can ever reach
  // setQuestion.
  const questionRequestRef = useRef(0);
  const refreshQuestion = useCallback(async (roomId: string, lang: RoomState["language"]) => {
    const requestId = ++questionRequestRef.current;
    try {
      const q = await fetchRoomQuestion(roomId, lang);
      if (questionRequestRef.current !== requestId) return null; // superseded by a newer request
      // Mission 13: `lang` here is THIS player's own room_players.language_code,
      // never the room's/host's language — see myLanguageRef below. When
      // this player's language has no published translation for the
      // current question, get_room_question() still returns English text
      // (translationAvailable: false flags it) rather than nothing, so the
      // player always has a playable question; the UI shows an explicit
      // "Translation unavailable. Showing English." banner instead of
      // silently pretending it's a real translation. This never affects
      // any other player, since each fetch is scoped to its own lang.
      setQuestion(q);
      return q;
    } catch (err) {
      console.error("Failed to load question:", err);
      return null;
    }
  }, []);

  // fetchMyAnswers() re-reads the player's ENTIRE answer history for the
  // room and replaces `myAnswers` wholesale. If that read was issued right
  // as the previous question moved to "reveal" (before the player even
  // reached the next question), and it resolves late, a blind replace
  // would wipe out the optimistic entry handleSelectAnswer just added for
  // the new question — making an already-submitted answer look unanswered
  // again. Merge instead: trust the fetched (authoritative) rows, but keep
  // any still-pending optimistic entry the fetch doesn't yet know about.
  const refreshMyAnswers = useCallback(async (roomId: string, playerId: string) => {
    try {
      const fetched = await fetchMyAnswers(roomId, playerId);
      setMyAnswers((prev) => {
        const fetchedRoomQuestionIds = new Set(fetched.map((a) => a.roomQuestionId));
        const stillPendingOptimistic = prev.filter(
          (a) => a.id.startsWith("pending-") && !fetchedRoomQuestionIds.has(a.roomQuestionId)
        );
        return [...fetched, ...stillPendingOptimistic];
      });
    } catch (err) {
      console.error("Failed to load my answers:", err);
    }
  }, []);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    let stopHeartbeat: (() => void) | null = null;

    async function init() {
      try {
        const { userId } = await ensureAnonymousSession();
        if (cancelled) return;

        const initialRoom = await fetchRoomByCode(code);
        if (!initialRoom) {
          setError(t.multiplayerLobby.roomNotFoundMessage);
          setIsLoading(false);
          return;
        }

        const existingPlayers = await fetchRoomPlayers(initialRoom.id);
        const mine = existingPlayers.find((p) => p.playerId === userId);

        // Mission 13: language is chosen on the join screen, before a
        // player ever reaches this page — so if this device hasn't joined
        // yet, send it through that flow instead of auto-joining here with
        // whatever the room's (host's) language happens to be.
        if (!mine) {
          router.replace(`/multiplayer/join?code=${initialRoom.code}`);
          return;
        }
        setPlayers(existingPlayers);
        myLanguageRef.current = mine.languageCode;

        if (cancelled) return;
        setMyPlayerId(userId);
        setPlayerName(mine.displayName);
        setRoom(initialRoom);

        if (isLiveBattleTerminated(initialRoom.status)) {
          hasEndedRef.current = true;
          setIsLoading(false);
          return;
        }

        if (initialRoom.status === "question" || initialRoom.status === "reveal") {
          await refreshQuestion(initialRoom.id, myLanguageRef.current);
        }
        if (initialRoom.status !== "waiting") {
          await refreshMyAnswers(initialRoom.id, userId);
        }
        stopHeartbeat = startHeartbeat(initialRoom.id, userId);
        setIsLoading(false);

        const supabase = createClient();
        const channel = supabase
          .channel(`player-room-${initialRoom.id}`)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "rooms", filter: `id=eq.${initialRoom.id}` },
            async (payload) => {
              // Once this client has already transitioned to "ended" there
              // is nothing left to react to — ignore any further row
              // update, including a redelivered/duplicate terminated event.
              if (hasEndedRef.current) return;

              const row = payload.new as Record<string, unknown>;
              if (!row || payload.eventType === "DELETE") {
                setError(t.multiplayerPlayer.errorExpiredRoom);
                return;
              }
              const nextStatus = row.status as string;
              setRoom((prev) => (prev ? applyRoomRealtimeUpdate(prev, row) : prev));
              if (isLiveBattleTerminated(nextStatus)) {
                // Atomic, one-time transition into the ended state: stop
                // the heartbeat, invalidate any in-flight question fetch
                // and answer submission, drop the current question so no
                // stale gameplay UI can render, and stop listening — no
                // further row update can move this player past "ended".
                hasEndedRef.current = true;
                stopHeartbeat?.();
                stopHeartbeat = null;
                questionRequestRef.current += 1;
                submittingForRoomQuestionRef.current = null;
                setQuestion(null);
                void supabase.removeChannel(channel);
              } else if (nextStatus === "question") {
                await refreshQuestion(initialRoom.id, myLanguageRef.current);
              } else if (nextStatus === "reveal") {
                await refreshQuestion(initialRoom.id, myLanguageRef.current);
                await refreshMyAnswers(initialRoom.id, userId);
              } else if (nextStatus === "finished") {
                await refreshMyAnswers(initialRoom.id, userId);
              }
            }
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${initialRoom.id}` },
            () => {
              void refreshPlayers(initialRoom.id);
            }
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") setConnectionState("connected");
            else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setConnectionState("disconnected");
            else setConnectionState("reconnecting");
          });

        return () => {
          supabase.removeChannel(channel);
        };
      } catch (err) {
        console.error("Player room init error:", err);
        setError(t.multiplayerLobby.errorGeneric);
        setIsLoading(false);
      }
    }

    let cleanupChannel: (() => void) | undefined;
    init().then((cleanup) => {
      cleanupChannel = cleanup;
    });

    return () => {
      cancelled = true;
      stopHeartbeat?.();
      cleanupChannel?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // Safety net for a disconnected host: resolve_round_if_expired() is a
  // server-verified no-op unless the question's deadline has genuinely
  // passed, so it's safe for every player's client (not just the host's) to
  // call it once their own synced countdown reaches zero. If the host is
  // present, its own resolveRound() call normally wins the race and this
  // becomes a harmless no-op; if the host has disconnected, the round still
  // resolves the moment any connected player's timer expires, instead of
  // the room staying stuck until the host reconnects.
  useEffect(() => {
    if (!room || room.status !== "question" || !room.questionEndsAt) return;
    const msRemaining = new Date(room.questionEndsAt).getTime() - Date.now();
    const timeout = window.setTimeout(
      () => {
        if (hasEndedRef.current) return; // battle ended while this timer was pending
        void resolveRoundIfExpired(room.id).catch((err) => console.error("resolveRoundIfExpired failed:", err));
      },
      Math.max(0, msRemaining) + 500
    );
    return () => window.clearTimeout(timeout);
  }, [room]);

  // Refresh/close/temporary network loss all stop the host heartbeat. Give
  // it a short reconnect window, then ask the database to atomically verify
  // the heartbeat age before ending anything. A normal player's client can
  // call this check but cannot end a healthy room.
  useEffect(() => {
    if (!room || room.status === "finished" || isLiveBattleTerminated(room.status)) return;
    const host = players.find((player) => player.playerId === room.hostId);
    if (!host) return;
    const delay = Math.max(0, new Date(host.lastSeenAt).getTime() + HOST_RECONNECT_GRACE_MS - Date.now());
    const timeout = window.setTimeout(() => {
      if (hasEndedRef.current) return; // battle ended while this timer was pending
      void endBattleIfHostDisconnected(room.id).catch((err) => console.error("Host disconnect termination check failed:", err));
    }, delay + 250);
    return () => window.clearTimeout(timeout);
  }, [players, room]);

  // Backstop for a disconnected host during countdown/reveal/leaderboard —
  // see the identical effect on the host page for the full rationale. Every
  // player's client independently schedules this, so the room can't stay
  // frozen just because the host's own tab is gone.
  useEffect(() => {
    if (!room) return;
    if (room.status !== "countdown" && room.status !== "reveal" && room.status !== "leaderboard") return;
    if (!room.phaseEndsAt) return;
    const msRemaining = new Date(room.phaseEndsAt).getTime() - Date.now();
    const timeout = window.setTimeout(() => {
      if (hasEndedRef.current) return; // battle ended while this timer was pending
      void advancePhaseIfExpired(room.id).catch((err) => console.error("advancePhaseIfExpired failed:", err));
    }, Math.max(0, msRemaining) + 500);
    return () => window.clearTimeout(timeout);
  }, [room]);

  // Keeps myLanguageRef current whenever this player's own room_players row
  // changes — covers "change language while waiting" (handleChangeLanguage
  // below updates the row via the server, which comes back through the
  // room_players realtime subscription into `players`) as well as another
  // tab/device changing it. Never fires mid-question, since the language
  // picker is only shown in the waiting room and set_room_player_language()
  // itself refuses the change once the room has left "waiting".
  useEffect(() => {
    const mine = players.find((p) => p.playerId === myPlayerId);
    if (mine) myLanguageRef.current = mine.languageCode;
  }, [players, myPlayerId]);

  async function handleToggleReady() {
    if (!room || !myPlayerId) return;
    const mine = players.find((p) => p.playerId === myPlayerId);
    try {
      await toggleReady(room.id, myPlayerId, !mine?.isReady);
    } catch (err) {
      console.error("Toggle ready failed:", err);
    }
  }

  async function handleChangeLanguage(languageCode: LangCode) {
    if (!room || !myPlayerId) return;
    try {
      await setPlayerLanguage(room.id, languageCode);
      myLanguageRef.current = languageCode;
      setPlayers((prev) => prev.map((p) => (p.playerId === myPlayerId ? { ...p, languageCode } : p)));
    } catch (err) {
      console.error("Change language failed:", err);
    }
  }

  // Belt-and-suspenders against a double submission for the same question:
  // `currentMyAnswer` (React state) is the primary guard, but state updates
  // aren't synchronous, so two clicks/keypresses in the same tick could both
  // read it as null. This ref is set synchronously before anything async
  // happens, so the second call bails immediately regardless of render
  // timing. The server's unique(room_question_id, player_id) constraint
  // (see submit_answer's already_submitted check) is the final backstop.
  const submittingForRoomQuestionRef = useRef<string | null>(null);

  async function handleSelectAnswer(index: number) {
    if (!room || !question || !myPlayerId) return;
    if (hasEndedRef.current || !canSubmitLiveBattleAnswer(room.status)) return;
    if (currentMyAnswer) return; // this question already has a real answer on record
    if (submittingForRoomQuestionRef.current === question.roomQuestionId) return; // a submission is already in flight
    submittingForRoomQuestionRef.current = question.roomQuestionId;
    playButtonClick();

    const optimistic: AnswerRow = {
      id: `pending-${question.roomQuestionId}`,
      roomQuestionId: question.roomQuestionId,
      playerId: myPlayerId,
      selectedAnswer: index,
      isCorrect: false,
      responseTimeMs: 0,
      pointsAwarded: 0,
      submittedAt: new Date().toISOString(),
    };
    setMyAnswers((prev) => [...prev, optimistic]);
    try {
      const result = await submitAnswer(room.id, question.roomQuestionId, index);
      setMyAnswers((prev) =>
        prev.map((a) => (a.id === optimistic.id ? { ...a, isCorrect: result.isCorrect } : a))
      );
    } catch (err) {
      console.error("Submit answer failed:", err);
      setMyAnswers((prev) => prev.filter((a) => a.id !== optimistic.id));
      setError(t.multiplayerPlayer.errorAnswerFailed);
    } finally {
      if (submittingForRoomQuestionRef.current === question.roomQuestionId) {
        submittingForRoomQuestionRef.current = null;
      }
    }
  }

  async function handlePlayAgain() {
    if (room && myPlayerId) {
      try {
        await leaveRoom(room.id, myPlayerId, false);
      } catch (err) {
        console.error("Leave room failed:", err);
      }
    }
    router.push("/multiplayer");
  }

  // Player-initiated quit mid-battle. Reuses the same leaveRoom() path as
  // handleLeave/handlePlayAgain (isHost: false just deletes this player's
  // own room_players row) — the host, room lifecycle, and every other
  // player are untouched. Setting hasEndedRef stops this client's own
  // timers/realtime handling and blocks any further answer submission
  // immediately, the same guard the terminated-battle transition uses,
  // without changing what `battleTerminated`/room.status render for anyone.
  async function handleQuitBattle() {
    setQuitDialogOpen(false);
    if (!room || !myPlayerId) return;
    hasEndedRef.current = true;
    questionRequestRef.current += 1;
    submittingForRoomQuestionRef.current = null;
    try {
      await leaveRoom(room.id, myPlayerId, false);
    } catch (err) {
      console.error("Quit battle failed:", err);
    }
    router.push("/multiplayer");
  }

  async function handleLeave() {
    if (room && myPlayerId) {
      try {
        await leaveRoom(room.id, myPlayerId, false);
      } catch (err) {
        console.error("Leave room failed:", err);
      }
    }
    router.push("/");
  }

  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-4 text-center text-[#c6cbd6]"
        style={{ background: "linear-gradient(165deg,#080d22 0%,#171034 45%,#080d22 100%)" }}
      >
        <BrandedLoadingState label={t.multiplayerLobby.loadingLobby} />
      </main>
    );
  }

  if (error || !room || !myPlayerId) {
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center text-[#f3efe2]"
        style={{ background: "linear-gradient(165deg,#080d22 0%,#171034 45%,#080d22 100%)" }}
      >
        <p role="alert" className="text-lg font-semibold">
          {error ?? t.multiplayerLobby.roomNotFoundMessage}
        </p>
        <button
          type="button"
          onClick={() => router.push("/multiplayer")}
          className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-[#c6cbd6] outline-none transition-colors hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-gold-300"
        >
          {t.multiplayerLobby.backToHome}
        </button>
      </main>
    );
  }

  const myPlayer = players.find((p) => p.playerId === myPlayerId);
  // room.status/currentQuestion update synchronously the instant a new
  // question starts (straight from the realtime payload), but `question`
  // only catches up once its own async fetch resolves — there's a real
  // render in between where room.status already says "question" (new)
  // while `question` still holds the PREVIOUS question's data. Rendering
  // that stale object as if it were the current one is exactly what makes
  // a brand-new question look pre-answered (it correctly matches the
  // player's real answer to the OLD question). Only trust `question` once
  // its own question_number actually matches the room's current one.
  const questionIsFresh = question !== null && question.questionNumber === room.currentQuestion;
  const currentMyAnswer =
    question && questionIsFresh ? myAnswers.find((a) => a.roomQuestionId === question.roomQuestionId) ?? null : null;
  // The host's own room_players row is only there so they can be listed in
  // the lobby — they never compete, so leave them out of rank/leaderboard views.
  const competitivePlayers = players.filter((p) => p.playerId !== room.hostId);

  // Orchestration (starting the battle, advancing reveal -> leaderboard ->
  // next question) is host-driven — there is no backend scheduler in this
  // project to take over if the host's browser disconnects. The one
  // exception is the question timer itself (resolveRoundIfExpired above,
  // which any connected player's client can trigger once it genuinely
  // expires). For every other phase, surface the host's connection state
  // clearly instead of leaving the player looking at a silently frozen
  // screen with no explanation.
  const hostPlayer = players.find((p) => p.playerId === room.hostId);
  const battleTerminated = isLiveBattleTerminated(room.status);
  const hostDisconnected = room.status !== "finished" && !battleTerminated && hostPlayer !== undefined && !isConnected(hostPlayer.lastSeenAt);
  // "Active gameplay" for the quit button = the match has started (past the
  // waiting lobby) and hasn't already ended/finished for everyone.
  const battleActive = !battleTerminated && room.status !== "waiting" && room.status !== "finished";

  const phaseLabelKey = `phase${room.status.charAt(0).toUpperCase()}${room.status.slice(1)}` as
    | "phaseWaiting"
    | "phaseCountdown"
    | "phaseQuestion"
    | "phaseReveal"
    | "phaseLeaderboard"
    | "phaseFinished";
  const phaseAnnouncement = battleTerminated
    ? "Battle Ended"
    : t.battleShared.phaseChangedAnnouncement.replace("{phase}", t.battleShared[phaseLabelKey]);

  // Checked ahead of the switch (rather than as one more `case`) so any
  // terminated status — including a future value the RoomPhase union below
  // doesn't literally enumerate — always wins and renders the ended screen,
  // instead of silently falling through to `default: content = null`.
  let content: ReactNode = null;
  if (battleTerminated) {
    content = <BattleEndedScreen onLeave={handleLeave} />;
  } else {
    switch (room.status) {
      case "waiting":
      content = (
        <PlayerLobby
          t={t}
          roomCode={room.code}
          playerName={playerName}
          hostId={room.hostId}
          myPlayerId={myPlayerId}
          players={players}
          isReady={myPlayer?.isReady ?? false}
          onToggleReady={handleToggleReady}
          myLanguageCode={myPlayer?.languageCode ?? "en"}
          onChangeLanguage={handleChangeLanguage}
          level={room.gameLevel}
          categoryId={room.categoryId}
        />
      );
      break;
      case "countdown":
      content = <Countdown goLabel={t.multiplayerLobby.countdownGo} onComplete={() => {}} />;
      break;
      case "question":
      content = question && questionIsFresh ? (
        <PlayerQuestion
          key={question.roomQuestionId}
          t={t}
          question={question}
          questionCount={room.questionCount}
          level={room.gameLevel}
          questionEndsAt={room.questionEndsAt}
          score={myPlayer?.score ?? 0}
          streak={myPlayer?.currentStreak ?? 0}
          selectedAnswer={currentMyAnswer?.selectedAnswer ?? null}
          hasSubmitted={Boolean(currentMyAnswer)}
          connectionState={connectionState}
          onSelect={handleSelectAnswer}
        />
      ) : null;
      break;
      case "reveal":
      content = question && questionIsFresh ? (
        <PlayerRoundResult t={t} question={question} myAnswer={currentMyAnswer} players={competitivePlayers} myPlayerId={myPlayerId} />
      ) : null;
      break;
      case "leaderboard":
      content = (
        <HostLeaderboard t={t} players={competitivePlayers} questionNumber={room.currentQuestion} questionCount={room.questionCount} isHost={false} />
      );
      break;
      case "finished":
      content = (
        <PlayerFinalResult
          t={t}
          players={competitivePlayers}
          myPlayerId={myPlayerId}
          myAnswers={myAnswers}
          onPlayAgain={handlePlayAgain}
          onLeave={handleLeave}
        />
      );
      break;
      default:
      content = null;
    }
  }

  return (
    <>
      <div aria-live="polite" className="sr-only">
        {phaseAnnouncement}
      </div>
      {hostDisconnected && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 top-0 z-50 border-b border-amber-400/30 bg-amber-500/15 px-4 py-2 text-center text-xs font-semibold text-amber-200 backdrop-blur-sm"
        >
          {t.multiplayerPlayer.hostDisconnectedMessage}
        </div>
      )}
      <AnimatePresence mode="wait">
        <div key={room.status}>{content}</div>
      </AnimatePresence>
      {battleActive && (
        <button
          type="button"
          onClick={() => setQuitDialogOpen(true)}
          className="fixed bottom-4 left-4 z-40 rounded-full border border-white/15 bg-navy-950/70 px-4 py-2 text-xs font-semibold text-[#c6cbd6] outline-none backdrop-blur-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-300"
        >
          {t.multiplayerPlayer.quitBattleButton}
        </button>
      )}
      <PlayerQuitDialog t={t} open={quitDialogOpen} onContinue={() => setQuitDialogOpen(false)} onQuit={handleQuitBattle} />
      {room.status === "waiting" && <MobileBottomNav />}
    </>
  );
}
