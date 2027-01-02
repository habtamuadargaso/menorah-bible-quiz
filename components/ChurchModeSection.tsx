"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  AlertTriangle,
  Check,
  ChevronRight,
  ChevronsUpDown,
  Church,
  Hourglass,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import { type LangCode } from "@/lib/i18n/locales";
import {
  churchModeLanguages,
  loadChurchQuestions,
} from "@/lib/churchMode/questions";
import type { Difficulty } from "@/lib/questions/types";
import {
  advanceChurchQuestion,
  getChurchAccuracy,
  rankChurchPlayers,
  recordChurchAnswer,
  replayChurchMatch,
  resetChurchMatch,
  resolveChurchTimeout,
  startChurchMatch,
  startChurchTurn,
  tickChurchTimer,
  type ChurchAnswerResult,
  type ChurchPlayer,
} from "@/lib/churchMode/engine";
import type { Question } from "@/lib/questions";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { consumeChurchModeOpenedFromHome } from "@/lib/churchMode/navigation";
import Footer from "@/components/Footer";
// Owner-supplied static artwork (decorative, alt=""); every visible word stays in the UI.
import churchWelcomeArt from "@/public/images/church/church-welcome.webp";
import churchLobbyArt from "@/public/images/church/church-lobby.webp";
import bibleArt from "@/public/images/church/bible-competition.webp";
import resultsArt from "@/public/images/church/church-results.webp";

type Phase = "welcome" | "settings" | "lobby" | "handoff" | "answering" | "reveal" | "results";

// Each Church Mode screen is a browser-history step above the /church entry,
// so browser Back and the Android back button (NativeAppBootstrap calls
// router.back()) walk Lobby → Host Settings → Welcome → Home. The match
// (handoff/answering/reveal) and its results share one step.
const SCREEN_DEPTH: Record<Phase, number> = { welcome: 0, settings: 1, lobby: 2, handoff: 3, answering: 3, reveal: 3, results: 3 };
const MATCH_DEPTH = 3;
const isMatchPhase = (phase: Phase) => phase === "handoff" || phase === "answering" || phase === "reveal";

interface SessionSettings {
  churchName: string;
  quizName: string;
  difficulty: Difficulty;
  language: LangCode;
  questionCount: number;
  secondsPerQuestion: number;
}

const DEFAULT_SETTINGS: SessionSettings = {
  churchName: "",
  quizName: "Bible Quiz",
  difficulty: "Medium",
  language: "en",
  questionCount: 10,
  secondsPerQuestion: 20,
};

// Church Mode premium design: midnight navy, metallic gold and ivory.
const fieldClass =
  "mt-1.5 min-h-12 w-full rounded-xl border border-[#F3C55E]/20 bg-[#192B43] px-4 text-base text-[#F8F1DF] outline-none transition placeholder:text-[#BAC5D3]/55 focus:border-[#F3C55E]/80 focus:ring-2 focus:ring-[#F3C55E]/20";
const goldButtonClass =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,#FFE49B_0%,#F3C55E_45%,#E3AF38_100%)] px-6 font-display text-lg font-bold text-[#0B1730] shadow-[inset_0_1px_0_rgba(255,255,255,.65),inset_0_-2px_0_rgba(140,90,10,.35),0_10px_28px_rgba(227,175,56,.28)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE49B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071224] active:scale-[.985] disabled:cursor-not-allowed disabled:opacity-45";
const outlineButtonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#F3C55E]/35 bg-[#0B1A30]/80 px-5 font-semibold text-[#F8F1DF] transition hover:border-[#F3C55E]/70 hover:bg-[#10233B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE49B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071224] active:scale-[.985] disabled:opacity-45";

