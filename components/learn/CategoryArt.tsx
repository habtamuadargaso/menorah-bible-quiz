"use client";

import { useId } from "react";
import Image, { type StaticImageData } from "next/image";
import type { CategoryId } from "@/lib/categories";
import oldTestament from "@/public/images/learn/old-testament.webp";
import newTestament from "@/public/images/learn/new-testament.webp";
import lifeOfJesus from "@/public/images/learn/life-of-jesus.webp";
import apostles from "@/public/images/learn/apostles.webp";
import bibleCharacters from "@/public/images/learn/bible-characters.webp";
import youthChallenge from "@/public/images/learn/youth-challenge.webp";
import psalmsProverbs from "@/public/images/learn/psalms-proverbs.webp";
import faithPrayer from "@/public/images/learn/faith-prayer.webp";
import gospelChallenge from "@/public/images/learn/gospel-challenge.webp";
import hardQuestions from "@/public/images/learn/hard-questions.webp";
import bibleHeader from "@/public/images/learn/bible-header.webp";

// Mission 37F — Learn › Choose Your Category (phone layout): one text-free
// cinematic illustration per category (public/images/learn/*.webp) plus the
// illuminated-Bible header. All artwork is decorative (alt=""); every visible
// word comes from lib/i18n, never from the images. Images are not mirrored in
// RTL. They load lazily, so desktop (where this layout is hidden) never fetches them.

const ART: Record<CategoryId, StaticImageData> = {
  "old-testament": oldTestament,
  "new-testament": newTestament,
  "life-of-jesus": lifeOfJesus,
  apostles,
  "bible-characters": bibleCharacters,
  "youth-challenge": youthChallenge,
  "psalms-proverbs": psalmsProverbs,
  "faith-prayer": faithPrayer,
  "gospel-challenge": gospelChallenge,
  "hard-questions": hardQuestions,
};

export function CategoryScene({ id, className }: { id: CategoryId; className?: string }) {
  return (
    <span className={className}>
      <Image src={ART[id]} alt="" fill sizes="(max-width: 767px) 50vw, 1px" className="object-cover" />
    </span>
  );
}

/** Header: realistic open Bible in golden light, edges faded into the navy page, gold laurels. */
export function BibleHeader({ className }: { className?: string }) {
  const mask = "radial-gradient(ellipse 60% 68% at 50% 54%, #000 46%, transparent 100%)";
  return (
    <div aria-hidden className={`relative ${className ?? ""}`}>
      <div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <Image src={bibleHeader} alt="" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
      </div>
      {/* fade the bright rays into the page background at the top edge */}
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#080d22] to-transparent" />
      {/* …and darken the bottom so the overlapping title always reads cleanly */}
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#0a0e25] via-[#0a0e25]/70 to-transparent" />
      <Laurel className="absolute bottom-[20%] start-[13%] h-[62%] w-auto" />
      <Laurel className="absolute bottom-[20%] end-[13%] h-[62%] w-auto -scale-x-100" />
    </div>
  );
}

/** One gold laurel branch (left-hand; mirror with -scale-x-100 for the right). */
export function Laurel({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const leaf = (x: number, y: number, r: number) => (
    <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3.4" ry="8" transform={`rotate(${r} ${x} ${y})`} />
  );
  return (
    <svg viewBox="0 0 30 80" aria-hidden focusable={false} className={`${className ?? ""} drop-shadow-[0_0_6px_rgba(255,200,90,0.55)]`}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.45" stopColor="#d99a2b" />
          <stop offset="1" stopColor="#7a4a0e" />
        </linearGradient>
      </defs>
      <path d="M18 78 Q4 50 14 6" fill="none" stroke={`url(#${id}g)`} strokeWidth="1.8" strokeLinecap="round" />
      <g fill={`url(#${id}g)`}>
        {[leaf(12, 68, -40), leaf(7, 55, -25), leaf(5, 41, -8), leaf(7, 27, 12), leaf(12, 14, 30), leaf(21, 62, 35), leaf(17, 47, 25), leaf(16, 33, 18), leaf(18, 20, 28)]}
      </g>
    </svg>
  );
}
