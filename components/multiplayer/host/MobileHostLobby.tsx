"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import {
  BookOpen,
  CircleCheck,
  CircleQuestionMark,
  Copy,
  Crown,
  Gamepad2,
  Globe,
  Link2,
  Play,
  Radio,
  Settings,
  Share2,
  SignalMedium,
  Square,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import type { UIStrings } from "@/lib/i18n/types";
import type { CategoryId } from "@/lib/categories";
import { flagForLanguage, LANGUAGES, type LangCode } from "@/lib/i18n/locales";
import { difficultyForLevel } from "@/lib/levels";
import { isConnected, type RoomPlayerState } from "@/lib/liveBattleRoom";
import { fetchLeaderboard, formatMetricValue, type LeaderboardRow } from "@/lib/globalLeaderboard";
import { Laurel } from "@/components/learn/CategoryArt";
import headerArt from "@/public/images/battle/battle-header.webp";

// Mission 37J — native-app layout of the Live Battle host lobby. Presentation
// only: it receives exactly the props HostLobby receives (room state, players,
// canStart, handlers) and calls the same handlers, so start rules, the End
// Battle confirmation, player removal and realtime updates are unchanged.
// Every block is width-constrained (min-w-0, wrapping text, no unbreakable
// lines such as the join URL), so nothing can push the page wider than the phone.

export interface MobileHostLobbyProps {
  t: UIStrings;
  roomCode: string;
  joinUrl: string;
  hostId: string;
  players: RoomPlayerState[];
  categoryId: CategoryId;
  level: number;
  questionCount: number;
  maxPlayers: number;
  language: LangCode;
  canStart: boolean;
  isStarting: boolean;
  connectionState: "connected" | "reconnecting" | "disconnected";
  onStart: () => void;
  onEndRoom: () => void;
  onRemovePlayer: (playerId: string) => void;
}

const panel = "rounded-2xl border-[1.5px] border-gold-400/70 bg-gradient-to-b from-[#121c44]/95 to-[#0a1230]/95 p-3 shadow-[0_6px_18px_rgba(0,0,0,0.35),0_0_10px_rgba(232,193,95,0.14)]";

function PanelHeading({ icon, children, end }: { icon: ReactNode; children: ReactNode; end?: ReactNode }) {
  return (
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <h2 className="flex min-w-0 items-center gap-2 font-display text-[13px] font-bold uppercase tracking-[0.1em] text-gold-300">
        <span aria-hidden className="flex-none text-gold-400">{icon}</span>
        <bdi className="min-w-0 [overflow-wrap:anywhere]">{children}</bdi>
      </h2>
      {end}
    </div>
  );
}

