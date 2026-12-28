"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  Crown,
  Gamepad2,
  Globe,
  KeyRound,
  LogIn,
  SignalMedium,
  Trophy,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LANGUAGES, type LangCode } from "@/lib/i18n/locales";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { difficultyForLevel } from "@/lib/levels";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { Laurel } from "@/components/learn/CategoryArt";
import headerArt from "@/public/images/battle/battle-header.webp";
import hostArt from "@/public/images/battle/battle-host.webp";
import joinArt from "@/public/images/battle/battle-join.webp";

// Mission 37H — phone layout of the Online Bible Battle entry page (native app
// and mobile web). Presentation only: all state and actions stay in
// app/multiplayer/page.tsx (the desktop layout is unchanged there). Joining
// hands the room code to the existing /multiplayer/join flow, which keeps its
// own validation, name/language confirmation and join logic. Artwork is
// decorative and text-free; every visible word comes from lib/i18n.

/** Same normalisation as app/multiplayer/join/page.tsx: upper-case letters and digits, 6 max.
 * (No maxLength on the field itself, so a pasted "abc-123" is cleaned before it is cut to 6.) */
export function normaliseRoomCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}

export interface MobileBattleEntryProps {
  className?: string;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  categoryId: CategoryId;
  onCategoryChange: (id: CategoryId) => void;
  level: number;
  onLevelChange: (level: number) => void;
  levelOptions: readonly number[];
  maxPlayers: number;
  onMaxPlayersChange: (count: number) => void;
  maxPlayerOptions: readonly number[];
  status: string;
  isLoading: boolean;
  isSwitchingPlayer: boolean;
  isOnline: boolean;
  onCreateRoom: (event: FormEvent<HTMLFormElement>) => void;
  onJoinWithCode: (code: string) => void;
  onSwitchPlayer: () => void;
  onBackToHome: () => void;
}

// 16px text keeps iOS Safari / WKWebView from zooming into focused fields.
const fieldBase =
  "w-full min-h-[48px] rounded-xl border border-gold-500/45 bg-[#0a1024]/85 text-[16px] text-[#f7f1e1] outline-none transition-colors placeholder:text-[#8b92a3] focus:border-gold-300 focus-visible:ring-2 focus-visible:ring-gold-300/70";

function SelectField({ id, label, icon, value, onChange, children }: {
  id: string;
  label: string;
  icon: ReactNode;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    // bottom-aligned so paired fields line up even when one label wraps to two lines
    <div className="flex h-full min-w-0 flex-col justify-end">
      <label htmlFor={id} className="mb-1 block text-[12px] font-bold leading-[1.25] text-[#e9e3d2]">
        <bdi>{label}</bdi>
      </label>
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-gold-400">
          {icon}
        </span>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldBase} appearance-none truncate pe-8 ps-9`}
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#e9e3d2]" />
      </div>
    </div>
  );
}

/** Crossed gold swords behind a shield bearing an open Bible. */
function BattleEmblem({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  // swords pivot on the shield centre: tips fan out above it, hilts below
  const sword = (angle: number) => (
    <g transform={`rotate(${angle} 60 52)`}>
      <path d="M56.4 5 L60 -5 L63.6 5 L63.6 74 L56.4 74 Z" fill={`url(#${id}blade)`} stroke="#7a4a0e" strokeWidth="0.6" />
      <path d="M60 2 L60 72" stroke="#fffbe8" strokeOpacity="0.7" strokeWidth="0.8" />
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
        <radialGradient id={`${id}glow`} cx="60" cy="48" r="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="52" r="50" fill={`url(#${id}glow)`} />
      {sword(-42)}
      {sword(42)}
      <path d="M60 31 L77 36.5 L77 53 Q77 69 60 79 Q43 69 43 53 L43 36.5 Z" fill="#14183a" stroke={`url(#${id}gold)`} strokeWidth="2.6" />
      <path d="M60 35 L73.5 39.5 L73.5 53 Q73.5 66 60 74.5 Q46.5 66 46.5 53 L46.5 39.5 Z" fill="none" stroke="#e2ac45" strokeOpacity="0.45" strokeWidth="0.9" />
      <g fill={`url(#${id}gold)`}>
        <path d="M49.5 50 Q54.5 47 59.2 49.6 L59.2 61 Q54.5 58.6 49.5 61 Z" />
        <path d="M70.5 50 Q65.5 47 60.8 49.6 L60.8 61 Q65.5 58.6 70.5 61 Z" />
      </g>
      <rect x="59.2" y="49" width="1.6" height="13" fill="#a51e2a" />
    </svg>
  );
}

