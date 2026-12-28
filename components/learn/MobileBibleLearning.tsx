"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, Copy, Share2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getDailyVerse, getMemoryVerse, getVerseText } from "@/lib/bible/verses";
import { memoryVerseTokens } from "@/lib/bible/memoryVerse";
import { Laurel } from "./CategoryArt";
import dailyVerseArt from "@/public/images/learn/daily-verse.webp";
import memoryVerseArt from "@/public/images/learn/memory-verse.webp";

// Mission 37G — phone layout of the Learn screen's Bible Learning section
// (native app and mobile web). Desktop and the desktop website Home keep
// BibleLearningSection unchanged. Same verses, same daily/memory selection and
// the same memory-verse masking; verse text and references are shown exactly
// as stored in lib/bible/verses.ts (never translated here). Artwork is decorative.

/** Copies text, falling back to a hidden textarea where the async Clipboard API is unavailable. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const iconButton =
  "flex h-11 w-11 flex-none items-center justify-center rounded-full border border-gold-500/60 bg-[#070b1c]/70 text-gold-300 outline-none transition-colors active:bg-gold-500/15 focus-visible:ring-2 focus-visible:ring-gold-300";

export default function MobileBibleLearning({ verseDateIso, className }: { verseDateIso?: string; className?: string }) {
  const { t, lang } = useLanguage();
  const dailyVerse = useMemo(() => getDailyVerse(verseDateIso ? new Date(verseDateIso) : undefined), [verseDateIso]);
  const memoryVerse = useMemo(() => getMemoryVerse(verseDateIso ? new Date(verseDateIso) : undefined), [verseDateIso]);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const dailyText = getVerseText(dailyVerse, lang);
  const memoryText = getVerseText(memoryVerse, lang);
  const shareText = `“${dailyText}”\n— ${dailyVerse.reference}`;

  async function handleCopy() {
    if (!(await copyText(shareText))) return;
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 2000);
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return; // the player closed the share sheet
      }
    }
    await handleCopy();
  }

  return (
    <section aria-labelledby="bible-learning-heading" className={`relative px-3 pb-6 pt-7 ${className ?? ""}`}>
      {/* Header: gold medallion with an open Bible between laurels, gold title, diamond divider */}
      <div aria-hidden className="flex items-end justify-center gap-1">
        <Laurel className="h-11 w-auto" />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-gold-400/90 bg-[radial-gradient(circle_at_50%_40%,#5a4317_0%,#1a1630_70%)] shadow-[0_0_18px_rgba(232,193,95,0.45)]">
          <BookOpen className="h-6 w-6 text-gold-300 drop-shadow-[0_0_6px_rgba(255,214,120,0.8)]" strokeWidth={1.8} />
        </span>
        <Laurel className="h-11 w-auto -scale-x-100" />
      </div>
      <h2
        id="bible-learning-heading"
        className="mt-2 bg-gradient-to-b from-[#fff8e4] via-[#f6e3a8] to-[#dcb056] bg-clip-text text-center font-display text-[24px] font-bold leading-tight text-transparent [filter:drop-shadow(0_2px_10px_rgba(232,193,95,0.35))]"
      >
        <bdi>{t.bible.heading}</bdi>
      </h2>
      <div aria-hidden className="mx-auto mt-1.5 flex w-44 items-center gap-1.5">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-400/90" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold-300 shadow-[0_0_6px_rgba(232,193,95,0.8)]" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-400/90" />
      </div>
      <p className="mt-2 text-center text-[12px] leading-4 text-[#d6dae3]">
        <bdi>{t.bible.subheading}</bdi>
      </p>

      {/* Daily Bible Verse */}
      <article className="relative mt-4 overflow-hidden rounded-2xl border-[1.5px] border-gold-400/90 bg-[#0b1226] shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_12px_rgba(232,193,95,0.22)]">
        <Image src={dailyVerseArt} alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover object-[72%_0%]" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#070b1c]/15 via-[#070b1c]/55 via-30% to-[#070b1c]/85" />
        <div className="relative p-4">
          <h3 className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-[#070b1c]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-gold-300">
            <BookOpen className="h-3.5 w-3.5 flex-none" strokeWidth={2} aria-hidden />
            <bdi>{t.bible.dailyVerse.title}</bdi>
          </h3>
          <p dir="auto" className="mt-3 font-display text-[17px] italic leading-[1.55] text-[#fbf6e8] [text-shadow:0_1px_8px_rgba(0,0,0,0.85)]">
            “{dailyText}”
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p dir="auto" className="min-w-0 text-[14px] font-bold text-gold-300 [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">
              {dailyVerse.reference}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={handleCopy} aria-label={t.bible.dailyVerse.copy} className={iconButton}>
                {copied ? <Check className="h-5 w-5" strokeWidth={2.4} aria-hidden /> : <Copy className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />}
              </button>
              <button type="button" onClick={handleShare} aria-label={t.bible.dailyVerse.share} className={iconButton}>
                <Share2 className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
              </button>
            </div>
          </div>
          <span aria-live="polite" className="sr-only">
            {copied ? t.bible.dailyVerse.copied : ""}
          </span>
        </div>
      </article>

      {/* Memory Verse Challenge */}
      <article className="relative mt-3 overflow-hidden rounded-2xl border-[1.5px] border-gold-400/90 bg-[#0b1226] shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_12px_rgba(232,193,95,0.22)]">
        <div className="relative aspect-[16/6]">
          <Image src={memoryVerseArt} alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0b1226]" />
        </div>
        <div className="relative -mt-6 px-4 pb-4">
          <h3 className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/60 bg-[#070b1c]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-gold-300">
            <bdi>{t.bible.memoryVerse.title}</bdi>
          </h3>
          <p className="mt-2 text-[12px] leading-4 text-[#b9bfcc]">
            <bdi>{t.bible.memoryVerse.subtitle}</bdi>
          </p>
          <AnimatePresence mode="wait">
            <motion.p
              key={revealed ? "revealed" : "hidden"}
              dir="auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-3 font-display text-[17px] leading-[1.9] text-[#fbf6e8]"
            >
              “
              {revealed
                ? memoryText
                : memoryVerseTokens(memoryText).map((token, i) => (
                    <span key={i}>
                      {i > 0 && " "}
                      {token.blank ? (
                        <span
                          aria-hidden
                          className="inline-block h-[1.05em] translate-y-[0.18em] rounded-[3px] border-b-2 border-gold-400 bg-gold-400/10"
                          style={{ width: `${token.length * 0.55 + 0.6}em` }}
                        />
                      ) : (
                        token.word
                      )}
                    </span>
                  ))}
              ”
            </motion.p>
          </AnimatePresence>
          <p dir="auto" className="mt-2 text-[14px] font-bold text-gold-300">
            {memoryVerse.reference}
          </p>
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            className="mt-4 flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#ffe7a3]/70 bg-gradient-to-b from-[#f7dc8a] via-[#e2b24c] to-[#b9832a] px-5 py-2 text-[15px] font-bold text-[#1d1405] shadow-[0_0_16px_rgba(232,193,95,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] outline-none transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-gold-200 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
          >
            <bdi>{revealed ? t.bible.memoryVerse.hideAgain : t.bible.memoryVerse.reveal}</bdi>
          </button>
        </div>
      </article>
    </section>
  );
}
