"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BarChart3, BookOpen, CalendarDays, ChevronDown, ChevronRight, Church, Flame, Play, Swords, Users } from "lucide-react";
import heroArtwork from "@/public/images/menorah-hero-premium.webp";
import { ChurchScene, FriendsScene, LevelMedallion, LiveScene, SoloScene, VerseScene } from "@/components/mobile/ModeIllustrations";
import { getDailyVerse, getVerseText } from "@/lib/bible/verses";
import type { ProfileStats } from "@/lib/profileStats";
import { hapticLight } from "@/lib/mobile/haptics";
import { useLanguage } from "@/lib/i18n/LanguageContext";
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
  const isAmharic = lang === "am";
  const name = isGuest ? t.common.guest : displayName;
  const verse = getDailyVerse();
  const verseText = getVerseText(verse, lang);
  const activity = stats?.recentActivity.slice(0, 3) ?? [];
  const entrance = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0.15 : 0.28, delay },
  });

  const modes = [
    {
      key: "solo",
      title: isAmharic ? "ብቸኛ ጥያቄ" : "Solo Quiz",
      subtitle: isAmharic ? "በ10 ደረጃዎች ይማሩ" : "Learn through 10 levels",
      status: isAmharic ? "10 ደረጃዎች" : "10 Levels",
      icon: Play,
      accent: "border-blue-400/25 bg-blue-500/10 text-blue-300",
      href: "/learn",
    },
    {
      key: "friends",
      title: isAmharic ? "የጓደኞች ውድድር" : "Friends Battle",
      subtitle: isAmharic ? "በአንድ መሣሪያ ይጫወቱ" : "Pass and play together",
      status: isAmharic ? "1 መሣሪያ" : "1 Device",
      icon: Users,
      accent: "border-teal-400/25 bg-teal-500/10 text-teal-300",
      href: "/friends-battle",
    },
    {
      key: "live",
      title: isAmharic ? "የቀጥታ ውድድር" : "Live Battle",
      subtitle: isAmharic ? "ክፍል ይፍጠሩ ወይም ይቀላቀሉ" : "Create or join a room",
      status: isAmharic ? "መስመር ላይ" : "Online",
      icon: Swords,
      accent: "border-purple-400/25 bg-purple-500/10 text-purple-300",
      onClick: onLiveBattle,
    },
    {
      key: "church",
      title: isAmharic ? "የቤተ ክርስቲያን ሁነታ" : "Church Mode",
      subtitle: isAmharic ? "የቡድን ውድድር ያስተናግዱ" : "Host a church competition",
      status: isAmharic ? "ቡድን" : "Group",
      icon: Church,
      accent: "border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-300",
      onClick: onChurchMode,
    },
    {
      key: "daily",
      title: isAmharic ? "የዕለቱ ፈተና" : "Daily Challenge",
      subtitle: isAmharic ? "የዕለቱን ፈተና ይጫወቱ" : "Today's Bible challenge",
      status: isAmharic ? "ዕለታዊ" : "Daily",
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
    { label: isAmharic ? "አሁን ይጫወቱ" : "Play Now", items: visibleModes.slice(0, 3) },
    { label: isAmharic ? "ልዩ ሁነታዎች" : "Special Modes", items: visibleModes.slice(3) },
  ].filter((group) => group.items.length > 0);

  const activityContent = activity.length === 0 ? (
    <div className="flex flex-col items-center px-3 py-6 text-center"><BookOpen className="h-6 w-6 text-[#687184]" strokeWidth={1.6} aria-hidden /><p className="mt-3 text-sm leading-6 text-[#8f97a7]">{isAmharic ? "ሲማሩ እና ሲጫወቱ እንቅስቃሴዎ እዚህ ይታያል።" : "Your activity will appear here as you learn and play."}</p></div>
  ) : (
    <ol className="divide-y divide-white/10">
      {activity.map((entry) => {
        const category = t.categories[entry.categoryId];
        return <li key={entry.date} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="h-2 w-2 flex-none rounded-full bg-gold-500" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#f3efe2]">{category.title}</p><p className="mt-0.5 text-xs text-[#8f97a7]">{entry.correct}/{entry.total} {t.result.correct.toLowerCase()} · +{entry.xpEarned} XP</p></div><time className="text-[10px] text-[#737c8d]">{new Date(entry.date).toLocaleDateString(lang === "am" ? "am-ET" : undefined, { month: "short", day: "numeric" })}</time></li>;
      })}
    </ol>
  );

  if (compact) {
    // Mission 37B — premium native Home: sized so header + dashboard + footer
    // links fit above the bottom nav on a 6.1" iPhone without scrolling.
    const goldCard = "rounded-[18px] border border-gold-500/35 bg-gradient-to-br from-[#13214a]/90 to-[#0a1430]/95 shadow-[0_10px_28px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]";
    return (
      <div className="space-y-2 px-3 pb-1 pt-2">
        <motion.section {...entrance()} className={`relative min-h-[88px] overflow-hidden px-4 py-3 ${goldCard}`}>
          <div aria-hidden className="absolute inset-y-0 right-0 w-[52%] overflow-hidden">
            <Image src={heroArtwork} alt="" fill priority sizes="210px" className="object-cover" style={{ objectPosition: "right center" }} />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111d42] via-[#111d42]/30 to-transparent" />
          </div>
          <div className="relative z-10 flex min-h-[64px] max-w-[62%] flex-col justify-center">
            <p className="font-display text-[20px] font-bold leading-[1.08] text-[#fbf6e8] [overflow-wrap:anywhere]">
              {isAmharic ? `እንኳን ደህና መጡ፣ ${name}!` : <>Welcome back,<br /><span className="text-gold-400">{name}!</span></>}
            </p>
            <p className="mt-1 line-clamp-1 text-[11px] leading-4 text-[#c3c9d5]">
              {isAmharic ? "በየቀኑ በእግዚአብሔር ቃል ማደግዎን ይቀጥሉ።" : "Keep growing in God’s Word every day."}
            </p>
          </div>
        </motion.section>

        <motion.section {...entrance(0.03)} aria-label={isAmharic ? "የተጫዋች እድገት" : "Player progress"} className={`flex min-h-[64px] items-center gap-2.5 px-2.5 py-1.5 ${goldCard}`}>
          <div className="relative flex h-[3.375rem] w-[3.375rem] flex-none items-center justify-center">
            <LevelMedallion className="absolute inset-0 h-full w-full drop-shadow-[0_2px_6px_rgba(201,154,46,0.35)]" />
            <span className="relative flex flex-col items-center pt-1.5 leading-none">
              <span className="text-[0.40625rem] font-bold uppercase tracking-[0.06em] text-gold-300">{t.common.level}</span>
              <span className="mt-0.5 font-display text-lg font-bold text-gold-400">{level}</span>
            </span>
          </div>
          <div className="min-w-0 flex-1 border-x border-gold-500/25 px-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[11px] font-bold text-[#f3efe2]">{isAmharic ? "የXP እድገት" : "XP Progress"}</span>
              <span className="flex-none text-[10px] font-semibold text-[#aab1c0]">{progressPct}%</span>
            </div>
            <span className="block font-display text-[13px] font-bold leading-5 text-[#f7f0dc]">{xpIntoLevel} <span className="text-[11px] font-normal text-[#8f97a7]">/ {xpForNextLevel} XP</span></span>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-600 shadow-[0_0_8px_rgba(232,193,95,0.5)]" style={{ width: `${progressPct}%` }} /></div>
          </div>
          <div className="flex flex-none items-center gap-1.5 pr-1">
            <Flame className={`h-7 w-7 ${streak > 0 ? "fill-orange-500/30 text-orange-400 drop-shadow-[0_0_6px_rgba(251,146,60,0.55)]" : "text-[#667084]"}`} strokeWidth={1.8} aria-hidden />
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] font-semibold text-[#aab1c0]">{isAmharic ? "ተከታታይ" : "Streak"}</span>
              <span className="font-display text-sm font-bold text-[#f7f0dc]">{streak} <span className="text-[11px]">{isAmharic ? "ቀን" : streak === 1 ? "Day" : "Days"}</span></span>
            </span>
          </div>
        </motion.section>

        <motion.div {...entrance(0.05)}>
          <Link href="/learn" onClick={hapticLight} className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-gold-200/60 bg-gradient-to-b from-[#ffe58a] via-gold-400 to-gold-600 px-5 font-display text-base font-bold text-navy-950 shadow-[0_8px_22px_rgba(201,154,46,0.35),inset_0_1px_0_rgba(255,255,255,0.65),inset_0_-2px_0_rgba(120,80,10,0.25)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950">
            <Play className="h-4 w-4 fill-navy-950" aria-hidden />
            {isAmharic ? "ጉዞውን ይቀጥሉ" : "Continue Journey"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </motion.div>

        <motion.section {...entrance(0.07)}>
          <h2 className="mb-1.5 flex items-center gap-3 px-1 font-display text-[13px] font-bold uppercase tracking-[0.22em] text-gold-400">
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-500/60" />
            {modeGroups[0]?.label}
            <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-500/60" />
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {visibleModes.map(({ icon: Icon, ...mode }, index) => {
              const spanFull = visibleModes.length % 2 === 1 && index === visibleModes.length - 1;
              const theme = modeTheme[mode.key] ?? modeTheme.solo;
              const Scene = theme.scene;
              const content = (
                <>
                  <Scene className="pointer-events-none absolute inset-y-0 right-0 h-full w-[68%] opacity-90" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b1430] via-[#0b1430]/70 to-transparent" />
                  <span className={`pointer-events-none relative flex h-9 w-9 flex-none items-center justify-center rounded-xl border ${theme.icon}`}><Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden /></span>
                  <span className="pointer-events-none relative mt-auto block min-w-0 font-display text-[15px] font-bold leading-tight text-[#fbf6e8] [overflow-wrap:anywhere] [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">{mode.title}</span>
                  <span className="pointer-events-none relative line-clamp-2 min-w-0 max-w-[85%] text-[11px] leading-[14px] text-[#c3c9d5] [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{mode.subtitle}</span>
                </>
              );
              const classes = `relative flex min-h-[100px] w-full min-w-0 flex-col items-start gap-0.5 overflow-hidden rounded-[18px] border bg-[#0b1430] p-2.5 text-left outline-none transition-transform active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-gold-300 ${theme.card} ${spanFull ? "col-span-2" : ""}`;
              return mode.href ? <Link key={mode.title} href={mode.href} onClick={hapticLight} aria-label={mode.title} className={classes}>{content}</Link> : <button key={mode.title} type="button" aria-label={mode.title} onClick={() => { hapticLight(); mode.onClick?.(); }} className={classes}>{content}</button>;
            })}
          </div>
        </motion.section>

        <motion.section {...entrance(0.09)} className={`relative overflow-hidden ${goldCard} border-white/15`}>
          <VerseScene className="pointer-events-none absolute inset-y-0 right-0 h-full w-[45%] opacity-70" />
          <button
            type="button"
            onClick={() => setVerseOpen((open) => !open)}
            aria-expanded={verseOpen}
            className="relative flex min-h-[56px] w-full items-center gap-2.5 rounded-[18px] px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-300"><BookOpen className="h-4 w-4" strokeWidth={1.8} aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2"><span className="font-display text-[13px] font-bold text-gold-400">{isAmharic ? "የዛሬ ጥቅስ" : "Today’s Verse"}</span><span className="flex-none rounded-full border border-gold-500/50 bg-navy-950/60 px-2 py-px text-[10px] font-bold text-gold-300">{verse.reference}</span></span>
              <span className={`mt-0.5 font-display text-[12px] italic leading-4 text-[#e9e4d8] [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] ${verseOpen ? "block" : "line-clamp-1"}`}>“{verseText}”</span>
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
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[18px] px-3.5 text-left font-display text-[13px] font-bold text-[#f3efe2] outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
            >
              <BarChart3 className="h-4 w-4 flex-none text-gold-400" strokeWidth={2.2} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{t.profile.recentActivityHeading}</span>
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
            {isAmharic ? `እንኳን ደህና መጡ፣ ${name}!` : <>Welcome back,<br /><span className="text-gold-400">{name}!</span></>}
          </p>
          <p className="mt-3 text-[13px] leading-5 text-[#aeb5c3]">
            {isAmharic ? "በየቀኑ በእግዚአብሔር ቃል ማደግዎን ይቀጥሉ።" : "Keep growing in God’s Word every day."}
          </p>
        </div>
        <div aria-hidden className="absolute inset-y-0 right-0 w-[48%] overflow-hidden">
          <Image src={heroArtwork} alt="" fill priority sizes="190px" className="object-cover" style={{ objectPosition: "right center" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c1830] via-[#0c1830]/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1429]/55 via-transparent to-transparent" />
        </div>
      </motion.section>

      <motion.section {...entrance(0.03)} aria-label={isAmharic ? "የተጫዋች እድገት" : "Player progress"} className="grid grid-cols-3 gap-2">
        <div className={`${cardSurface} flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{t.common.level}</span>
          <span className="mt-auto font-display text-3xl font-bold text-gold-400">{level}</span>
          <span className="mt-1 text-[11px] text-[#aab1c0]">{isAmharic ? "የአሁኑ ደረጃ" : "Current level"}</span>
        </div>
        <div className={`${cardSurface} col-span-1 flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{isAmharic ? "የXP እድገት" : "XP Progress"}</span>
          <span className="mt-auto font-display text-lg font-bold text-[#f7f0dc]">{xpIntoLevel} <span className="text-xs text-[#8f97a7]">/ {xpForNextLevel}</span></span>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-600" style={{ width: `${progressPct}%` }} /></div>
          <span className="mt-1.5 text-[10px] text-[#8f97a7]">{progressPct}% · {totalXp.toLocaleString()} XP</span>
        </div>
        <div className={`${cardSurface} flex min-h-[118px] flex-col p-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8f97a7]">{isAmharic ? "ተከታታይ" : "Streak"}</span>
          <Flame className={`mt-auto h-6 w-6 ${streak > 0 ? "text-streak-400" : "text-[#667084]"}`} strokeWidth={1.8} aria-hidden />
          <span className="mt-1 font-display text-lg font-bold text-[#f7f0dc]">{streak} <span className="text-xs font-normal text-[#aab1c0]">{isAmharic ? "ቀን" : streak === 1 ? "day" : "days"}</span></span>
        </div>
      </motion.section>

      <motion.div {...entrance(0.05)}>
        <Link href="/learn" onClick={hapticLight} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 px-5 text-sm font-bold text-navy-950 shadow-[0_10px_24px_rgba(201,154,46,0.25),inset_0_1px_0_rgba(255,255,255,0.55)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950">
          {isAmharic ? "ጉዞውን ይቀጥሉ" : "Continue Journey"}<ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </motion.div>

      <motion.section {...entrance(0.07)} className={`${cardSurface} flex items-center gap-3 p-4`}>
        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl border border-gold-500/25 bg-gold-500/10 text-gold-300"><BookOpen className="h-5 w-5" strokeWidth={1.8} aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">{isAmharic ? "የዛሬ ጥቅስ" : "Today’s Verse"}</span><span className="flex-none text-[10px] font-bold text-gold-300">{verse.reference}</span></div>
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
// Same destinations and labels as components/Footer.tsx.
export function MobileHomeFooterLinks() {
  return (
    <nav aria-label="Footer" className="flex flex-wrap items-center justify-center px-3 text-xs text-[#c3c9d5]">
      {[
        ["/about", "About"],
        ["/privacy", "Privacy"],
        ["/terms", "Terms"],
        ["/support", "Support"],
      ].map(([href, label], index) => (
        <span key={href} className="flex items-center">
          {index > 0 && <span aria-hidden className="px-0.5 text-gold-500/60">•</span>}
          <Link
            href={href}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded px-2.5 underline decoration-gold-500/40 underline-offset-[3px] outline-none transition-colors hover:text-gold-400 focus-visible:ring-2 focus-visible:ring-gold-300"
          >
            {label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