export default function MobileBattleEntry(props: MobileBattleEntryProps) {
  const { t, lang, setLang } = useLanguage();
  const tm = t.multiplayerLobby;
  const [roomCode, setRoomCode] = useState("");
  const busy = props.isLoading || props.isSwitchingPlayer;
  const minPlayers = Math.min(...props.maxPlayerOptions);
  const maxPlayers = Math.max(...props.maxPlayerOptions);

  function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    props.onJoinWithCode(roomCode);
  }

  return (
    // Cancels the page's desktop padding (px-4 py-12) so the header art runs edge to edge on phones.
    <div className={`-mx-4 -mt-12 ${props.className ?? ""}`}>
      {/* Header: cinematic banner, brand line, emblem, gold title between laurels */}
      <header className="relative overflow-hidden px-4 pb-4 pt-3 text-center">
        <Image src={headerArt} alt="" fill priority={false} sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-[60%_center]" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[#0a0e24]" />
        <button
          type="button"
          onClick={props.onBackToHome}
          aria-label={tm.backToHome}
          className="absolute start-1 top-1 z-10 flex h-11 w-11 items-center justify-center rounded-full text-[26px] leading-none text-gold-400 outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
        >
          <span aria-hidden className="inline-block rtl:-scale-x-100">←</span>
        </button>
        <div className="relative">
          <p className="mx-auto flex max-w-[16rem] items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#f3e3b5]">
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-400/80" />
            <bdi>{tm.eyebrow}</bdi>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-400/80" />
          </p>
          <BattleEmblem className="mx-auto mt-0.5 h-[5.25rem] w-auto drop-shadow-[0_0_12px_rgba(255,200,90,0.5)]" />
          <div className="-mt-1 flex items-center justify-center gap-1">
            <Laurel className="h-10 w-auto flex-none" />
            <h1 className="min-w-0 bg-gradient-to-b from-[#fff8e4] via-[#f6e3a8] to-[#dcb056] bg-clip-text font-display text-[26px] font-bold leading-tight text-transparent [text-wrap:balance] [filter:drop-shadow(0_2px_10px_rgba(0,0,0,0.6))]">
              <bdi>{tm.heading}</bdi>
            </h1>
            <Laurel className="h-10 w-auto flex-none -scale-x-100" />
          </div>
          <p className="mx-auto mt-1.5 max-w-[22rem] text-[13px] leading-[1.35] text-[#eef0f5] [text-shadow:0_1px_6px_rgba(0,0,0,0.85)]">
            <bdi>{tm.subheading}</bdi>
          </p>
        </div>
      </header>

      <div className="space-y-3 px-3">
        <OfflineBanner mode="block" reassureText="" blockText={t.offline.liveBattleBlocked} />

        {/* Player Setup */}
        <section aria-labelledby="battle-player-setup" className="rounded-2xl border-[1.5px] border-gold-400/90 bg-[#0b1226]/95 p-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_12px_rgba(232,193,95,0.2)]">
          <h2 id="battle-player-setup" className="inline-flex items-center gap-2 rounded-full border border-gold-400/80 bg-[#070b1c] px-3 py-1 text-[15px] font-bold text-gold-300">
            <User className="h-4 w-4 flex-none" strokeWidth={2.2} aria-hidden />
            <bdi>{tm.playerSetupHeading}</bdi>
          </h2>
          <div className="mt-3 space-y-2.5">
            <div>
              <label htmlFor="mobile-player-name" className="mb-1 flex items-center gap-1.5 text-[12px] font-bold text-[#e9e3d2]">
                <User className="h-3.5 w-3.5 text-gold-400" strokeWidth={2.2} aria-hidden />
                <bdi>{tm.playerNameLabel}</bdi>
              </label>
              <input
                id="mobile-player-name"
                type="text"
                value={props.playerName}
                onChange={(event) => props.onPlayerNameChange(event.target.value)}
                maxLength={30}
                placeholder={tm.playerNamePlaceholder}
                enterKeyHint="done"
                className={`${fieldBase} px-4`}
              />
            </div>
            <SelectField
              id="mobile-battle-language"
              label={tm.languageLabel}
              icon={<Globe className="h-[18px] w-[18px]" strokeWidth={2} />}
              value={lang}
              onChange={(value) => setLang(value as LangCode)}
            >
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code} className="bg-navy-900">
                  {language.flag} {language.nativeName} — {language.englishName}
                </option>
              ))}
            </SelectField>
          </div>
        </section>

        {/* Create Game (Host) */}
        <form
          onSubmit={props.onCreateRoom}
          aria-labelledby="battle-create-heading"
          className="relative overflow-hidden rounded-2xl border-[1.5px] border-gold-400/90 bg-[#0b1226] p-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_14px_rgba(232,193,95,0.25)]"
        >
          <Image src={hostArt} alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-right-top" />
          <div className="relative">
            <h2 id="battle-create-heading" className="inline-flex items-center gap-2 rounded-full border border-gold-400/80 bg-[#070b1c]/90 px-3 py-1 text-[15px] font-bold text-gold-300">
              <Crown className="h-[18px] w-[18px] flex-none fill-gold-400/30" strokeWidth={2.2} aria-hidden />
              <bdi>{tm.createGameHostTitle}</bdi>
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 min-[370px]:grid-cols-[minmax(0,1fr)_5.75rem]">
              <div className="min-[370px]:col-span-2">
                <SelectField
                  id="mobile-create-category"
                  label={tm.categoryLabel}
                  icon={<BookOpen className="h-[18px] w-[18px]" strokeWidth={2} />}
                  value={props.categoryId}
                  onChange={(value) => props.onCategoryChange(value as CategoryId)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-navy-900">
                      {t.categories[c.id]?.title ?? c.id}
                    </option>
                  ))}
                </SelectField>
              </div>
              <SelectField
                id="mobile-create-level"
                label={tm.levelLabel}
                icon={<SignalMedium className="h-[18px] w-[18px]" strokeWidth={2.4} />}
                value={props.level}
                onChange={(value) => props.onLevelChange(Number(value))}
              >
                {props.levelOptions.map((n) => (
                  <option key={n} value={n} className="bg-navy-900">
                    {/* the "Level" label sits right above the field, so options read "4 — Medium" and fit every language */}
                    {n} — {t.quiz.difficulty[difficultyForLevel(n)]}
                  </option>
                ))}
              </SelectField>
              <SelectField
                id="mobile-create-max-players"
                label={tm.maxPlayersLabel}
                icon={<Users className="h-[18px] w-[18px]" strokeWidth={2} />}
                value={props.maxPlayers}
                onChange={(value) => props.onMaxPlayersChange(Number(value))}
              >
                {props.maxPlayerOptions.map((n) => (
                  <option key={n} value={n} className="bg-navy-900">
                    {n}
                  </option>
                ))}
              </SelectField>
            </div>
            <button
              type="submit"
              disabled={busy || !props.isOnline}
              className="mt-3.5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#ffe7a3]/70 bg-gradient-to-b from-[#f7dc8a] via-[#e2b24c] to-[#b9832a] px-5 py-2 text-[16px] font-bold text-[#1d1405] shadow-[0_0_16px_rgba(232,193,95,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-200 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-5 w-5 flex-none" strokeWidth={2.4} aria-hidden />
              <bdi>{props.isLoading ? tm.creatingRoom : tm.createRoomButton}</bdi>
            </button>
          </div>
        </form>

        {props.status && (
          <div role="status" aria-live="polite" className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-center text-[14px] text-[#d6dae3]">
            <bdi>{props.status}</bdi>
          </div>
        )}

        {/* Join an Existing Room — hands the code to the existing /multiplayer/join flow */}
        <form
          onSubmit={handleJoin}
          aria-labelledby="battle-join-heading"
          className="relative overflow-hidden rounded-2xl border-[1.5px] border-purple-400/80 bg-[#160c34] p-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_16px_rgba(139,92,246,0.35)]"
        >
          <Image src={joinArt} alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-right" />
          <div className="relative">
            <h2 id="battle-join-heading" className="inline-flex items-center gap-2 rounded-full border border-purple-300/70 bg-[#100827]/90 px-3 py-1 text-[15px] font-bold text-[#efe7ff]">
              <Users className="h-[18px] w-[18px] flex-none" strokeWidth={2.2} aria-hidden />
              <bdi>{tm.joinExistingRoomTitle}</bdi>
            </h2>
            <p className="mt-2 text-[13px] leading-[1.35] text-[#e6e0f5]">
              <bdi>{tm.joinRoomDescription}</bdi>
            </p>
            <div className="mt-2.5 flex flex-col gap-2 min-[360px]:flex-row">
              <div className="relative min-w-0 flex-1">
                <KeyRound aria-hidden className="pointer-events-none absolute start-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gold-400" strokeWidth={2} />
                <input
                  type="text"
                  value={roomCode}
                  onChange={(event) => setRoomCode(normaliseRoomCode(event.target.value))}
                  aria-label={tm.roomCodeLabel}
                  placeholder={tm.roomCodePlaceholder}
                  autoCapitalize="characters"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  dir="ltr"
                  className={`${fieldBase} border-purple-300/50 bg-[#0d0820]/85 ps-10 pe-3 font-bold uppercase tracking-[0.25em] focus:border-purple-200 focus-visible:ring-purple-300/70`}
                />
              </div>
              <button
                type="submit"
                className="flex min-h-[48px] flex-none items-center justify-center gap-2 rounded-full border border-purple-200/50 bg-gradient-to-b from-[#9d6bff] to-[#6b2fd6] px-5 text-[16px] font-bold text-white shadow-[0_0_16px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-purple-200"
              >
                <LogIn className="h-5 w-5 flex-none rtl:-scale-x-100" strokeWidth={2.2} aria-hidden />
                <bdi>{tm.joinRoomButton}</bdi>
              </button>
            </div>
          </div>
        </form>

        {/* Change / Switch Player */}
        <button
          type="button"
          onClick={props.onSwitchPlayer}
          disabled={busy}
          className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-white/15 bg-[#0b1226]/90 px-3.5 py-2.5 text-start outline-none transition-colors active:bg-white/5 focus-visible:ring-2 focus-visible:ring-gold-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ArrowLeftRight className="h-5 w-5 flex-none text-[#c9cfdb]" strokeWidth={2} aria-hidden />
          <span className="min-w-0">
            <span className="block text-[14px] font-bold text-[#f3efe2]">
              <bdi>{props.isSwitchingPlayer ? tm.switchingPlayer : tm.switchPlayerButton}</bdi>
            </span>
            <span className="block text-[12px] leading-4 text-[#9aa1b0]">
              <bdi>{tm.switchPlayerHint}</bdi>
            </span>
          </span>
        </button>

        {/* Feature strip — player range comes from the host's actual Max Players options */}
        <ul className="grid grid-cols-3 divide-x divide-gold-500/30 rounded-2xl border-[1.5px] border-gold-400/80 bg-[#0b1226]/90 py-3 text-center rtl:divide-x-reverse">
          {[
            { icon: <Gamepad2 className="h-6 w-6" strokeWidth={1.9} />, title: tm.featurePlayTogether, note: tm.featurePlayers.replace("{min}", String(minPlayers)).replace("{max}", String(maxPlayers)) },
            { icon: <Users className="h-6 w-6" strokeWidth={1.9} />, title: tm.featureForEveryone, note: tm.featureAudience },
            { icon: <Trophy className="h-6 w-6" strokeWidth={1.9} />, title: tm.featureLearnCompete, note: tm.featureLearnCompeteHint },
          ].map((item, i) => (
            <li key={i} className="min-w-0 px-1.5">
              <span aria-hidden className="mx-auto flex justify-center text-gold-400">{item.icon}</span>
              <span className="mt-1 block text-[13px] font-bold leading-tight text-[#f3efe2]">
                <bdi>{item.title}</bdi>
              </span>
              <span className="mt-0.5 block text-[11px] leading-[1.3] text-[#a9b0be]">
                <bdi>{item.note}</bdi>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
