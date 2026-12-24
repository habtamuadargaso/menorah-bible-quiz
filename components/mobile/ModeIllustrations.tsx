"use client";

import { useId } from "react";

// Mission 37B — native app only: decorative scenes for the compact Home
// game-mode cards (components/mobile/MobileHomeDashboard.tsx). Pure inline
// SVG so no new image assets or dependencies; every <svg> is aria-hidden.
// useId keeps gradient ids unique when several scenes render on one page.

type SceneProps = { className?: string };

const svgProps = {
  viewBox: "0 0 120 80",
  preserveAspectRatio: "xMaxYMax slice",
  "aria-hidden": true,
  focusable: false,
} as const;

/** Solo Quiz — sunrise over mountain ridges. */
export function SoloScene({ className }: SceneProps) {
  const id = useId();
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id={`${id}sun`} cx="78" cy="34" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.18" stopColor="#f5c451" />
          <stop offset="0.5" stopColor="#c97a2a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#1d3a7a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b6fb4" />
          <stop offset="1" stopColor="#1b2a5c" />
        </linearGradient>
        <linearGradient id={`${id}near`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25366f" />
          <stop offset="1" stopColor="#0b1530" />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}sun)`} />
      <circle cx="78" cy="34" r="6" fill="#fff6d6" />
      <path d="M30 80 L62 40 L72 50 L88 30 L120 62 L120 80 Z" fill={`url(#${id}far)`} />
      <path d="M88 30 L82 42 L88 40 L94 46 Z" fill="#e8eefc" opacity="0.7" />
      <path d="M20 80 L54 56 L70 64 L96 48 L120 66 L120 80 Z" fill={`url(#${id}near)`} />
    </svg>
  );
}

/** Friends Battle — friends celebrating on a hilltop. */
export function FriendsScene({ className }: SceneProps) {
  const id = useId();
  const person = (x: number, y: number, s = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-17" r="3.2" />
      <path d="M-3 -13 L3 -13 L3.5 -2 L2 10 L0.6 10 L0 0 L-0.6 10 L-2 10 L-3.5 -2 Z" />
      <path d="M-3 -12 L-8 -24 L-6.4 -24.8 L-1.6 -14 Z" />
      <path d="M3 -12 L8 -24 L6.4 -24.8 L1.6 -14 Z" />
    </g>
  );
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id={`${id}glow`} cx="86" cy="44" r="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.3" stopColor="#e9a840" stopOpacity="0.75" />
          <stop offset="0.7" stopColor="#1f8f86" stopOpacity="0.3" />
          <stop offset="1" stopColor="#0d3b3f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}glow)`} />
      <path d="M40 80 Q78 52 120 60 L120 80 Z" fill="#081a22" />
      <g fill="#081a22">
        {person(68, 60, 0.9)}
        {person(82, 55, 1)}
        {person(96, 54, 1)}
        {person(109, 57, 0.9)}
      </g>
    </svg>
  );
}

/** Live Battle — glowing gold trophy. */
export function LiveScene({ className }: SceneProps) {
  const id = useId();
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id={`${id}glow`} cx="88" cy="38" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd56b" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#b9672d" stopOpacity="0.4" />
          <stop offset="1" stopColor="#3b1e6b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a12" />
          <stop offset="0.35" stopColor="#f7d774" />
          <stop offset="0.6" stopColor="#e2a93a" />
          <stop offset="1" stopColor="#7a4a0c" />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}glow)`} />
      <g fill={`url(#${id}gold)`}>
        <path d="M74 16 H102 V22 C102 36 96 46 88 47 C80 46 74 36 74 22 Z" />
        <path d="M74 20 H66 C66 31 71 36 77 37 L76 33 C72 32 70 28 70 24 H74 Z" />
        <path d="M102 20 H110 C110 31 105 36 99 37 L100 33 C104 32 106 28 106 24 H102 Z" />
        <rect x="85.5" y="47" width="5" height="9" />
        <path d="M79 56 H97 L99 62 H77 Z" />
        <rect x="74" y="62" width="28" height="7" rx="1.5" />
      </g>
      <path d="M79 19 C79 30 81 38 85 43" stroke="#fff6d6" strokeWidth="1.6" fill="none" opacity="0.7" strokeLinecap="round" />
    </svg>
  );
}

