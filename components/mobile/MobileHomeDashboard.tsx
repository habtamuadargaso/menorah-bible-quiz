"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BarChart3, BookOpen, CalendarDays, ChevronDown, ChevronRight, Church, Flame, Play, Swords, Users } from "lucide-react";
import heroArtwork from "@/public/images/menorah-hero-premium.webp";
import welcomeBannerArt from "@/public/images/home-welcome-banner.webp";
import { Laurel } from "@/components/learn/CategoryArt";
import { ChurchScene, FriendsScene, LevelMedallion, LiveScene, SoloScene, VerseScene } from "@/components/mobile/ModeIllustrations";
import { getDailyVerse, getVerseText } from "@/lib/bible/verses";
import type { ProfileStats } from "@/lib/profileStats";
import { hapticLight } from "@/lib/mobile/haptics";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { UIStrings } from "@/lib/i18n/types";
import { SHOW_CHURCH_MODE, SHOW_DAILY_CHALLENGE } from "@/lib/features/version";

type Props = {
  displayName: string;
  isGuest: boolean;
  level: number;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
  streak: number;
  stats: ProfileStats | null;
  onDailyChallenge: () => void;
  onLiveBattle: () => void;
  onChurchMode: () => void;
  /** Mission 37 — native app only (set by app/page.tsx): compact Home that fits a phone screen. The website never passes it. */
  compact?: boolean;
};

const cardSurface = "rounded-[22px] border border-white/10 bg-white/[0.045] shadow-[0_16px_40px_rgba(0,0,0,0.24)]";

// Mission 37B — native compact Home only: per-mode accent + illustration.
const modeTheme: Record<string, { card: string; icon: string; scene: (props: { className?: string }) => JSX.Element }> = {
  solo: { card: "border-blue-400/60 shadow-[0_0_14px_rgba(96,165,250,0.18)]", icon: "border-blue-300/50 bg-blue-600/40 text-blue-100", scene: SoloScene },
  friends: { card: "border-teal-400/60 shadow-[0_0_14px_rgba(45,212,191,0.18)]", icon: "border-teal-300/50 bg-teal-600/35 text-teal-100", scene: FriendsScene },
  live: { card: "border-purple-400/60 shadow-[0_0_14px_rgba(192,132,252,0.2)]", icon: "border-purple-300/50 bg-purple-600/40 text-purple-100", scene: LiveScene },
  church: { card: "border-fuchsia-400/60 shadow-[0_0_14px_rgba(232,121,249,0.2)]", icon: "border-fuchsia-300/50 bg-fuchsia-600/35 text-fuchsia-100", scene: ChurchScene },
  daily: { card: "border-amber-400/60 shadow-[0_0_14px_rgba(251,191,36,0.18)]", icon: "border-amber-300/50 bg-amber-600/35 text-amber-100", scene: VerseScene },
};

// Mission 37D — the medallion's tiny "Level" label is scaled down only when a
// language's word is wider than the shield face (Afaan Oromo, Swahili,
// Italian); labels that fit get no style at all, so the shield is unchanged.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MEDALLION_FACE_RATIO = 0.48; // usable shield face width / medallion width