/** Crossed gold swords behind a shield bearing an open Bible (same motif as the Battle entry page). */
function BattleEmblem({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const sword = (angle: number) => (
    <g transform={`rotate(${angle} 60 52)`}>
      <path d="M56.4 5 L60 -5 L63.6 5 L63.6 74 L56.4 74 Z" fill={`url(#${id}blade)`} stroke="#7a4a0e" strokeWidth="0.6" />
      <rect x="46" y="73" width="28" height="6" rx="3" fill={`url(#${id}gold)`} stroke="#7a4a0e" strokeWidth="0.6" />
      <rect x="57.5" y="79" width="5" height="12" rx="1.6" fill="#6b4312" />
      <circle cx="60" cy="93" r="4" fill={`url(#${id}gold)`} stroke="#7a4a0e" strokeWidth="0.6" />
    </g>
  );
  return (
    <svg viewBox="0 -6 120 112" aria-hidden focusable={false} className={className}>
      <defs>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.5" stopColor="#e2ac45" />
          <stop offset="1" stopColor="#8f5d14" />
        </linearGradient>
        <linearGradient id={`${id}blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset="0.5" stopColor="#e9c46a" />
          <stop offset="1" stopColor="#a8741f" />
        </linearGradient>
      </defs>
      {sword(-42)}
      {sword(42)}
      <path d="M60 31 L77 36.5 L77 53 Q77 69 60 79 Q43 69 43 53 L43 36.5 Z" fill="#14183a" stroke={`url(#${id}gold)`} strokeWidth="2.6" />
      <g fill={`url(#${id}gold)`}>
        <path d="M49.5 50 Q54.5 47 59.2 49.6 L59.2 61 Q54.5 58.6 49.5 61 Z" />
        <path d="M70.5 50 Q65.5 47 60.8 49.6 L60.8 61 Q65.5 58.6 70.5 61 Z" />
      </g>
      <rect x="59.2" y="49" width="1.6" height="13" fill="#a51e2a" />
    </svg>
  );
}

/** Gold / silver / bronze ranking medal with the rank number (decorative; the rank is also in the row text). */
function Medal({ rank }: { rank: number }) {
  const id = useId().replace(/:/g, "");
  const tones = [["#fff1b8", "#e2ac45", "#8f5d14"], ["#ffffff", "#c9ced8", "#7d8594"], ["#ffd2a8", "#cd7f3f", "#7a3e12"]][rank - 1];
  if (!tones) return <span className="flex h-7 w-7 flex-none items-center justify-center font-display text-[13px] font-bold text-[#c3c9d5]">{rank}</span>;
  return (
    <svg viewBox="0 0 28 32" aria-hidden focusable={false} className="h-8 w-7 flex-none">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tones[0]} />
          <stop offset="0.5" stopColor={tones[1]} />
          <stop offset="1" stopColor={tones[2]} />
        </linearGradient>
      </defs>
      <path d="M8 0 L12 9 L16 9 L20 0 Z" fill="#b91c1c" />
      <path d="M11 0 L14 7 L17 0 Z" fill="#1d4ed8" />
      <circle cx="14" cy="19" r="11" fill={`url(#${id}m)`} stroke={tones[2]} strokeWidth="1" />
      <text x="14" y="23.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2a1a05" fontFamily="Georgia, serif">{rank}</text>
    </svg>
  );
}

function StatCard({ icon, value, label, tone }: { icon: ReactNode; value: string; label: string; tone: "blue" | "green" | "purple" }) {
  const tones = {
    blue: "border-sky-400/60 bg-gradient-to-b from-[#16306a]/80 to-[#0b1636]/90 text-sky-300",
    green: "border-emerald-400/70 bg-gradient-to-b from-[#0f4a3a]/80 to-[#082420]/90 text-emerald-300",
    purple: "border-purple-400/70 bg-gradient-to-b from-[#3b2370]/80 to-[#160c34]/90 text-purple-300",
  }[tone];
  return (
    <div className={`flex min-w-0 flex-col items-center rounded-xl border-[1.5px] px-1 py-2 text-center ${tones}`}>
      <span aria-hidden className="flex h-6 items-center">{icon}</span>
      <span className="font-display text-[22px] font-bold leading-tight text-[#fbf6e8]"><bdi dir="ltr">{value}</bdi></span>
      <span className="text-[11px] leading-[1.2] text-[#dfe3ec] [overflow-wrap:anywhere]"><bdi>{label}</bdi></span>
    </div>
  );
}

function InfoCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-gold-500/45 bg-[#0b1430]/80 px-2 py-2 text-center">
      <span aria-hidden className="text-gold-400">{icon}</span>
      <span className="mt-0.5 text-[11px] leading-[1.2] text-[#c9cfdb] [overflow-wrap:break-word]"><bdi>{label}</bdi></span>
      <span className="mt-0.5 font-display text-[15px] font-bold leading-[1.2] text-gold-300 [overflow-wrap:break-word]"><bdi>{value}</bdi></span>
    </div>
  );
}

/** Height of the app's fixed bottom navigation (it grows when labels wrap or text is enlarged). */
function useBottomNavHeight(fallback = 84) {
  const [height, setHeight] = useState(fallback);
  useEffect(() => {
    // The nav hides itself at md+ widths (e.g. a phone in landscape), so measure whatever is visible now.
    const update = () => {
      const nav = [...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed" && n.getBoundingClientRect().height > 0 && n.getBoundingClientRect().bottom >= window.innerHeight - 1);
      setHeight(nav ? Math.ceil(nav.getBoundingClientRect().height) : 0);
    };
    update();
    const observer = new ResizeObserver(update);
    document.querySelectorAll("nav").forEach((n) => observer.observe(n));
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return height;
}

export default function MobileHostLobby(props: MobileHostLobbyProps) {
  const navHeight = useBottomNavHeight();
  const { t, players, hostId, roomCode, joinUrl } = props;
  const th = t.multiplayerHost;
  const tm = t.multiplayerLobby;
  const categoryLabel = t.categories[props.categoryId]?.title ?? props.categoryId;
  const difficultyLabel = t.quiz.difficulty[difficultyForLevel(props.level)];
  const languageLabel = LANGUAGES.find((l) => l.code === props.language)?.nativeName ?? props.language;
  // Same counts as HostLobby.
  const connectedCount = players.filter((p) => isConnected(p.lastSeenAt)).length;
  const readyCount = players.filter((p) => p.isReady).length;
  const allPlayersReady = players.length > 0 && readyCount === players.length;

  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — nothing to do
    }
  }
  // Same share payload as RoomJoinCard (localized message, same url).
  async function handleShare() {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ text: th.shareRoomMessage.replace("{code}", roomCode), url: joinUrl });
        return;
      }
      await handleCopy();
    } catch {
      // user cancelled the native share sheet
    }
  }

  // Same read-only leaderboard query as HostLeaderboardPreview.
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard({ metric: "total_xp", window: "all_time", limit: 5 })
      .then((result) => !cancelled && setRows(result.rows))
      .catch((error) => {
        console.error("Leaderboard preview failed to load:", error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const state = props.connectionState;
  const statusLabel = `${th.liveGameStatusLabel}: ${state === "connected" ? t.battleShared.connectedLabel : state === "reconnecting" ? t.battleShared.reconnectingLabel : t.battleShared.disconnectedLabel}`;
  const statusTone = state === "connected" ? "border-emerald-400/70 text-emerald-300" : state === "reconnecting" ? "border-gold-400/70 text-gold-300" : "border-red-400/70 text-red-300";
  const statusDot = state === "connected" ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" : state === "reconnecting" ? "animate-pulse bg-gold-400" : "bg-red-400";

  return (
    <main className="w-full text-[#f3efe2]" style={{ background: "linear-gradient(165deg,#080d22 0%,#121539 45%,#080d22 100%)", paddingBottom: `calc(${navHeight + 16}px + ${navHeight ? "0px" : "env(safe-area-inset-bottom)"})` }}>
      {/* Header */}
      <header className="relative overflow-hidden px-[max(1rem,env(safe-area-inset-left),env(safe-area-inset-right))] pb-3 pt-[max(env(safe-area-inset-top),0.75rem)] text-center">
        <Image src={headerArt} alt="" fill priority sizes="100vw" className="object-cover object-[60%_center]" />
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(8,11,30,0.55),rgba(8,11,30,0.1)_70%)]" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[#080d22]" />
        <div className="relative">
          <div aria-hidden className="flex items-center justify-center">
            <Laurel className="-me-1 h-9 w-auto" />
            <Image src="/branding/logo-symbol.svg" alt="" width={30} height={30} className="h-[1.875rem] w-[1.875rem] drop-shadow-[0_0_6px_rgba(232,193,95,0.6)]" />
            <Laurel className="-ms-1 h-9 w-auto -scale-x-100" />
          </div>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#f3e3b5]"><bdi>{tm.eyebrow}</bdi></p>
          <BattleEmblem className="mx-auto -mb-1 mt-0.5 h-12 w-auto drop-shadow-[0_0_10px_rgba(255,200,90,0.45)]" />
          <h1 className="bg-gradient-to-b from-[#fff8e4] via-[#f6e3a8] to-[#dcb056] bg-clip-text font-display text-[30px] font-bold leading-tight text-transparent [filter:drop-shadow(0_2px_8px_rgba(0,0,0,0.7))] [overflow-wrap:anywhere]">
            <bdi>{t.battle.title}</bdi>
          </h1>
          <p className="mx-auto mt-1 w-fit max-w-full rounded-full border-[1.5px] border-gold-400/85 bg-[#0a0f26]/80 px-4 py-0.5 font-display text-[13px] font-bold uppercase tracking-[0.18em] text-gold-300 [overflow-wrap:anywhere]">
            <bdi>{th.dashboardEyebrow}</bdi>
          </p>
          <div role="status" className={`mx-auto mt-2 flex w-fit max-w-full items-center gap-2 rounded-full border bg-[#0a0f26]/80 px-3 py-1 text-[12px] font-bold ${statusTone}`}>
            <span aria-hidden className={`h-2 w-2 flex-none rounded-full ${statusDot}`} />
            <bdi className="min-w-0 [overflow-wrap:anywhere]">{statusLabel}</bdi>
          </div>
        </div>
      </header>

      {/* landscape / wide phones: a centered column, clear of the side notch insets */}
      <div className="mx-auto max-w-xl space-y-3 px-[max(0.75rem,env(safe-area-inset-left),env(safe-area-inset-right))]">
        {/* Room statistics */}
        <section aria-labelledby="host-stats-heading" className={panel}>
          <PanelHeading icon={<Users className="h-4 w-4" strokeWidth={2.2} />}>
            <span id="host-stats-heading">{th.roomStatisticsHeading}</span>
          </PanelHeading>
          <div className="grid grid-cols-3 gap-2">
            <StatCard tone="blue" icon={<Users className="h-5 w-5" strokeWidth={2} />} value={String(connectedCount)} label={th.playersConnectedLabel} />
            <StatCard tone="green" icon={<CircleCheck className={`h-5 w-5 ${allPlayersReady ? "fill-emerald-500/40" : ""}`} strokeWidth={2.2} />} value={`${readyCount}/${players.length}`} label={th.readyPlayersLabel} />
            <StatCard tone="purple" icon={<Users className="h-5 w-5" strokeWidth={2} />} value={String(props.maxPlayers)} label={th.maximumPlayersLabel} />
          </div>
        </section>

        {/* Invitation: QR + room code (side by side when there is room, stacked on narrow phones) */}
        <section aria-labelledby="host-invite-heading" className={`${panel} grid grid-cols-1 items-center gap-3 min-[370px]:grid-cols-[auto_minmax(0,1fr)]`}>
          <h2 id="host-invite-heading" className="sr-only">{th.qrHeading}</h2>
          <figure className="mx-auto flex flex-col items-center">
            {/* white quiet zone of 4 modules (marginSize) inside a gold frame */}
            <div className="rounded-xl bg-gradient-to-b from-[#ffe7a3] to-[#c99632] p-[3px] shadow-[0_0_14px_rgba(232,193,95,0.35)]">
              <div className="rounded-[9px] bg-white">
                <QRCodeSVG value={joinUrl} size={128} level="M" marginSize={4} bgColor="#ffffff" fgColor="#0b1230" title={th.qrHeading} />
              </div>
            </div>
            <figcaption className="-mt-2 rounded-full bg-gradient-to-b from-[#f7dc8a] to-[#c99632] px-3 py-0.5 text-[12px] font-bold text-[#1d1405] shadow">
              <bdi>{th.qrHeading}</bdi>
            </figcaption>
          </figure>
          <div className="min-w-0 text-center">
            <p className="flex items-center justify-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#e9e3d2]">
              <Link2 aria-hidden className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} />
              <bdi className="min-w-0 [overflow-wrap:anywhere]">{tm.roomCodeLabel}</bdi>
            </p>
            <p dir="ltr" className="mt-1.5 rounded-xl border border-[#ffe7a3]/60 bg-gradient-to-b from-[#f7dc8a] via-[#e2b24c] to-[#b9832a] px-2 py-1.5 font-sans text-[26px] font-black leading-none tracking-[0.16em] text-[#1d1405] shadow-[0_0_12px_rgba(232,193,95,0.3)]">
              {roomCode}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              <button type="button" onClick={handleCopy} className="flex min-h-[44px] min-w-0 items-center justify-center gap-2 rounded-full border-[1.5px] border-gold-400/80 bg-[#0a0f26]/80 px-3 text-[14px] font-bold text-[#f3efe2] outline-none active:bg-gold-500/10 focus-visible:ring-2 focus-visible:ring-gold-300">
                <Copy aria-hidden className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} />
                <bdi className="min-w-0 [overflow-wrap:anywhere]">{copied ? tm.copiedMessage : tm.copyCodeButton}</bdi>
              </button>
              <button type="button" onClick={handleShare} className="flex min-h-[44px] min-w-0 items-center justify-center gap-2 rounded-full border-[1.5px] border-gold-400/80 bg-[#0a0f26]/80 px-3 text-[14px] font-bold text-[#f3efe2] outline-none active:bg-gold-500/10 focus-visible:ring-2 focus-visible:ring-gold-300">
                <Share2 aria-hidden className="h-4 w-4 flex-none text-gold-400 rtl:-scale-x-100" strokeWidth={2.2} />
                <bdi className="min-w-0 [overflow-wrap:anywhere]">{tm.shareButton}</bdi>
              </button>
            </div>
            <span aria-live="polite" className="sr-only">{copied ? tm.copiedMessage : ""}</span>
          </div>
        </section>

        {/* Game information */}
        <section aria-labelledby="host-info-heading" className={panel}>
          <PanelHeading icon={<Gamepad2 className="h-4 w-4" strokeWidth={2.2} />}>
            <span id="host-info-heading">{th.gameInformationHeading}</span>
          </PanelHeading>
          <div className="grid grid-cols-2 gap-2">
            <InfoCard icon={<SignalMedium className="h-5 w-5" strokeWidth={2.4} />} label={tm.levelLabel} value={String(props.level)} />
            <InfoCard icon={<BookOpen className="h-5 w-5" strokeWidth={2} />} label={tm.categoryLabel} value={categoryLabel} />
            <InfoCard icon={<Globe className="h-5 w-5" strokeWidth={2} />} label={tm.languageLabel} value={languageLabel} />
            <InfoCard icon={<Target className="h-5 w-5" strokeWidth={2} />} label={tm.difficultyLabel} value={difficultyLabel} />
          </div>
          <p className="mx-auto mt-2 flex w-fit max-w-full items-center gap-2 rounded-full border border-gold-500/45 bg-[#0b1430]/80 px-3 py-1 text-[13px] text-[#e9e3d2]">
            <CircleQuestionMark aria-hidden className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} />
            <bdi className="min-w-0 [overflow-wrap:anywhere]">{th.questionCountLabel}:</bdi>
            <span className="font-display font-bold text-gold-300">{props.questionCount}</span>
          </p>
        </section>

        {/* Host controls + room status */}
        <section aria-labelledby="host-controls-heading" className={panel}>
          <PanelHeading icon={<Settings className="h-4 w-4" strokeWidth={2.2} />}>
            <span id="host-controls-heading">{th.hostControlsHeading}</span>
          </PanelHeading>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={props.onStart}
              disabled={!props.canStart || props.isStarting}
              className="flex min-h-[50px] min-w-0 flex-[1_1_9rem] items-center justify-center gap-2 rounded-full border border-[#ffe7a3]/70 bg-gradient-to-b from-[#f7dc8a] via-[#e2b24c] to-[#b9832a] px-4 text-[16px] font-bold text-[#1d1405] shadow-[0_0_14px_rgba(232,193,95,0.3),inset_0_1px_0_rgba(255,255,255,0.45)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play aria-hidden className="h-4 w-4 flex-none fill-[#1d1405] rtl:-scale-x-100" />
              <bdi className="min-w-0 [overflow-wrap:anywhere]">{props.isStarting ? tm.startingBattle : th.startBattleButton}</bdi>
            </button>
            <button
              type="button"
              onClick={props.onEndRoom}
              className="flex min-h-[50px] min-w-0 flex-[1_1_8rem] items-center justify-center gap-2 rounded-full border-[1.5px] border-red-400/80 bg-[#2a0d16]/70 px-4 text-[16px] font-bold text-red-300 outline-none active:bg-red-500/15 focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <Square aria-hidden className="h-3.5 w-3.5 flex-none fill-red-500 text-red-500" />
              <bdi className="min-w-0 [overflow-wrap:anywhere]">{th.endBattleButton}</bdi>
            </button>
          </div>
          <div className="mt-3 border-t border-white/10 pt-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex min-w-0 items-center gap-2 font-display text-[13px] font-bold uppercase tracking-[0.1em] text-gold-300">
                <Radio aria-hidden className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} />
                <bdi className="min-w-0 [overflow-wrap:anywhere]">{th.roomStatusHeading}</bdi>
              </p>
              <span className={`rounded-full border px-2.5 py-0.5 text-[12px] font-bold ${props.canStart ? "border-emerald-400/70 bg-emerald-500/10 text-emerald-300" : "border-gold-400/70 bg-gold-500/10 text-gold-300"}`}>
                <bdi>{t.battleShared.phaseWaiting}</bdi>
              </span>
            </div>
            <div role="status" aria-live="polite" className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-center text-[13px] text-[#c9cfdb]">
              <span className="flex items-center gap-1.5"><Users aria-hidden className="h-4 w-4 text-gold-400" strokeWidth={2} /><bdi>{th.readyCountLabel.replace("{ready}", String(readyCount)).replace("{total}", String(players.length))}</bdi></span>
              {!props.canStart && <bdi>{tm.minPlayersHint}</bdi>}
            </div>
          </div>
        </section>

        {/* Live player list */}
        <section aria-labelledby="host-players-heading" className={panel}>
          <PanelHeading
            icon={<Users className="h-4 w-4" strokeWidth={2.2} />}
            end={<span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[12px] font-bold text-[#c6cbd6]"><bdi>{th.connectedPlayersLabel.replace("{count}", String(players.length))}</bdi></span>}
          >
            <span id="host-players-heading">{th.livePlayerListHeading} ({players.length})</span>
          </PanelHeading>
          {players.length > 0 && (
            <div className="mb-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div className={`h-full rounded-full transition-[width] duration-300 ${allPlayersReady ? "bg-emerald-400" : "bg-gold-400"} rtl:ms-auto`} style={{ width: `${(readyCount / players.length) * 100}%` }} />
            </div>
          )}
          {players.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[#9aa1b0]"><bdi>{th.noPlayersYet}</bdi></p>
          ) : (
            <ul className="flex flex-col gap-2">
              {players.map((player) => {
                const isHost = player.playerId === hostId;
                const connected = isConnected(player.lastSeenAt);
                const statusText = !connected ? t.battleShared.disconnectedLabel : player.isReady ? tm.readyBadge : tm.waitingBadge;
                const statusTone = !connected ? "border-red-400/60 bg-red-500/10 text-red-300" : player.isReady ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-300" : "border-gold-400/60 bg-gold-500/10 text-gold-300";
                return (
                  <li key={player.id} className={`flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border px-2.5 py-2 ${isHost ? "border-gold-400/70 bg-[#1b1a2c]/80" : "border-white/12 bg-[#0b1430]/70"} ${connected ? "" : "opacity-60"}`}>
                    <span aria-hidden className={`flex h-10 w-10 flex-none items-center justify-center rounded-full border-2 font-display text-[17px] font-bold ${isHost ? "border-gold-400 bg-gradient-to-b from-[#3a2d0e] to-[#15110a] text-gold-300" : "border-purple-300/70 bg-gradient-to-b from-[#3b2370] to-[#160c34] text-purple-100"}`}>
                      {player.displayName.charAt(0).toUpperCase()}
                    </span>
                    {/* name gets the full row width; host crown + status sit underneath it. With very large
                        text on the narrowest phones the Remove button wraps below instead of squeezing the name. */}
                    <span className="min-w-[5rem] flex-1">
                      <span className="flex min-w-0 items-center gap-1.5 text-[15px] font-bold text-[#f7f1e1]">
                        <bdi className="min-w-0 truncate">{player.displayName}</bdi>
                        <span aria-hidden className="flex-none">{flagForLanguage(player.languageCode)}</span>
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {isHost && (
                          <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-gold-400">
                            <Crown aria-hidden className="h-3.5 w-3.5 flex-none fill-gold-400/60" strokeWidth={2} />
                            <bdi>{tm.hostBadge}</bdi>
                          </span>
                        )}
                        <span className={`flex items-center gap-1 rounded-full border px-2 py-px text-[11px] font-bold ${statusTone}`}>
                          {connected && player.isReady && <CircleCheck aria-hidden className="h-3 w-3 flex-none" strokeWidth={2.6} />}
                          <bdi>{statusText}</bdi>
                        </span>
                      </span>
                    </span>
                    {!isHost && (
                      <button
                        type="button"
                        onClick={() => props.onRemovePlayer(player.playerId)}
                        aria-label={`${th.removePlayerButton} ${player.displayName}`}
                        className="ms-auto flex min-h-[44px] min-w-[44px] flex-none items-center justify-center rounded-full border border-red-400/50 px-2.5 text-[12px] font-bold text-red-300 outline-none active:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-red-300"
                      >
                        <bdi className="[overflow-wrap:anywhere]">{th.removePlayerButton}</bdi>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Global champions (same read-only leaderboard as the desktop preview) */}
        <section aria-labelledby="host-champions-heading" className={panel}>
          <PanelHeading
            icon={<Trophy className="h-4 w-4" strokeWidth={2.2} />}
            end={
              <a href="/leaderboard" target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-1 text-[12px] font-bold text-[#e9e3d2] outline-none focus-visible:ring-2 focus-visible:ring-gold-300">
                <bdi>{th.viewFullLeaderboardButton}</bdi>
                <span aria-hidden className="rtl:-scale-x-100">›</span>
              </a>
            }
          >
            <span id="host-champions-heading">{th.leaderboardPreviewHeading}</span>
          </PanelHeading>
          {failed ? (
            <p className="py-3 text-center text-[13px] text-[#9aa1b0]"><bdi>{th.leaderboardPreviewUnavailable}</bdi></p>
          ) : rows === null ? (
            <div className="flex flex-col gap-2" aria-busy="true" aria-label={th.leaderboardPreviewLoading}>
              {[0, 1, 2].map((i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-white/[0.05]" />)}
            </div>
          ) : rows.length === 0 ? (
            <p className="py-3 text-center text-[13px] text-[#9aa1b0]"><bdi>{th.leaderboardPreviewEmpty}</bdi></p>
          ) : (
            <ol className="flex flex-col gap-2">
              {rows.map((row, index) => (
                <li key={row.playerId} className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-2.5 py-1.5 ${index < 3 ? "border-gold-400/60 bg-[#141a3a]/80" : "border-white/10 bg-[#0b1430]/60"}`}>
                  <Medal rank={index + 1} />
                  <bdi className="min-w-0 flex-1 truncate text-[15px] font-bold text-[#f7f1e1]">{row.displayName}</bdi>
                  <span className="flex flex-none items-center gap-1 font-display text-[15px] font-bold text-gold-300">
                    <Trophy aria-hidden className="h-4 w-4 fill-gold-500/40 text-gold-400" strokeWidth={2} />
                    <bdi dir="ltr">{formatMetricValue(row.totalXp, "total_xp")}</bdi>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