/** Church Mode — chapel with warm lit windows at dusk. */
export function ChurchScene({ className }: SceneProps) {
  const id = useId();
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id={`${id}sky`} cx="90" cy="56" r="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f0a24a" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="#9a3f73" stopOpacity="0.35" />
          <stop offset="1" stopColor="#3a1450" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="1" stopColor="#f2a93b" />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}sky)`} />
      <path d="M50 80 Q85 66 120 70 L120 80 Z" fill="#1a0c24" />
      <g fill="#2a1630" stroke="#4b2a45" strokeWidth="0.6">
        <path d="M84 8 h2 v4 h3 v2 h-3 v6 h-2 v-6 h-3 v-2 h3 Z" fill="#e8c15f" stroke="none" />
        <path d="M78 34 L85 20 L92 34 V46 H78 Z" />
        <path d="M70 46 L85 34 L112 34 L117 46 V72 H70 Z" />
      </g>
      <g fill={`url(#${id}light)`}>
        <path d="M82.5 33 a2.5 2.5 0 0 1 5 0 V39 H82.5 Z" />
        <path d="M81 72 V61 a4 4 0 0 1 8 0 V72 Z" />
        <path d="M95 56 a2.5 2.5 0 0 1 5 0 V64 H95 Z" />
        <path d="M105 56 a2.5 2.5 0 0 1 5 0 V64 H105 Z" />
        <path d="M73.5 56 a2.5 2.5 0 0 1 5 0 V64 H73.5 Z" />
      </g>
    </svg>
  );
}

/** Today's Verse — open book with a soft glow. */
export function VerseScene({ className }: SceneProps) {
  const id = useId();
  return (
    <svg {...svgProps} className={className}>
      <defs>
        <radialGradient id={`${id}glow`} cx="84" cy="54" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe6a3" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#c98a2e" stopOpacity="0.3" />
          <stop offset="1" stopColor="#0c1830" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}page`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="1" stopColor="#d9b46a" />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}glow)`} />
      <path d="M52 70 L84 64 L116 70 L116 74 L84 69 L52 74 Z" fill="#6b3f17" />
      <path d="M56 68 Q70 56 84 62 L84 67 Q70 62 56 71 Z" fill={`url(#${id}page)`} />
      <path d="M112 68 Q98 56 84 62 L84 67 Q98 62 112 71 Z" fill={`url(#${id}page)`} />
      <g stroke="#b08a4a" strokeWidth="0.5" opacity="0.6">
        <path d="M62 65 Q72 59 81 63" fill="none" />
        <path d="M106 65 Q96 59 87 63" fill="none" />
      </g>
    </svg>
  );
}

/** Gold shield-and-laurel medallion behind the Home level number. */
export function LevelMedallion({ className }: SceneProps) {
  const id = useId();
  const leaf = (x: number, y: number, r: number) => (
    <ellipse cx={x} cy={y} rx="2.4" ry="5" transform={`rotate(${r} ${x} ${y})`} />
  );
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable={false} className={className}>
      <defs>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a1" />
          <stop offset="0.45" stopColor="#e3b04b" />
          <stop offset="1" stopColor="#8f5d14" />
        </linearGradient>
        <linearGradient id={`${id}face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2a52" />
          <stop offset="1" stopColor="#0a1328" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id}gold)`}>
        {leaf(9, 44, -35)}{leaf(6.5, 35, -15)}{leaf(6.5, 26, 5)}{leaf(9, 18, 25)}
        {leaf(55, 44, 35)}{leaf(57.5, 35, 15)}{leaf(57.5, 26, -5)}{leaf(55, 18, -25)}
        <path d="M32 4 L52 11 V30 C52 44 43 53 32 58 C21 53 12 44 12 30 V11 Z" />
      </g>
      <path d="M32 8.5 L48 14 V30 C48 41.5 40.8 49 32 53.5 C23.2 49 16 41.5 16 30 V14 Z" fill={`url(#${id}face)`} />
    </svg>
  );
}