function MedallionLabel({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  useIsomorphicLayoutEffect(() => {
    const label = ref.current;
    const medallion = label?.closest<HTMLElement>("[data-medallion]");
    if (!label || !medallion) return;
    const fit = () => {
      const available = medallion.clientWidth * MEDALLION_FACE_RATIO;
      const needed = label.scrollWidth;
      setScale(needed > available && needed > 0 ? available / needed : 1);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(medallion);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [text]);
  return (
    <span
      ref={ref}
      className="whitespace-nowrap text-[0.40625rem] font-bold uppercase tracking-[0.06em] text-gold-300"
      style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
    >
      {text}
    </span>
  );
}

// Mission 37C — Home copy comes from lib/i18n (t.home.*). Plural unit forms
// follow Intl.PluralRules for the selected language (Arabic has six forms).
type PluralForms = UIStrings["home"]["streakDays"];

function pluralForm(forms: PluralForms, count: number, lang: string): string {
  let category: Intl.LDMLPluralRule = "other";
  try {
    category = new Intl.PluralRules(lang).select(count);
  } catch {
    // unknown locale — fall back to "other"
  }
  return forms[category] ?? forms.other;
}

/** Splits a translation around one placeholder: "{count} Days" → ["", " Days"]. */
function splitTemplate(template: string, token: string): [string, string] {
  const index = template.indexOf(token);
  return index < 0 ? [template, ""] : [template.slice(0, index), template.slice(index + token.length)];
}

/** Mission 37I — glowing gold-and-orange streak flame; grey when there is no streak. */
function StreakFlame({ lit, className }: { lit: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 48" aria-hidden focusable={false} className={`${className ?? ""} ${lit ? "drop-shadow-[0_0_8px_rgba(255,150,40,0.6)]" : ""}`}>
      <defs>
        <linearGradient id={`${id}o`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={lit ? "#d9480f" : "#4b5263"} />
          <stop offset="0.55" stopColor={lit ? "#fb8c1d" : "#5d6577"} />
          <stop offset="1" stopColor={lit ? "#ffd166" : "#717a8d"} />
        </linearGradient>
        <linearGradient id={`${id}i`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={lit ? "#ffb13b" : "#6b7386"} />
          <stop offset="1" stopColor={lit ? "#fff4c2" : "#8a92a4"} />
        </linearGradient>
      </defs>
      <path d="M20 2 C23 11 33 15 33 29 C33 39 27 46 20 46 C13 46 7 39 7 29 C7 22 11 18 13 13 C14 19 16 21 18 22 C17 15 17 8 20 2 Z" fill={`url(#${id}o)`} />
      <path d="M20 20 C22 26 27 29 27 35 C27 40 24 44 20 44 C16 44 13 40 13 35 C13 31 15 29 17 26 C17 30 18 31 19 32 C19 28 19 24 20 20 Z" fill={`url(#${id}i)`} />
    </svg>
  );
}

export default function MobileHomeDashboard({
  displayName,
  isGuest,
  level,
  totalXp,
  xpIntoLevel,
  xpForNextLevel,
  progressPct,
  streak,
  stats,
  onDailyChallenge,
  onLiveBattle,
  onChurchMode,
  compact = false,
}: Props) {
  const { lang, t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [verseOpen, setVerseOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const name = isGuest ? t.common.guest : displayName;
  const verse = getDailyVerse();
  const verseText = getVerseText(verse, lang);
  // Scripture is never machine-translated: languages without reviewed verse
  // text show the English verse, marked as English so RTL layouts render its
  // punctuation correctly.
  const verseIsFallback = !verse.text[lang];
  const [welcomeBefore, welcomeAfter] = splitTemplate(t.home.welcomeBack, "{name}");
  const welcome = (
    <>
      {welcomeBefore.split("\n").map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line && <bdi>{line}</bdi>}</Fragment>)}
      <span className="text-gold-400"><bdi>{name}{welcomeAfter}</bdi></span>
    </>
  );
  const renderStreakCount = (forms: PluralForms, unitClassName: string) => {
    const [before, after] = splitTemplate(pluralForm(forms, streak, lang), "{count}");
    return (
      <bdi>
        {before.trim() && <><span className={unitClassName}>{before.trim()}</span>{before.endsWith(" ") ? " " : ""}</>}
        {streak}
        {after.trim() && <>{after.startsWith(" ") ? " " : ""}<span className={unitClassName}>{after.trim()}</span></>}
      </bdi>
    );
  };
  const activity = stats?.recentActivity.slice(0, 3) ?? [];
  const entrance = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0.15 : 0.28, delay },
  });

  const modes = [
    {
      key: "solo",
      title: t.home.modes.solo.title,
      subtitle: t.home.modes.solo.subtitle,
      icon: Play,
      accent: "border-blue-400/25 bg-blue-500/10 text-blue-300",
      href: "/learn",
    },
    {
      key: "friends",
      title: t.friendsBattle.navTitle,
      subtitle: t.home.modes.friends.subtitle,
      icon: Users,
      accent: "border-teal-400/25 bg-teal-500/10 text-teal-300",
      href: "/friends-battle",
    },
    {
      key: "live",
      title: t.home.modes.live.title,
      subtitle: t.home.modes.live.subtitle,
      icon: Swords,
      accent: "border-purple-400/25 bg-purple-500/10 text-purple-300",
      onClick: onLiveBattle,
    },
    {
      key: "church",
      title: t.church.heading,
      subtitle: t.home.modes.church.subtitle,
      icon: Church,
      accent: "border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-300",
      onClick: onChurchMode,
    },
    {
      key: "daily",
      title: t.home.modes.daily.title,
      subtitle: t.home.modes.daily.subtitle,
      icon: CalendarDays,
      accent: "border-amber-400/25 bg-amber-500/10 text-amber-300",
      onClick: onDailyChallenge,
    },
  ];
  const visibleModes = modes.filter((mode) => {
    if (mode.key === "daily") return SHOW_DAILY_CHALLENGE;
    if (mode.key === "church") return SHOW_CHURCH_MODE;
    return true;
  });
  const modeGroups = [
    { label: t.home.playNow, items: visibleModes.slice(0, 3) },
    { label: t.home.specialModes, items: visibleModes.slice(3) },
  ].filter((group) => group.items.length > 0);

  const activityContent = activity.length === 0 ? (
    <div className="flex flex-col items-center px-3 py-6 text-center"><BookOpen className="h-6 w-6 text-[#687184]" strokeWidth={1.6} aria-hidden /><p className="mt-3 text-sm leading-6 text-[#8f97a7]"><bdi>{t.home.activityEmpty}</bdi></p></div>
  ) : (
    <ol className="divide-y divide-white/10">
      {activity.map((entry) => {
        const category = t.categories[entry.categoryId];
        return <li key={entry.date} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="h-2 w-2 flex-none rounded-full bg-gold-500" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#f3efe2]"><bdi>{category.title}</bdi></p><p className="mt-0.5 text-xs text-[#8f97a7]"><bdi><bdi>{entry.correct}/{entry.total}</bdi> {t.result.correct.toLowerCase()} · <bdi>+{entry.xpEarned} XP</bdi></bdi></p></div><time className="text-[10px] text-[#737c8d]">{new Date(entry.date).toLocaleDateString(lang === "am" ? "am-ET" : lang === "en" ? undefined : lang, { month: "short", day: "numeric" })}</time></li>;
      })}
    </ol>
  );

  if (compact) {
    // Mission 37B — premium native Home: sized so header + dashboard + footer
    // links fit above the bottom nav on a 6.1" iPhone without scrolling.
    const goldCard = "rounded-[18px] border border-gold-500/35 bg-gradient-to-br from-[#13214a]/90 to-[#0a1430]/95 shadow-[0_10px_28px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]";
    return (
      <div className="space-y-2 px-3 pb-1 pt-2">
        {/* Mission 37I — cinematic welcome banner: sunrise mountains, golden menorah on an open Bible (text-free art). */}
        <motion.section {...entrance()} className="relative min-h-[108px] overflow-hidden rounded-[18px] border-[1.5px] border-gold-400/85 bg-[#0a1230] px-4 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.35),0_0_14px_rgba(232,193,95,0.22)]">
          <Image src={welcomeBannerArt} alt="" fill priority sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-right rtl:-scale-x-100" />
          <div className="relative z-10 flex min-h-[82px] max-w-[60%] flex-col justify-center">
            <p className="font-display text-[19px] font-bold leading-[1.1] text-[#fbf6e8] [overflow-wrap:anywhere] [text-shadow:0_2px_8px_rgba(0,0,0,0.8)] [&>span]:mt-0.5 [&>span]:inline-block [&>span]:bg-gradient-to-b [&>span]:from-[#fff3c4] [&>span]:to-[#e2ac45] [&>span]:bg-clip-text [&>span]:text-[23px] [&>span]:italic [&>span]:text-transparent">
              {welcome}
            </p>
            <span aria-hidden className="mt-1 h-[2px] w-24 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-transparent rtl:bg-gradient-to-l" />
            <p className="mt-1 line-clamp-2 font-display text-[12px] italic leading-[15px] text-[#e4e7ee] [text-shadow:0_1px_4px_rgba(0,0,0,0.85)]">
              <bdi>{t.home.welcomeSubtitle}</bdi>
            </p>
          </div>
        </motion.section>

        {/* Mission 37I — player progress: laurelled gold shield, glowing XP bar, streak flame. Values are the live props. */}
        <motion.section {...entrance(0.03)} aria-label={t.home.playerProgressLabel} className="flex min-h-[76px] items-center gap-2 rounded-[18px] border-[1.5px] border-gold-400/80 bg-gradient-to-br from-[#14224e]/95 to-[#0a1430] px-2 py-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.32),0_0_12px_rgba(232,193,95,0.18),inset_0_1px_0_rgba(255,236,170,0.08)]">
          <div className="relative flex flex-none items-center">
            <Laurel className="h-11 w-auto -me-2.5" />
            <div data-medallion className="relative flex h-[3.75rem] w-[3.75rem] flex-none items-center justify-center">
              <LevelMedallion className="absolute inset-0 h-full w-full drop-shadow-[0_0_8px_rgba(232,193,95,0.5)]" />
              <span className="relative flex flex-col items-center pt-1.5 leading-none">
                <MedallionLabel text={t.common.level} />
                <span className="mt-0.5 font-display text-[22px] font-bold text-gold-300 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">{level}</span>
              </span>
            </div>
            <Laurel className="h-11 w-auto -ms-2.5 -scale-x-100" />
          </div>
          <div className="min-w-0 flex-1 border-x border-gold-500/30 px-2.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate font-display text-[12px] font-bold text-[#f3efe2]"><bdi>{t.home.xpProgress}</bdi></span>
              <span className="flex-none rounded-full border border-gold-400/70 bg-navy-950/60 px-1.5 text-[10px] font-bold leading-4 text-gold-300"><bdi>{progressPct}%</bdi></span>
            </div>
            <span className="block font-display text-[16px] font-bold leading-5 text-gold-300"><bdi dir="ltr">{xpIntoLevel} <span className="text-[11px] font-normal text-[#c3c9d5]">/ {xpForNextLevel} XP</span></bdi></span>
            <div className="mt-1 h-2 overflow-hidden rounded-full border border-white/10 bg-navy-950/70"><div className="h-full rounded-full bg-gradient-to-r from-[#fff0b0] via-gold-400 to-gold-600 shadow-[0_0_8px_rgba(255,214,110,0.75)] rtl:bg-gradient-to-l" style={{ width: `${progressPct}%` }} /></div>
          </div>
          <div className="flex flex-none items-center gap-1 pe-1">
            <StreakFlame lit={streak > 0} className="h-9 w-auto" />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-[11px] font-bold text-[#f3efe2]"><bdi>{t.home.streak}</bdi></span>
              <span className={`font-display text-[15px] font-bold ${streak > 0 ? "text-gold-300" : "text-[#c3c9d5]"}`}>{renderStreakCount(t.home.streakDays, "text-[11px]")}</span>
            </span>
          </div>
        </motion.section>

        <motion.div {...entrance(0.05)}>
          <Link href="/learn" onClick={hapticLight} className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-gold-200/60 bg-gradient-to-b from-[#ffe58a] via-gold-400 to-gold-600 px-5 font-display text-base font-bold text-navy-950 shadow-[0_8px_22px_rgba(201,154,46,0.35),inset_0_1px_0_rgba(255,255,255,0.65),inset_0_-2px_0_rgba(120,80,10,0.25)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950">
            <Play className="h-4 w-4 fill-navy-950" aria-hidden />
            <bdi>{t.home.continueJourney}</bdi>
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </Link>
        </motion.div>

        <motion.section {...entrance(0.07)}>
          <h2 className="mb-1.5 flex items-center gap-3 px-1 font-display text-[13px] font-bold uppercase tracking-[0.22em] text-gold-400">
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-500/60 rtl:bg-gradient-to-l" />
            <bdi>{modeGroups[0]?.label}</bdi>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-500/60 rtl:bg-gradient-to-r" />
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {visibleModes.map(({ icon: Icon, ...mode }, index) => {
              const spanFull = visibleModes.length % 2 === 1 && index === visibleModes.length - 1;
              const theme = modeTheme[mode.key] ?? modeTheme.solo;
              const Scene = theme.scene;
              const content = (
                <>
                  {/* RTL: artwork shifts toward the inline end inside its own clip box instead of being mirrored. */}
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 end-0 w-[68%] overflow-hidden"><Scene className="h-full w-full opacity-90 rtl:-translate-x-[38%]" /></span>
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b1430] via-[#0b1430]/70 to-transparent rtl:bg-gradient-to-l" />
                  <span className={`pointer-events-none relative flex h-9 w-9 flex-none items-center justify-center rounded-xl border ${theme.icon}`}><Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden /></span>
                  <span className="pointer-events-none relative mt-auto block min-w-0 font-display text-[15px] font-bold leading-tight text-[#fbf6e8] [overflow-wrap:anywhere] [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]"><bdi>{mode.title}</bdi></span>
                  <span className="pointer-events-none relative line-clamp-2 min-w-0 max-w-[85%] text-[11px] leading-[14px] text-[#c3c9d5] [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]"><bdi>{mode.subtitle}</bdi></span>
                </>
              );
              const classes = `relative flex min-h-[100px] w-full min-w-0 flex-col items-start gap-0.5 overflow-hidden rounded-[18px] border bg-[#0b1430] p-2.5 text-start outline-none transition-transform active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-gold-300 ${theme.card} ${spanFull ? "col-span-2" : ""}`;
              return mode.href ? <Link key={mode.title} href={mode.href} onClick={hapticLight} aria-label={mode.title} className={classes}>{content}</Link> : <button key={mode.title} type="button" aria-label={mode.title} onClick={() => { hapticLight(); mode.onClick?.(); }} className={classes}>{content}</button>;
            })}
          </div>
        </motion.section>

        <motion.section {...entrance(0.09)} className={`relative overflow-hidden ${goldCard} border-white/15`}>
          <span aria-hidden className="pointer-events-none absolute inset-y-0 end-0 w-[45%] overflow-hidden"><VerseScene className="h-full w-full opacity-70 rtl:-translate-x-[40%]" /></span>
          <button
            type="button"
            onClick={() => setVerseOpen((open) => !open)}
            aria-expanded={verseOpen}
            className="relative flex min-h-[56px] w-full items-center gap-2.5 rounded-[18px] px-3 py-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-300"><BookOpen className="h-4 w-4" strokeWidth={1.8} aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2"><span className="font-display text-[13px] font-bold text-gold-400"><bdi>{t.home.todaysVerse}</bdi></span><span dir="ltr" className="flex-none rounded-full border border-gold-500/50 bg-navy-950/60 px-2 py-px text-[10px] font-bold text-gold-300">{verse.reference}</span></span>
              <span lang={verseIsFallback ? "en" : undefined} dir={verseIsFallback ? "ltr" : undefined} className={`mt-0.5 font-display text-[12px] italic leading-4 text-[#e9e4d8] [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] ${verseOpen ? "block" : "line-clamp-1"}`}>“{verseText}”</span>
            </span>
            <ChevronDown className={`h-4 w-4 flex-none text-[#c3c9d5] transition-transform ${verseOpen ? "rotate-180" : ""}`} aria-hidden />
          </button>
        </motion.section>

        <motion.section {...entrance(0.11)} className={`${goldCard} border-white/15`}>
          <h2>
            <button
              type="button"
              onClick={() => setActivityOpen((open) => !open)}
              aria-expanded={activityOpen}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[18px] px-3.5 text-start font-display text-[13px] font-bold text-[#f3efe2] outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
            >
              <BarChart3 className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} aria-hidden />
              <span className="min-w-0 flex-1 truncate"><bdi>{t.profile.recentActivityHeading}</bdi></span>
              <span className="flex items-center gap-1.5 font-body text-xs font-semibold text-[#aab1c0]">
                {activity.length > 0 && activity.length}
                <ChevronDown className={`h-4 w-4 transition-transform ${activityOpen ? "rotate-180" : ""}`} aria-hidden />
              </span>
            </button>
          </h2>
          {activityOpen && <div className="border-t border-white/10 p-4">{activityContent}</div>}
        </motion.section>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-3 pb-5 pt-3">
      <motion.section {...entrance()} className={`relative min-h-[176px] overflow-hidden p-5 ${cardSurface}`}>
        <div aria-hidden className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative z-10 max-w-[58%] pt-1">
          <p className="font-display text-[25px] font-bold leading-[1.08] text-[#fbf6e8]">
            {welcome}
          </p>
          <p className="mt-3 text-[13px] leading-5 text-[#aeb5c3]">
            {t.home.welcomeSubtitle}
          </p>
        </div>
        <div aria-hidden className="absolute inset-y-0 right-0 w-[48%] overflow-hidden">
          <Image src={heroArtwork} alt="" fill priority sizes="190px" className="object-cover" style={{ objectPosition: "right center" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c1830] via-[#0c1830]/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1429]/55 via-transparent to-transparent" />
        </div>
      </motion.section>

      <motion.section {...entrance(0.03)} aria-label={t.home.playerProgressLabel} className="grid grid-cols-3 gap-2">
        <div className={`${cardSurface} flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{t.common.level}</span>
          <span className="mt-auto font-display text-3xl font-bold text-gold-400">{level}</span>
          <span className="mt-1 text-[11px] text-[#aab1c0]">{t.home.currentLevel}</span>
        </div>
        <div className={`${cardSurface} col-span-1 flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{t.home.xpProgress}</span>
          <span className="mt-auto font-display text-lg font-bold text-[#f7f0dc]">{xpIntoLevel} <span className="text-xs text-[#8f97a7]">/ {xpForNextLevel}</span></span>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-600" style={{ width: `${progressPct}%` }} /></div>
          <span className="mt-1.5 text-[10px] text-[#8f97a7]">{progressPct}% · {totalXp.toLocaleString()} XP</span>
        </div>
        <div className={`${cardSurface} flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{t.home.streak}</span>
          <Flame className={`mt-auto h-6 w-6 ${streak > 0 ? "text-streak-400" : "text-[#667084]"}`} strokeWidth={1.8} aria-hidden />
          <span className="mt-1 font-display text-lg font-bold text-[#f7f0dc]">{renderStreakCount(t.home.streakDaysLower, "text-xs font-normal text-[#aab1c0]")}</span>
        </div>
      </motion.section>

      <motion.div {...entrance(0.05)}>
        <Link href="/learn" onClick={hapticLight} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 px-5 text-sm font-bold text-navy-950 shadow-[0_10px_24px_rgba(201,154,46,0.25),inset_0_1px_0_rgba(255,255,255,0.55)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950">
          {t.home.continueJourney}<ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </motion.div>

      <motion.section {...entrance(0.07)} className={`${cardSurface} flex items-center gap-3 p-4`}>
        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl border border-gold-500/25 bg-gold-500/10 text-gold-300"><BookOpen className="h-5 w-5" strokeWidth={1.8} aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">{t.home.todaysVerse}</span><span className="flex-none text-[10px] font-bold text-gold-300">{verse.reference}</span></div>
          <p className="mt-1 line-clamp-2 font-display text-[13px] italic leading-5 text-[#e9e4d8]">“{verseText}”</p>
        </div>
        <ChevronRight className="h-4 w-4 flex-none text-[#747d8e]" aria-hidden />
      </motion.section>

      <motion.section {...entrance(0.09)}>
        {modeGroups.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex === 0 ? "" : "mt-8"}>
            <h2 className="mb-4 px-1 font-display text-sm font-bold uppercase tracking-[0.16em] text-gold-400">{group.label}</h2>
            <div className="space-y-4">
              {group.items.map(({ icon: Icon, ...mode }) => {
                const content = <><span className={`pointer-events-none flex h-16 w-16 flex-none items-center justify-center rounded-[22px] border ${mode.accent}`}><Icon className="h-8 w-8" strokeWidth={1.7} aria-hidden /></span><span className="pointer-events-none min-w-0 flex-1"><span className="block truncate font-display text-2xl font-bold leading-tight text-[#f7f0dc]">{mode.title}</span><span className="mt-1.5 block truncate text-base leading-6 text-[#9ca4b4]">{mode.subtitle}</span></span><ChevronRight className="pointer-events-none h-6 w-6 flex-none text-[#747d8e]" strokeWidth={1.8} aria-hidden /></>;
                const classes = `${cardSurface} flex min-h-[124px] w-full items-center gap-4 px-5 py-4 text-left outline-none transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-gold-500/25 hover:bg-white/[0.06] active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-gold-300`;
                return mode.href ? <Link key={mode.title} href={mode.href} onClick={hapticLight} aria-label={mode.title} className={classes}>{content}</Link> : <button key={mode.title} type="button" aria-label={mode.title} onClick={() => { hapticLight(); mode.onClick?.(); }} className={classes}>{content}</button>;
              })}
            </div>
          </div>
        ))}
      </motion.section>

      <motion.section {...entrance(0.11)}>
        <h2 className="mb-2.5 px-1 font-display text-sm font-bold uppercase tracking-[0.16em] text-gold-400">{t.profile.recentActivityHeading}</h2>
        <div className={`${cardSurface} p-4`}>
          {activityContent}
        </div>
      </motion.section>
    </div>
  );
}

// Mission 37 — native app only: compact replacement for the website footer's
// links (app/page.tsx hides the full footer on the native Home screen).
// Same destinations as components/Footer.tsx; labels localized (Mission 37C).
export function MobileHomeFooterLinks() {
  const { t } = useLanguage();
  return (
    <nav aria-label="Footer" className="flex flex-wrap items-center justify-center px-3 text-xs text-[#c3c9d5]">
      {[
        ["/about", t.home.footer.about],
        ["/privacy", t.home.footer.privacy],
        ["/terms", t.home.footer.terms],
        ["/support", t.home.footer.support],
      ].map(([href, label], index) => (
        <span key={href} className="flex items-center">
          {index > 0 && <span aria-hidden className="px-0.5 text-gold-500/60">•</span>}
          <Link
            href={href}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded px-2.5 underline decoration-gold-500/40 underline-offset-[3px] outline-none transition-colors hover:text-gold-400 focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            <bdi>{label}</bdi>
          </Link>
        </span>
      ))}
    </nav>
  );
}