export default function ChurchModeSection() {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const depthRef = useRef(0);
  const skipPopRef = useRef(false);
  const openedFromHomeRef = useRef(false);
  const [isNativeApp, setIsNativeApp] = useState(false);
  const nextPlayerId = useRef(1);
  const [phase, setPhase] = useState<Phase>("welcome");
  const [settings, setSettings] = useState<SessionSettings>(DEFAULT_SETTINGS);
  const [players, setPlayers] = useState<ChurchPlayer[]>([]);
  const [participantName, setParticipantName] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ChurchAnswerResult>>({});
  const [timeLeft, setTimeLeft] = useState(DEFAULT_SETTINGS.secondsPerQuestion);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const quitButtonRef = useRef<HTMLButtonElement>(null);
  const quitDialogRef = useRef<HTMLDivElement>(null);
  const startTurnButtonRef = useRef<HTMLButtonElement>(null);

  const currentQuestion = questions[questionIndex];
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const questionsRef = useRef(questions);
  questionsRef.current = questions;
  const rankedPlayers = useMemo(() => rankChurchPlayers(players), [players]);
  const sessionLanguage = churchModeLanguages.find(({ code }) => code === settings.language)?.nativeName ?? settings.language;
  const usesEnglishFallback = questions.some((question) => question.isEnglishFallback);

  const currentMatchState = useCallback(() => ({
    phase: phase === "welcome" || phase === "settings" ? "lobby" as const : phase,
    players,
    questions,
    questionIndex,
    currentPlayerIndex,
    answers,
    timeLeft,
    secondsPerQuestion: settings.secondsPerQuestion,
  }), [answers, currentPlayerIndex, phase, players, questionIndex, questions, settings.secondsPerQuestion, timeLeft]);

  useEffect(() => {
    if (phase !== "answering" || quitOpen || timeLeft <= 0) return;
    const timer = window.setTimeout(() => {
      const ticked = tickChurchTimer(currentMatchState(), quitOpen);
      setTimeLeft(ticked.timeLeft);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [currentMatchState, phase, quitOpen, timeLeft]);

  useEffect(() => {
    if (phase !== "answering" || timeLeft !== 0 || !currentQuestion) return;

    const timedOut = resolveChurchTimeout({ phase, players, questions, questionIndex, currentPlayerIndex, answers, timeLeft, secondsPerQuestion: settings.secondsPerQuestion });
    applyMatchState(timedOut);
  }, [answers, currentPlayerIndex, currentQuestion, phase, players, questionIndex, questions, settings.secondsPerQuestion, timeLeft]);

  useEffect(() => {
    if (!quitOpen) return;
    quitDialogRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setQuitOpen(false);
      window.requestAnimationFrame(() => quitButtonRef.current?.focus());
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [quitOpen]);

  useEffect(() => {
    if (phase !== "handoff" || quitOpen) return;
    window.requestAnimationFrame(() => startTurnButtonRef.current?.focus({ preventScroll: true }));
  }, [phase, currentPlayerIndex, quitOpen]);

  const applyMatchState = (state: ReturnType<typeof resetChurchMatch>) => {
    setPhase(state.phase);
    setPlayers(state.players);
    setQuestions(state.questions);
    setQuestionIndex(state.questionIndex);
    setCurrentPlayerIndex(state.currentPlayerIndex);
    setAnswers(state.answers);
    setTimeLeft(state.timeLeft);
  };

  useEffect(() => {
    setIsNativeApp(Capacitor.isNativePlatform());
    if (consumeChurchModeOpenedFromHome()) openedFromHomeRef.current = true;
  }, []);

  // Every screen starts at the top (turn hand-offs and reveals included).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [phase, currentPlayerIndex]);

  /** Moves to a screen and keeps browser history in step with it: forward
   * screens push an entry, in-app Back/Cancel pops the matching entries. */
  const goToPhase = (nextPhase: Phase) => {
    const depth = SCREEN_DEPTH[nextPhase];
    if (depth > depthRef.current) {
      for (let step = depthRef.current + 1; step <= depth; step++) window.history.pushState({ churchModeDepth: step }, "");
    } else if (depth < depthRef.current) {
      skipPopRef.current = true;
      window.history.go(depth - depthRef.current);
    }
    depthRef.current = depth;
    setPhase(nextPhase);
  };

  const clearSession = () => {
    setSettings(DEFAULT_SETTINGS);
    setParticipantName("");
    applyMatchState(resetChurchMatch(DEFAULT_SETTINGS.secondsPerQuestion));
    setQuitOpen(false);
    setError(null);
  };

  const resetSession = () => {
    clearSession();
    goToPhase("welcome");
  };

  const leaveChurchMode = () => {
    if (openedFromHomeRef.current) {
      skipPopRef.current = true;
      window.history.go(-(depthRef.current + 1));
      return;
    }
    router.push("/");
  };

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      if (skipPopRef.current) {
        skipPopRef.current = false;
        return;
      }
      const current = phaseRef.current;
      if (isMatchPhase(current)) {
        // Back during a match asks before discarding the scores.
        window.history.pushState({ churchModeDepth: MATCH_DEPTH }, "");
        depthRef.current = MATCH_DEPTH;
        setQuitOpen(true);
        return;
      }
      const stateDepth = (event.state as { churchModeDepth?: unknown } | null)?.churchModeDepth;
      const depth = typeof stateDepth === "number" ? stateDepth : 0;
      if (current === "results") {
        // The match is over: Back returns to the Church Mode start screen.
        clearSession();
        if (depth > 0) {
          skipPopRef.current = true;
          window.history.go(-depth);
        }
        depthRef.current = 0;
        setPhase("welcome");
        return;
      }
      const next: Phase = depth >= 2 && questionsRef.current.length ? "lobby" : depth >= 1 ? "settings" : "welcome";
      depthRef.current = SCREEN_DEPTH[next];
      setPhase(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reads live values through refs; clearSession only calls state setters.
  }, []);

  const createSession = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);
    const selection = await loadChurchQuestions(settings.language, settings.difficulty, settings.questionCount);
    setIsLoading(false);
    if (!selection) {
      setError(`Church Mode cannot produce ${settings.questionCount} complete ${settings.difficulty.toLowerCase()} questions. Choose another language, difficulty, or question count.`);
      return;
    }
    setQuestions(selection.questions);
    goToPhase("lobby");
  };

  const addParticipant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = participantName.trim();
    if (!name || players.length >= 8) return;
    if (players.some((player) => player.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setError("Each participant needs a unique name.");
      return;
    }
    setPlayers((current) => [
      ...current,
      {
        id: `church-player-${nextPlayerId.current++}`,
        name,
        // Church Mode is host-controlled and shared-screen. A participant is
        // approved for play as soon as the host adds them.
        ready: true,
        score: 0,
        correctCount: 0,
      },
    ]);
    setParticipantName("");
    setError(null);
  };

  const startQuiz = () => {
    const result = startChurchMatch(players, questions, settings.secondsPerQuestion);
    if (!result.ok) {
      setError(result.reason === "NO_QUESTIONS" ? "Questions are still loading. Please return to settings and try again." : "Add at least two participants.");
      return;
    }
    applyMatchState(result.state);
    goToPhase("handoff");
  };

  const beginCurrentTurn = () => {
    const next = startChurchTurn(currentMatchState());
    if (next.phase !== "answering") return;
    applyMatchState(next);
    goToPhase("answering");
  };

  const answerForCurrentPlayer = (selectedIndex: number) => {
    const player = players[currentPlayerIndex];
    if (!player || !currentQuestion || answers[player.id] || phase !== "answering") return;

    applyMatchState(recordChurchAnswer(currentMatchState(), player.id, selectedIndex));
  };

  const nextQuestion = () => {
    const next = advanceChurchQuestion(currentMatchState());
    applyMatchState(next);
    goToPhase(next.phase);
  };

  const playAgain = async () => {
    setIsLoading(true);
    const selection = await loadChurchQuestions(settings.language, settings.difficulty, settings.questionCount);
    setIsLoading(false);
    const replayQuestions = selection?.questions ?? questions;
    const replay = replayChurchMatch(currentMatchState(), replayQuestions);
    applyMatchState(replay);
    goToPhase("handoff");
  };

  const sessionFacts = [settings.difficulty, sessionLanguage, `${questions.length || settings.questionCount} questions`, `${settings.secondsPerQuestion} sec`];
  const inMatch = isMatchPhase(phase);
  const quitButton = (
    <button ref={quitButtonRef} type="button" onClick={() => setQuitOpen(true)} className="inline-flex min-h-11 items-center rounded-xl border border-red-300/30 bg-red-400/10 px-3 text-sm font-semibold text-red-100 transition hover:bg-red-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300" aria-label="Quit Church Mode session">Quit</button>
  );

  return (
    <>
    <section ref={sectionRef} data-church-screen={phase} className="relative flex min-h-[100dvh] flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))]" aria-labelledby="church-mode-title">
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 sm:px-6">
        <BrandHeader
          onBack={phase === "welcome" ? leaveChurchMode : phase === "settings" ? () => goToPhase("welcome") : phase === "lobby" ? () => goToPhase("settings") : undefined}
          backLabel={phase === "welcome" ? t.nav.home : "Go back"}
          end={inMatch ? quitButton : undefined}
        />
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
          key={phase === "handoff" || phase === "answering" ? `${phase}-${questionIndex}-${currentPlayerIndex}` : phase}
          className="flex flex-1 flex-col"
        >
          {phase === "welcome" && (
            <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12 lg:py-8">
              <div className="relative z-10 pt-3 text-center lg:order-2 lg:pt-0 lg:text-start">
                <IconTile icon={Church} className="mx-auto lg:mx-0" />
                <Eyebrow className="mt-4 justify-center lg:justify-start">Church Mode</Eyebrow>
                <h1 id="church-mode-title" className="mx-auto mt-2 max-w-[20ch] font-display text-[clamp(1.75rem,7.4vw,3.25rem)] font-bold leading-[1.12] text-[#F8F1DF] lg:mx-0">
                  Bring your group together around God&apos;s Word
                </h1>
                <p className="mx-auto mt-3 max-w-[34ch] text-[0.95rem] leading-6 text-[#BAC5D3] sm:text-base lg:mx-0 lg:max-w-md">
                  Host an in-room Bible quiz for studies, Sunday School, youth groups, and church gatherings.
                </p>
                <button type="button" onClick={() => goToPhase("settings")} className={`${goldButtonClass} mt-8 hidden lg:inline-flex lg:w-auto lg:px-10`}>
                  <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" /> Create Session
                </button>
              </div>
              <div className="relative -mx-4 mt-1 flex min-h-[15rem] flex-1 flex-col justify-end sm:-mx-6 lg:order-1 lg:mx-0 lg:aspect-[4/5] lg:flex-none lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-[#F3C55E]/20">
                <Image src={churchWelcomeArt} alt="" fill priority placeholder="blur" sizes="(min-width: 1024px) 540px, 100vw" className="object-cover object-[50%_30%] [mask-image:linear-gradient(180deg,transparent_0%,#000_22%,#000_80%,transparent_100%)] lg:[mask-image:none]" />
                <div className="relative px-4 pb-1 sm:px-6 lg:hidden">
                  <button type="button" onClick={() => goToPhase("settings")} className={`${goldButtonClass} w-full`}>
                    <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" /> Create Session
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === "settings" && (
            <div className="mx-auto w-full max-w-2xl pt-4">
              <ScreenTitle icon={Settings2} title="Host Settings" />
              <form onSubmit={createSession} className="mt-5 grid gap-x-5 gap-y-3.5 sm:grid-cols-2">
                <Field label="Church name">
                  <input required maxLength={60} value={settings.churchName} onChange={(event) => setSettings({ ...settings, churchName: event.target.value })} className={fieldClass} placeholder="Grace Community Church" />
                </Field>
                <Field label="Quiz name">
                  <input required maxLength={60} value={settings.quizName} onChange={(event) => setSettings({ ...settings, quizName: event.target.value })} className={fieldClass} placeholder="Sunday Bible Quiz" />
                </Field>
                <SelectField label="Difficulty" value={settings.difficulty} onChange={(value) => setSettings({ ...settings, difficulty: value as Difficulty })}>
                  {(["Easy", "Medium", "Hard"] as const).map((value) => <option key={value} value={value} className="bg-[#10233B]">{value}</option>)}
                </SelectField>
                <SelectField label="Language" value={settings.language} onChange={(value) => setSettings({ ...settings, language: value as LangCode })}>
                  {churchModeLanguages.map(({ code, nativeName, englishName }) => <option key={code} value={code} className="bg-[#10233B]">{nativeName}{nativeName === englishName ? "" : ` — ${englishName}`}</option>)}
                </SelectField>
                <SelectField label="Question count" value={String(settings.questionCount)} onChange={(value) => setSettings({ ...settings, questionCount: Number(value) })}>
                  {[5, 10].map((value) => <option key={value} value={value} className="bg-[#10233B]">{value} questions</option>)}
                </SelectField>
                <SelectField label="Time per question" value={String(settings.secondsPerQuestion)} onChange={(value) => setSettings({ ...settings, secondsPerQuestion: Number(value) })}>
                  {[15, 20, 30, 45].map((value) => <option key={value} value={value} className="bg-[#10233B]">{value} seconds</option>)}
                </SelectField>
                {error && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{error}</p>}
                <div className="mt-3 flex flex-col gap-3 sm:col-span-2 sm:flex-row-reverse">
                  <button type="submit" disabled={isLoading} className={`${goldButtonClass} sm:flex-1`}>{isLoading ? "Loading Questions…" : "Continue to Lobby"} {!isLoading && <ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />}</button>
                  <button type="button" onClick={() => goToPhase("welcome")} className={`${outlineButtonClass} sm:flex-1`}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {phase === "lobby" && (
            <div className="pt-4 lg:grid lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:gap-10">
              <div>
                <ScreenTitle icon={Church} title="Church Lobby" />
                <GoldRule className="mt-4" />
                <div className="mt-3 text-center">
                  <p className="break-words font-display text-[1.35rem] font-bold leading-tight text-[#F8F1DF] sm:text-2xl">{settings.churchName}</p>
                  <p className="mt-0.5 break-words font-display text-lg italic text-[#F3C55E]">{settings.quizName}</p>
                </div>
                <div className="relative -mx-4 mt-2 aspect-[16/10] max-h-[15rem] sm:mx-0 sm:max-h-[18rem] sm:overflow-hidden sm:rounded-3xl lg:max-h-none">
                  <Image src={churchLobbyArt} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 560px, 100vw" className="[mask-image:linear-gradient(180deg,transparent_0%,#000_20%,#000_75%,transparent_100%)] object-cover object-[50%_35%] sm:[mask-image:none]" />
                </div>
                <div className="mx-auto -mt-5 flex w-fit max-w-full items-center justify-center gap-2.5 rounded-2xl border border-[#F3C55E]/45 bg-[#0B1A30]/90 px-5 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,.35)] backdrop-blur-sm" role="status">
                  <Hourglass className="size-5 shrink-0 text-[#F3C55E]" aria-hidden="true" />
                  <span className="font-display text-lg font-bold text-[#F3C55E]">{players.length < 2 ? "Waiting for Players" : "Ready to Start"}</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-[#F3C55E]/20 bg-[#10233B]/70 px-4 py-2.5 text-sm font-semibold text-[#F8F1DF]" aria-label="Session settings">
                  <Settings2 className="size-4 shrink-0 text-[#F3C55E]" aria-hidden="true" />
                  {sessionFacts.map((fact, index) => <span key={fact} className="whitespace-nowrap">{index > 0 && <span className="me-2 text-[#F3C55E]/70" aria-hidden="true">·</span>}{fact}</span>)}
                </div>
                {usesEnglishFallback && <p role="status" className="mt-3 rounded-2xl border border-[#F3C55E]/20 bg-[#F3C55E]/10 px-4 py-3 text-sm leading-6 text-[#FFE8A8]">Some questions will appear in English because translations are not yet available in the selected language.</p>}
              </div>
              <div className="mt-6 lg:mt-14">
                <div className="flex items-end justify-between gap-4">
                  <div><Eyebrow>Participants</Eyebrow><h2 className="mt-1 font-display text-xl font-bold text-[#F8F1DF]">Your group</h2></div>
                  <p className="text-end" aria-label={`${players.length} of 8 participants`}><span className="font-body text-3xl font-extrabold text-[#F3C55E]">{players.length}</span><span className="ms-1 text-lg text-[#BAC5D3]/60">/ 8</span></p>
                </div>
                <form onSubmit={addParticipant} className="mt-3 flex scroll-mb-32 gap-2">
                  <label className="sr-only" htmlFor="church-participant">Participant name</label>
                  <input id="church-participant" autoComplete="name" enterKeyHint="done" maxLength={30} value={participantName} onChange={(event) => setParticipantName(event.target.value)} className={`${fieldClass} mt-0`} placeholder="Participant name" />
                  <button type="submit" disabled={!participantName.trim() || players.length >= 8} className="grid min-h-12 min-w-12 place-items-center rounded-xl bg-[linear-gradient(180deg,#FFE49B,#E3AF38)] text-[#0B1730] shadow-[inset_0_1px_0_rgba(255,255,255,.55)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE49B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071224] disabled:opacity-40" aria-label="Add participant"><Plus className="size-5" strokeWidth={2.5} aria-hidden="true" /></button>
                </form>
                {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
                <ul className="mt-3 space-y-2">
                  {players.length === 0 && <li className="rounded-2xl border border-dashed border-[#F3C55E]/25 bg-[#F3C55E]/[0.04] px-5 py-5 text-center"><p className="font-semibold text-[#F8F1DF]">Add your first participant to begin.</p><p className="mt-1 text-sm text-[#BAC5D3]/80">Names will appear here in the order they join.</p></li>}
                  {players.map((player, index) => (
                    <li key={player.id} className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#F3C55E]/15 bg-[#10233B]/80 px-3 py-2">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#F3C55E]/45 font-body text-base font-extrabold text-[#F3C55E]" aria-hidden="true">{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-[#F8F1DF]">{player.name}</span>
                      <button type="button" onClick={() => setPlayers((current) => current.filter((item) => item.id !== player.id))} className="grid size-11 shrink-0 place-items-center rounded-xl text-[#BAC5D3]/70 transition hover:bg-red-400/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3C55E]" aria-label={`Remove ${player.name}`}><X className="size-5" aria-hidden="true" /></button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={startQuiz} disabled={players.length < 2} className={`${goldButtonClass} mt-5 w-full`}><Play className="size-5 fill-current rtl:rotate-180" aria-hidden="true" /> Start Competition</button>
                <p className="mt-2 min-h-5 text-center text-sm text-[#BAC5D3]">{players.length < 2 ? "Add at least two participants." : `${players.length} participants are ready to play.`}</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => goToPhase("settings")} className={outlineButtonClass}>Back to Settings</button>
                  <button type="button" onClick={resetSession} className={`${outlineButtonClass} text-[#BAC5D3]`}><ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" /> Leave Session</button>
                </div>
              </div>
            </div>
          )}

          {inMatch && currentQuestion && (
            <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-4">
              <p id="church-mode-title" className="min-w-0 break-words font-display text-2xl font-bold text-[#F8F1DF]">{settings.quizName}</p>
              <p className="shrink-0 border-s border-[#F3C55E]/30 ps-3 text-sm font-semibold text-[#F8F1DF]">Question {questionIndex + 1} of {questions.length}</p>
            </div>
          )}

          {phase === "handoff" && currentQuestion && players[currentPlayerIndex] && (
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col" aria-live="polite">
              <div className="relative -mx-4 mt-3 aspect-[3/2] max-h-[17rem] sm:mx-0 sm:overflow-hidden sm:rounded-3xl">
                <Image src={bibleArt} alt="" fill placeholder="blur" sizes="(min-width: 768px) 720px, 100vw" className="[mask-image:linear-gradient(180deg,transparent_0%,#000_20%,#000_75%,transparent_100%)] object-cover sm:[mask-image:none]" />
              </div>
              <div className="relative -mt-6 text-center">
                <Eyebrow className="justify-center">Pass the device to</Eyebrow>
                <h2 className="mt-2 break-words font-display text-[clamp(2rem,9vw,3rem)] font-bold leading-tight text-[#F8F1DF]">{players[currentPlayerIndex].name}</h2>
                <p className="mt-1 text-sm text-[#BAC5D3]">Player {currentPlayerIndex + 1} of {players.length}</p>
                <div className="mx-auto mt-5 grid max-w-sm gap-2 rounded-2xl border border-[#F3C55E]/20 bg-[#10233B]/70 px-5 py-4 text-sm">
                  <p className="text-[#F8F1DF]">Your timer has not started.</p>
                  <p className="font-semibold text-[#F3C55E]">{settings.secondsPerQuestion} seconds available</p>
                  <p className="text-[#BAC5D3]">Previous answers are hidden.</p>
                </div>
              </div>
              <div className="mt-auto pt-6">
                <button ref={startTurnButtonRef} type="button" onClick={beginCurrentTurn} className={`${goldButtonClass} w-full sm:mx-auto sm:flex sm:max-w-sm`} aria-label={`Start ${players[currentPlayerIndex].name}'s turn`}><Play className="size-5 fill-current rtl:rotate-180" aria-hidden="true" /> Start My Turn</button>
              </div>
            </div>
          )}

          {phase === "answering" && currentQuestion && (
            <div className="mx-auto w-full max-w-3xl">
              <div role="timer" aria-live="polite" aria-label={`${timeLeft} seconds remaining`} className={`mt-3 flex min-h-12 items-center gap-3 rounded-2xl border px-4 ${timeLeft <= 5 ? "border-red-400/50 bg-red-400/10" : "border-[#F3C55E]/35 bg-[#10233B]/70"}`}>
                <Timer className={`size-5 shrink-0 ${timeLeft <= 5 ? "text-red-200" : "text-[#F3C55E]"}`} aria-hidden="true" />
                <span className={`w-11 shrink-0 font-body text-xl font-extrabold tabular-nums ${timeLeft <= 5 ? "text-red-200" : "text-[#F3C55E]"}`}>{timeLeft}s</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true"><span className={`block h-full rounded-full transition-[width] duration-300 ${timeLeft <= 5 ? "bg-red-300" : "bg-[linear-gradient(90deg,#E3AF38,#FFE49B)]"}`} style={{ width: `${(timeLeft / settings.secondsPerQuestion) * 100}%` }} /></span>
              </div>
              <div className="relative mt-3 flex min-h-[11.5rem] flex-col justify-end overflow-hidden rounded-3xl border border-[#F3C55E]/45 shadow-[0_0_24px_rgba(243,197,94,.12)]">
                <Image src={bibleArt} alt="" fill placeholder="blur" sizes="(min-width: 768px) 720px, 100vw" className="object-cover object-[50%_40%]" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,36,0)_0%,rgba(7,18,36,.35)_40%,rgba(7,18,36,.92)_100%)]" aria-hidden="true" />
                <div className="relative px-5 pb-4 pt-16">
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-[#F3C55E]">Answering now · {players[currentPlayerIndex]?.name}</p>
                  {currentQuestion.isEnglishFallback && <span className="mt-2 inline-flex rounded-full border border-[#F3C55E]/30 bg-[#071224]/70 px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-[#FFE49B]">English fallback</span>}
                  <h2 className="mt-1.5 font-display text-[clamp(1.35rem,5.6vw,2rem)] font-bold leading-snug text-[#F8F1DF] [text-shadow:0_2px_12px_rgba(0,0,0,.6)]">{currentQuestion.question}</h2>
                </div>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {currentQuestion.choices.map((choice, index) => (
                  <button key={`${currentQuestion.id}-${index}`} type="button" onClick={() => answerForCurrentPlayer(index)} className="group flex min-h-14 items-center gap-3.5 rounded-2xl border border-[#F3C55E]/25 bg-[#10233B]/85 px-3.5 py-2.5 text-start text-base font-semibold text-[#F8F1DF] transition hover:border-[#F3C55E]/70 hover:bg-[#F3C55E]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE49B] active:scale-[.99] sm:text-lg" aria-label={`Answer ${String.fromCharCode(65 + index)}: ${choice}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#F3C55E]/60 font-display text-base font-bold text-[#F3C55E] transition group-hover:bg-[linear-gradient(180deg,#FFE49B,#E3AF38)] group-hover:text-[#0B1730]">{String.fromCharCode(65 + index)}</span>
                    <span className="min-w-0 break-words">{choice}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2" aria-label="Participant answer status">
                {players.map((player, index) => <span key={player.id} className={`rounded-full px-3 py-1.5 text-xs font-bold ${answers[player.id] ? "bg-emerald-400/15 text-emerald-300" : index === currentPlayerIndex ? "bg-[#F3C55E]/20 text-[#FFE49B]" : "bg-white/[0.06] text-[#BAC5D3]/70"}`}>{player.name}{answers[player.id] ? " ✓" : ""}</span>)}
              </div>
              <div className="mt-4 border-t border-[#F3C55E]/15 pt-3" aria-label="Current score summary"><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#BAC5D3]/70">Current ranking</p><div className="flex flex-wrap gap-2">{rankedPlayers.map((player, index) => <span key={player.id} className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-sm text-[#BAC5D3]"><strong className="text-[#F3C55E]">{index + 1}</strong> {player.name} · {player.score}</span>)}</div></div>
            </div>
          )}

          {phase === "reveal" && currentQuestion && (
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
              <div className="relative mt-3 overflow-hidden rounded-3xl border border-emerald-300/45 bg-[#10233B]/80 px-5 py-6 text-center" aria-live="assertive">
                <div className="mx-auto grid size-14 place-items-center rounded-full border border-emerald-300/50 bg-emerald-400/15 text-emerald-300"><Check className="size-7" strokeWidth={2.5} aria-hidden="true" /></div>
                <Eyebrow className="mt-4 justify-center">Correct answer</Eyebrow>
                <h2 className="mt-2 break-words font-display text-[clamp(1.5rem,6.5vw,2.25rem)] font-bold text-[#F8F1DF]">{currentQuestion.choices[currentQuestion.correctIndex]}</h2>
                {currentQuestion.reference && <p className="mt-2 font-semibold text-[#F3C55E]">{currentQuestion.reference}</p>}
                {currentQuestion.explanation && <p className="mx-auto mt-3 max-w-2xl text-[0.95rem] leading-6 text-[#BAC5D3]">{currentQuestion.explanation}</p>}
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {players.map((player) => { const result = answers[player.id]; return <li key={player.id} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-[#F3C55E]/15 bg-[#10233B]/80 px-4"><span className="min-w-0 truncate font-semibold text-[#F8F1DF]">{player.name}</span><span className={`shrink-0 font-bold ${result?.isCorrect ? "text-emerald-300" : "text-red-300"}`}>{result?.isCorrect ? "+100" : result?.selectedIndex === null ? "Timed out" : "Incorrect"}</span></li>; })}
              </ul>
              <div className="mt-auto pt-6"><button type="button" onClick={nextQuestion} className={`${goldButtonClass} w-full sm:mx-auto sm:flex sm:max-w-sm`}>{questionIndex === questions.length - 1 ? "See Results" : "Next Question"}<ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" /></button></div>
            </div>
          )}

          {phase === "results" && rankedPlayers[0] && (
            <div className="mx-auto w-full max-w-3xl pt-2">
              <div className="relative mx-auto aspect-[4/5] w-[min(62vw,15rem)]">
                <Image src={resultsArt} alt="" fill placeholder="blur" sizes="240px" className="object-cover [mask-image:radial-gradient(closest-side,#000_72%,transparent_100%)]" />
              </div>
              <div className="-mt-4 text-center" aria-live="polite">
                <Eyebrow className="justify-center">Church Mode Champion</Eyebrow>
                <h2 id="church-mode-title" className="mt-1 break-words font-display text-[clamp(2rem,9vw,3rem)] font-bold leading-tight text-[#F8F1DF]">{rankedPlayers[0].name}</h2>
                <p className="mt-1 break-words text-[#BAC5D3]">{settings.churchName} · <span className="italic text-[#F3C55E]">{settings.quizName}</span></p>
              </div>
              <ol className="mt-5 overflow-hidden rounded-3xl border border-[#F3C55E]/20">
                {rankedPlayers.map((player, index) => <li key={player.id} className={`grid min-h-[4.25rem] grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-[#F3C55E]/10 px-4 last:border-b-0 ${index === 0 ? "bg-[linear-gradient(90deg,rgba(243,197,94,.16),rgba(16,35,59,.85))]" : "bg-[#10233B]/80"}`}><span className={`grid size-9 place-items-center rounded-full font-body font-extrabold ${index === 0 ? "bg-[linear-gradient(180deg,#FFE49B,#E3AF38)] text-[#0B1730]" : "border border-[#F3C55E]/35 text-[#F3C55E]"}`}>{index + 1}</span><div className="min-w-0"><p className="truncate font-bold text-[#F8F1DF]">{player.name}</p><p className="text-sm text-[#BAC5D3]">{player.correctCount}/{questions.length} correct · {getChurchAccuracy(player.correctCount, questions.length)}% accuracy</p></div><strong className="font-body text-xl font-extrabold text-[#F3C55E] tabular-nums">{player.score}</strong></li>)}
              </ol>
              <div className="mt-6 grid gap-3 sm:grid-cols-2"><button type="button" onClick={playAgain} disabled={isLoading} className={goldButtonClass}><RotateCcw className="size-5" aria-hidden="true" /> {isLoading ? "Loading…" : "Play Again"}</button><button type="button" onClick={leaveChurchMode} className={outlineButtonClass}><ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" /> Return Home</button></div>
            </div>
          )}
        </motion.div>
      </div>
      {quitOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#030914]/80 p-4 backdrop-blur-[2px]" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setQuitOpen(false); window.requestAnimationFrame(() => quitButtonRef.current?.focus()); } }}>
          <div ref={quitDialogRef} role="alertdialog" aria-modal="true" aria-labelledby="church-quit-title" aria-describedby="church-quit-description" tabIndex={-1} className="w-full max-w-md rounded-[28px] border border-[#F3C55E]/35 bg-[linear-gradient(160deg,#10233B,#071224)] p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,.55)] outline-none sm:p-8">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-red-300/35 bg-red-400/10 text-red-200"><AlertTriangle className="size-7" aria-hidden="true" /></div>
            <h2 id="church-quit-title" className="mt-4 font-display text-2xl font-bold text-[#F8F1DF]">Quit Church Session?</h2>
            <GoldRule className="mx-auto mt-3 max-w-[10rem]" />
            <p id="church-quit-description" className="mt-3 leading-7 text-[#BAC5D3]">The current quiz and scores will be discarded. No XP, rewards, or progress will be saved.</p>
            <div className="mt-6 grid gap-3">
              <button type="button" onClick={() => { setQuitOpen(false); window.requestAnimationFrame(() => quitButtonRef.current?.focus()); }} className={goldButtonClass}>Continue Playing</button>
              <button type="button" onClick={resetSession} className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-red-300/40 bg-red-500/15 px-5 font-bold text-red-100 transition hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300">End Session</button>
            </div>
          </div>
        </div>
      )}
    </section>
    {phase === "welcome" && !isNativeApp && <Footer />}
    </>
  );
}

function BrandHeader({ onBack, backLabel, end }: { onBack?: () => void; backLabel: string; end?: React.ReactNode }) {
  return (
    <header className="grid min-h-[3.75rem] grid-cols-[3rem_1fr_3rem] items-center gap-2 border-b border-[#F3C55E]/20 py-1.5 sm:grid-cols-[5rem_1fr_5rem]">
      <div>
        {onBack && (
          <button type="button" onClick={onBack} className="grid size-11 place-items-center rounded-xl border border-[#F3C55E]/40 bg-[#0B1A30]/70 text-[#F8F1DF] transition hover:border-[#F3C55E]/80 hover:text-[#FFE49B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE49B]" aria-label={backLabel}>
            <ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
      <Image src="/branding/logo-horizontal-compact.svg" alt="Menorah Bible Quiz" width={157} height={28} priority className="mx-auto h-8 w-auto sm:h-9" />
      <div className="flex justify-end">{end}</div>
    </header>
  );
}

function IconTile({ icon: Icon, className = "" }: { icon: LucideIcon; className?: string }) {
  return <div className={`grid size-14 shrink-0 place-items-center rounded-2xl border border-[#F3C55E]/60 bg-[linear-gradient(160deg,rgba(243,197,94,.16),rgba(11,26,48,.9))] text-[#F3C55E] shadow-[0_0_20px_rgba(243,197,94,.18)] ${className}`}><Icon className="size-8" strokeWidth={1.7} aria-hidden="true" /></div>;
}

function ScreenTitle({ icon, title }: { icon: LucideIcon; title: string }) {
  return <div className="flex items-center gap-4"><IconTile icon={icon} /><h1 id="church-mode-title" className="min-w-0 break-words font-display text-[clamp(1.75rem,7vw,2.25rem)] font-bold leading-tight text-[#F8F1DF]">{title}</h1></div>;
}

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[.24em] text-[#F3C55E] sm:text-sm ${className}`}><span className="h-px w-6 bg-[#F3C55E]/60" aria-hidden="true" />{children}<span className="h-px w-6 bg-[#F3C55E]/60" aria-hidden="true" /></p>;
}

function GoldRule({ className = "" }: { className?: string }) {
  return <div className={`h-px bg-[linear-gradient(90deg,transparent,rgba(243,197,94,.55),transparent)] ${className}`} aria-hidden="true" />;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-[#F8F1DF]/85">{label}{children}</label>;
}

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <Field label={label}>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(event.target.value)} className={`${fieldClass} appearance-none pe-11`}>{children}</select>
        <ChevronsUpDown className="pointer-events-none absolute end-3.5 top-1/2 mt-1 size-5 -translate-y-1/2 text-[#F8F1DF]/80" aria-hidden="true" />
      </span>
    </Field>
  );
}
