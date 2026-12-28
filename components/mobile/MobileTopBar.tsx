"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Crown, MoreVertical, Settings } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";
import { loadProgress, levelForXp } from "@/lib/progress";
import LanguageSelector from "@/components/LanguageSelector";
import SoundToggle from "@/components/SoundToggle";
import { isEscapeKey, isOutsideTarget } from "@/lib/mobile/dismissibleMenu";
import { Laurel } from "@/components/learn/CategoryArt";

// Mission 15 — simplified mobile top header: logo, level pill, a compact
// "more" sheet holding language + sound (kept off the always-visible row so
// the bar stays uncluttered at phone widths), settings, and profile access.
// Desktop keeps components/Header.tsx's full nav untouched.
export default function MobileTopBar({
  title,
  onHome,
  compact = false,
}: {
  title?: string;
  onHome?: () => void;
  /** Mission 37B — native Home only (via Header's compactMobile): a shorter bar. The website never passes it. */
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const { user, isGuest } = useAuth();
  const displayName = user?.displayName ?? t.common.guest;
  const [level, setLevel] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setLevel(levelForXp(loadProgress().totalXp).level);
  }, []);

  // Mission 37I — compact bar: the brand wordmark shows only while it fits beside the
  // level pill and buttons (long "Level" words, larger text, narrow phones hide it).
  const barRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLSpanElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const wordmarkWidth = useRef(0);
  const [showWordmark, setShowWordmark] = useState(true);
  useLayoutEffect(() => {
    if (!compact || title) return;
    const bar = barRef.current, actions = actionsRef.current, emblem = emblemRef.current;
    if (!bar || !actions || !emblem) return;
    const fit = () => {
      if (wordmarkRef.current?.offsetWidth) wordmarkWidth.current = wordmarkRef.current.offsetWidth;
      const style = getComputedStyle(bar);
      const free = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - actions.offsetWidth - emblem.offsetWidth - 16;
      setShowWordmark(free >= wordmarkWidth.current);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(bar);
    observer.observe(actions);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [compact, title, level, t.common.level]);

  const closeMenu = (returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (isOutsideTarget(menuRef.current, event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEscapeKey(event.key)) closeMenu(true);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Mission 27 — standardized on public/branding/ (single source of
  // truth). A custom `title` (e.g. a specific game screen's name) gets
  // the symbol mark next to it; with no override, the compact horizontal
  // lockup is shown (no tagline — this bar is too tight for one).
  // Mission 37I — native Home (compact): gold menorah between laurels with a two-line brand wordmark
  // (the brand name is never translated, as in the SVG lockup); when space is short only the emblem shows.
  const premiumLogo = (
    <span className="flex items-center gap-1.5">
      <span ref={emblemRef} className="flex flex-none items-center">
        <Laurel className="h-8 w-auto -me-1.5" />
        <Image src="/branding/logo-symbol.svg" alt="" width={28} height={28} priority className="h-7 w-7 drop-shadow-[0_0_6px_rgba(232,193,95,0.55)]" />
        <Laurel className="h-8 w-auto -ms-1.5 -scale-x-100" />
      </span>
      <span ref={wordmarkRef} dir="ltr" className={`${showWordmark ? "flex" : "hidden"} flex-col whitespace-nowrap font-display text-[12px] font-bold uppercase leading-[1.05] tracking-[0.06em] text-[#f7ecd0]`}>
        <span>Menorah</span>
        <span className="text-gold-300">Bible Quiz</span>
      </span>
    </span>
  );
  const ring = compact
    ? "border-[1.5px] border-gold-400/80 bg-gradient-to-b from-[#1b2550] to-[#0a1130] shadow-[0_0_10px_rgba(232,193,95,0.2),inset_0_1px_0_rgba(255,236,170,0.12)]"
    : "border border-gold-500/30";

  const logo = compact && !title ? premiumLogo : title ? (
    <span className="flex items-center gap-2">
      <Image src="/branding/logo-symbol.svg" alt="" width={24} height={24} className="h-6 w-6 flex-shrink-0" />
      <span className="truncate font-display text-base font-semibold text-[#f7f0dc]">{title}</span>
    </span>
  ) : (
    <Image src="/branding/logo-horizontal-compact.svg" alt="Menorah Bible Quiz" width={157} height={28} priority className="h-7 w-auto" />
  );

  return (
    <div ref={barRef} className={`relative z-20 flex items-center justify-between gap-2 border-b border-gold-500/20 bg-navy-950/90 px-3 backdrop-blur-md md:hidden ${compact ? "min-h-[52px] pb-1 pt-[max(env(safe-area-inset-top),0.25rem)]" : "min-h-[60px] pb-2 pt-[max(env(safe-area-inset-top),0.5rem)]"}`}>
      {onHome ? (
        <button
          onClick={onHome}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
        >
          {logo}
          {compact && !title && <span className="sr-only">Menorah Bible Quiz</span>}
        </button>
      ) : (
        <Link
          href="/"
          className="flex min-h-[44px] items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
        >
          {logo}
        </Link>
      )}

      <div ref={actionsRef} className="flex flex-shrink-0 items-center gap-1">
        {/* Mission 37D — dir="auto": an English-fallback "Level 1" keeps its order inside RTL. */}
        {compact ? (
          <div dir="auto" className="flex items-center gap-1 rounded-full border-[1.5px] border-gold-400/85 bg-gradient-to-b from-[#2a2410] to-[#0d1128] px-2 py-1 font-display text-[12px] font-bold text-gold-300 shadow-[0_0_10px_rgba(232,193,95,0.25),inset_0_1px_0_rgba(255,236,170,0.15)]">
            <Crown className="h-3.5 w-3.5 flex-none fill-gold-400/60 text-gold-300" strokeWidth={2} aria-hidden />
            <span className="hidden min-[370px]:inline">{t.common.level}</span>
            <span>{level}</span>
          </div>
        ) : (
        <div dir="auto" className="flex items-center gap-1 rounded-full border border-gold-500/30 bg-gold-500/[0.06] px-2 py-1 text-[11px] font-semibold text-gold-400">
          <span className="hidden min-[370px]:inline">{t.common.level}</span>
          <span className="text-gold-300">{level}</span>
        </div>
        )}

        <div className="relative" ref={menuRef}>
          <button
            ref={triggerRef}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t.settings.title}
            aria-expanded={menuOpen}
            className={`touch-target flex items-center justify-center rounded-full ${ring} text-gold-400 outline-none transition-colors hover:border-gold-500/60 focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950`}
          >
            <MoreVertical className="h-4 w-4" aria-hidden />
          </button>
          {menuOpen && (
            // Mission 37C — anchored to the inline end (opens on-screen in RTL),
            // capped to the viewport, and the language row stacks so the
            // <select> (as wide as its longest option) stays inside the panel.
            <div className="absolute end-0 top-11 z-30 flex w-52 max-w-[calc(100vw-1.5rem)] flex-col gap-3 rounded-card-sm border border-gold-500/25 bg-navy-900/95 p-4 shadow-premium-lg backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 text-xs font-semibold text-[#c6cbd6]">{t.settings.soundLabel}</span>
                <SoundToggle />
              </div>
              <div className="flex min-w-0 flex-col gap-1.5 [&_select]:w-full [&_select]:min-w-0">
                <span className="text-xs font-semibold text-[#c6cbd6]">{t.settings.languageLabel}</span>
                <LanguageSelector onSelected={() => closeMenu(true)} />
              </div>
            </div>
          )}
        </div>

        <Link
          href="/settings"
          aria-label={t.settings.navLabel}
          title={t.settings.navLabel}
          className={`touch-target flex items-center justify-center rounded-full ${ring} text-gold-400 outline-none transition-colors hover:border-gold-500/60 focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950`}
        >
          <Settings className="h-4 w-4" aria-hidden />
        </Link>

        <Link
          href="/profile"
          aria-label={t.profile.title}
          title={isGuest ? t.common.guest : displayName}
          className={`touch-target flex items-center justify-center rounded-full ${compact ? ring + " text-[17px]" : "bg-gold-500/15 text-sm"} font-display font-bold text-gold-400 outline-none transition-colors hover:bg-gold-500/25 focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950`}
        >
          {displayName.charAt(0)}
        </Link>
      </div>
    </div>
  );
}
