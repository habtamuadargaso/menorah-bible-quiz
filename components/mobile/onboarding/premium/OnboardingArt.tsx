"use client";
/* eslint-disable @next/next/no-img-element -- pre-optimized static WebP art and data-URI flags, absolutely positioned by the onboarding CSS */

import { useEffect, useRef, type CSSProperties } from "react";

// Mission 37L — artwork for the premium onboarding (ported from the approved
// 37K.1 prototype). Everything here is decorative (aria-hidden) and text-free;
// all visible words come from lib/i18n.

/** Shared metallic-gold gradients and the 3D bevel lighting filter. Render once per onboarding. */
export function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable={false}>
      <defs>
        <linearGradient id="mbo-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6cf" /><stop offset=".22" stopColor="#f6cf68" /><stop offset=".48" stopColor="#b37a20" /><stop offset=".68" stopColor="#f3cd6e" /><stop offset="1" stopColor="#7d5010" />
        </linearGradient>
        <linearGradient id="mbo-goldH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a12" /><stop offset=".3" stopColor="#f8d77c" /><stop offset=".5" stopColor="#fff4c8" /><stop offset=".7" stopColor="#e6b24c" /><stop offset="1" stopColor="#7d5010" />
        </linearGradient>
        <radialGradient id="mbo-flameGrad" cx=".5" cy=".75" r=".75">
          <stop offset="0" stopColor="#fffbe6" /><stop offset=".35" stopColor="#ffe27a" /><stop offset=".7" stopColor="#ff9c26" /><stop offset="1" stopColor="#e8530e" />
        </radialGradient>
        <radialGradient id="mbo-flameGlow"><stop offset="0" stopColor="#ffd27a" stopOpacity=".85" /><stop offset="1" stopColor="#ff9c26" stopOpacity="0" /></radialGradient>
        <filter id="mbo-bevel" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="5" specularConstant="1.05" specularExponent="24" lightingColor="#fff7dc" result="spec">
            <fePointLight x="-80" y="-140" z="220" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
          <feComposite in="SourceGraphic" in2="specIn" operator="arithmetic" k1="0" k2="1" k3=".85" k4="0" />
        </filter>
      </defs>
    </svg>
  );
}

const G = "url(#mbo-gold)", GH = "url(#mbo-goldH)", BEVEL = "url(#mbo-bevel)";

function Laurel({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  const L: [number, number, number][] = [[24, 118, -52], [14, 99, -34], [9, 79, -16], [10, 58, 2], [16, 39, 20], [27, 22, 38], [38, 110, 42], [30, 91, 30], [26, 71, 20], [28, 51, 30], [36, 34, 44]];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} filter={BEVEL}>
      <path d="M34 136 Q6 82 34 14" fill="none" stroke={G} strokeWidth="3" />
      <g fill={G}>{L.map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx="5.5" ry="13" transform={`rotate(${r} ${a} ${b})`} />)}</g>
    </g>
  );
}

export function MenorahArt() {
  const xs = [40, 80, 120, 160, 200, 240, 280];
  return (
    <svg className="art" viewBox="0 0 320 290" aria-hidden focusable={false}>
      <Laurel x={14} y={130} s={1.1} /><Laurel x={306} y={130} s={1.1} flip />
      <g filter={BEVEL}>
        {[120, 80, 40].map((r) => <path key={r} d={`M${160 - r} 70 V104 A${r} ${r * 0.78} 0 0 0 ${160 + r} 104 V70`} fill="none" stroke={G} strokeWidth="10" strokeLinecap="round" />)}
        {[120, 80, 40].flatMap((r) => [-1, 1].map((sd) => <ellipse key={`${r}${sd}`} cx={160 + sd * r} cy="96" rx="9" ry="5" fill={GH} />))}
        <rect x="153" y="58" width="14" height="160" rx="5" fill={GH} />
        {[112, 150, 190].map((y) => <ellipse key={y} cx="160" cy={y} rx="12" ry="6.5" fill={G} />)}
        {xs.map((x) => <g key={x}><path d={`M${x - 12} 56 H${x + 12} L${x + 6} 72 H${x - 6} Z`} fill={G} /><ellipse cx={x} cy="56" rx="12" ry="3.5" fill={GH} /></g>)}
        <path d="M126 214 H194 L214 248 H106 Z" fill={G} /><rect x="92" y="246" width="136" height="16" rx="5" fill={GH} /><ellipse cx="160" cy="214" rx="34" ry="6" fill={GH} />
      </g>
      {xs.map((x, i) => (
        <g key={`f${x}`} className="flame-g" style={{ "--i": i } as CSSProperties}>
          <circle cx={x} cy="36" r="22" fill="url(#mbo-flameGlow)" />
          <path d={`M${x} 12 C${x + 10} 26 ${x + 9} 42 ${x} 52 C${x - 9} 42 ${x - 10} 26 ${x} 12 Z`} fill="url(#mbo-flameGrad)" />
          <path d={`M${x} 30 C${x + 4} 37 ${x + 4} 44 ${x} 49 C${x - 4} 44 ${x - 4} 37 ${x} 30 Z`} fill="#fffbe9" />
        </g>
      ))}
    </svg>
  );
}

export function MiniMenorah() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden focusable={false}>
      <g fill="none" stroke={G} strokeWidth="2.4" strokeLinecap="round" filter={BEVEL}>
        <path d="M7 14 V18 A15 12 0 0 0 37 18 V14" /><path d="M13 14 V18 A9 8 0 0 0 31 18 V14" /><path d="M19 14 V18 A3 3 0 0 0 25 18 V14" />
      </g>
      <rect x="20.8" y="12" width="2.4" height="22" fill={GH} /><path d="M15 38 H29 L26 33 H18 Z" fill={G} />
      {[7, 13, 19, 25, 31, 37].map((x) => <path key={x} d={`M${x} 6 c2 3 2 5 0 7 c-2 -2 -2 -4 0 -7Z`} fill="url(#mbo-flameGrad)" />)}
      <path d="M22 4 c2.4 3.4 2.4 6 0 8 c-2.4 -2 -2.4 -4.6 0 -8Z" fill="url(#mbo-flameGrad)" />
    </svg>
  );
}

function TrophyShape({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={BEVEL}>
        <path d="M58 28 Q14 28 18 68 Q22 104 72 108" fill="none" stroke={G} strokeWidth="10" /><path d="M162 28 Q206 28 202 68 Q198 104 148 108" fill="none" stroke={G} strokeWidth="10" />
        <path d="M52 14 H168 V60 Q168 122 110 130 Q52 122 52 60 Z" fill={GH} /><ellipse cx="110" cy="14" rx="58" ry="7" fill={G} />
        <rect x="98" y="128" width="24" height="26" fill={G} /><path d="M70 154 H150 L160 180 H60 Z" fill={GH} /><rect x="52" y="178" width="116" height="14" rx="4" fill={G} />
      </g>
      <path d="M102 38 H118 V56 H136 V72 H118 V108 H102 V72 H84 V56 H102 Z" fill="#7a4d10" opacity=".55" />
      <path d="M104 40 H116 V58 H134 V70 H116 V104 H104 V70 H86 V58 H104 Z" fill={G} filter={BEVEL} />
    </g>
  );
}

export function ReadyArt() {
  return (
    <svg className="art" viewBox="0 0 320 230" aria-hidden focusable={false}>
      <Laurel x={22} y={56} s={1.15} /><Laurel x={298} y={56} s={1.15} flip />
      <g className="trophy-rise"><TrophyShape x={60} y={10} s={0.92} /></g>
    </svg>
  );
}

export function GlobeStand() {
  return (
    <svg className="stand" viewBox="0 0 140 70" aria-hidden focusable={false}>
      <g filter={BEVEL}><path d="M58 0 H82 L86 30 H54 Z" fill={GH} /><ellipse cx="70" cy="30" rx="32" ry="7" fill={G} /><path d="M28 44 Q70 26 112 44 L120 58 H20 Z" fill={GH} /><rect x="14" y="56" width="112" height="12" rx="4" fill={G} /></g>
    </svg>
  );
}

/* ---------------- flags (drawn, identical on every device) ---------------- */
const star = (cx: number, cy: number, r: number, fill: string) => {
  let d = "";
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(2) + " " + (cy + Math.sin(a) * rr).toFixed(2); }
  return `<path d="${d}Z" fill="${fill}"/>`;
};
const bands = (cols: string[], vertical = false) => cols.map((c, i) => vertical ? `<rect x="${(i * 30) / cols.length}" width="${30 / cols.length + 0.1}" height="20" fill="${c}"/>` : `<rect y="${(i * 20) / cols.length}" width="30" height="${20 / cols.length + 0.1}" fill="${c}"/>`).join("");
export const FLAGS: Record<string, string> = {
  us: Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 20) / 13}" width="30" height="${20 / 13 + 0.05}" fill="${i % 2 ? "#fff" : "#b22234"}"/>`).join("") + `<rect width="13" height="10.8" fill="#3c3b6e"/>` + [2, 5, 8, 11].flatMap((x) => [2, 5, 8].map((y) => `<circle cx="${x}" cy="${y}" r=".7" fill="#fff"/>`)).join(""),
  et: bands(["#078930", "#fcdd09", "#da121a"]) + `<circle cx="15" cy="10" r="4.6" fill="#0f47af"/>` + star(15, 10.3, 3.2, "#fcdd09"),
  er: `<rect width="30" height="20" fill="#4189dd"/><rect width="30" height="10" fill="#12ad2b"/><path d="M0 0L30 10L0 20Z" fill="#ea0437"/><circle cx="8" cy="10" r="3" fill="none" stroke="#f9d616" stroke-width=".9"/>`,
  es: `<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>`,
  fr: bands(["#0055a4", "#fff", "#ef4135"], true), de: bands(["#000", "#dd0000", "#ffce00"]), it: bands(["#009246", "#fff", "#ce2b37"], true),
  cn: `<rect width="30" height="20" fill="#de2910"/>` + star(6, 6, 3.6, "#ffde00") + star(11, 2.5, 1.1, "#ffde00") + star(13, 5, 1.1, "#ffde00") + star(13, 8.5, 1.1, "#ffde00") + star(11, 11, 1.1, "#ffde00"),
  kr: `<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#cd2e3a"/><path d="M10 10a5 5 0 0 0 10 0a2.5 2.5 0 0 0-5 0a2.5 2.5 0 0 1-5 0Z" fill="#0047a0"/><g stroke="#000" stroke-width="1"><path d="M4 4l3 3M5 3l3 3M22 14l3 3M23 13l3 3M4 16l3-3M23 7l3-3"/></g>`,
  jp: `<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.6" fill="#bc002d"/>`,
  sa: `<rect width="30" height="20" fill="#006c35"/><rect x="7" y="12.5" width="16" height="1.2" fill="#fff"/><path d="M9 8h12" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 1"/>`,
  in: bands(["#ff9933", "#fff", "#138808"]) + `<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".7"/><circle cx="15" cy="10" r=".6" fill="#000080"/>`,
  ke: `<rect width="30" height="20" fill="#fff"/><rect width="30" height="6" fill="#000"/><rect y="7" width="30" height="6" fill="#bb0000"/><rect y="14" width="30" height="6" fill="#006600"/><ellipse cx="15" cy="10" rx="2.6" ry="5" fill="#bb0000" stroke="#000" stroke-width=".8"/>`,
  pt: `<rect width="30" height="20" fill="#ff0000"/><rect width="12" height="20" fill="#006600"/><circle cx="12" cy="10" r="3.8" fill="#ffcc00"/><circle cx="12" cy="10" r="2.2" fill="#ff0000" stroke="#fff" stroke-width=".6"/>`,
  gb: `<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>`,
  br: `<rect width="30" height="20" fill="#009c3b"/><path d="M15 2L28 10L15 18L2 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/><path d="M10.8 9a10 10 0 0 1 8.6 1.6" stroke="#fff" stroke-width=".8" fill="none"/>`,
};
export const flagURI = (k: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 30 20">${FLAGS[k] ?? FLAGS.us}</svg>`);
/** Flag shown beside each app language in the selector. */
export const LANGUAGE_FLAG: Record<string, string> = { en: "us", am: "et", om: "et", ti: "er", es: "es", fr: "fr", ar: "sa", pt: "pt", sw: "ke", hi: "in", zh: "cn", ko: "kr", de: "de", it: "it", ja: "jp" };

/* ---------------- 3D globe: per-pixel lit sphere + orbiting flags ---------------- */
const CONTINENTS: [number, number][][] = [
  [[-165, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-55, 48], [-70, 43], [-80, 30], [-82, 25], [-97, 26], [-97, 18], [-87, 15], [-80, 8], [-92, 15], [-105, 20], [-115, 30], [-125, 40], [-125, 50], [-135, 58], [-150, 60], [-165, 62]],
  [[-50, 82], [-25, 82], [-20, 70], [-45, 60], [-55, 68]],
  [[-80, 8], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-55, -35], [-68, -55], [-72, -45], [-72, -20], [-80, -5]],
  [[-10, 36], [-10, 44], [-5, 48], [0, 50], [5, 53], [10, 57], [5, 62], [15, 70], [30, 71], [40, 66], [45, 55], [30, 45], [28, 41], [20, 40], [15, 38], [10, 44], [3, 43]],
  [[-17, 15], [-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 33], [32, 31], [35, 28], [43, 12], [51, 12], [42, -2], [40, -15], [35, -25], [20, -35], [15, -28], [12, -15], [9, -1], [5, 5], [-8, 5], [-15, 10]],
  [[30, 45], [45, 55], [40, 66], [60, 70], [80, 73], [110, 77], [140, 72], [170, 68], [180, 65], [160, 58], [140, 52], [130, 42], [122, 30], [120, 22], [108, 18], [105, 10], [100, 2], [95, 15], [90, 22], [80, 10], [72, 20], [60, 25], [50, 30], [42, 37], [35, 37]],
  [[35, 30], [48, 30], [56, 25], [58, 20], [52, 15], [43, 12], [38, 20]],
  [[114, -22], [122, -18], [132, -12], [142, -11], [146, -18], [153, -26], [150, -37], [140, -38], [130, -32], [115, -34]],
  [[130, 31], [136, 34], [141, 38], [142, 44], [140, 41], [133, 34]], [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 56]],
  [[95, 5], [105, -6], [115, -8], [120, -5], [110, 2]], [[44, -12], [50, -16], [48, -25], [44, -22]],
];
let LANDMASK: Uint8Array | null = null;
function landMask() {
  if (LANDMASK) return LANDMASK;
  const m = new Uint8Array(360 * 180);
  for (let la = 0; la < 180; la++) for (let lo = 0; lo < 360; lo++) {
    const x = lo - 180 + 0.5, y = 90 - la - 0.5; let inside = false;
    for (const poly of CONTINENTS) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    m[la * 360 + lo] = inside ? 1 : 0;
  }
  return (LANDMASK = m);
}

/** Rotating lit globe with waving flags on a tilted gold ring. Loops only while mounted; one still frame with reduced motion. */
export function GlobeCanvas({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext("2d"); if (!c || !ctx) return;
    const W = 300, H = 280, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    const mask = landMask(); const N = 200, R = 84, cx = 150, cy = 118;
    const off = document.createElement("canvas"); off.width = off.height = N; const octx = off.getContext("2d"); if (!octx) return;
    const img = octx.createImageData(N, N);
    const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
    const L = [-0.5, -0.55, 0.67]; const hn = Math.hypot(L[0], L[1], L[2] + 1); const hv = [L[0] / hn, L[1] / hn, (L[2] + 1) / hn];
    const imgs = ["et", "us", "es", "fr", "gb", "br", "cn", "it", "kr", "sa"].map((k) => { const im = new Image(); im.src = flagURI(k); return im; });
    let rot = 0, raf = 0;
    const drawSphere = () => {
      const d = img.data; let p = 0;
      for (let py = 0; py < N; py++) { const y = ((py + 0.5) / N) * 2 - 1;
        for (let px = 0; px < N; px++, p += 4) { const x = ((px + 0.5) / N) * 2 - 1; const rr = x * x + y * y;
          if (rr > 1) { d[p + 3] = 0; continue; }
          const z = Math.sqrt(1 - rr); const y2 = y * ct - z * st, z2 = y * st + z * ct;
          const lat = Math.asin(-y2), lon = Math.atan2(x, z2) + rot;
          const lo = Math.floor((((lon * 180) / Math.PI) % 360 + 540) % 360), la = Math.min(179, Math.floor(90 - (lat * 180) / Math.PI));
          const land = mask[la * 360 + lo];
          const diff = Math.max(0, x * L[0] + y * L[1] + z * L[2]); const spec = Math.pow(Math.max(0, x * hv[0] + y * hv[1] + z * hv[2]), 38);
          let r: number, g: number, b: number;
          if (land) { r = 170 + 70 * diff; g = 120 + 70 * diff; b = 38 + 40 * diff; } else { r = 10 + 40 * diff; g = 42 + 80 * diff; b = 110 + 110 * diff; }
          const latD = (lat * 180) / Math.PI, lonD = (((lon * 180) / Math.PI) % 30 + 30) % 30;
          if (Math.abs(((latD + 90) % 30) - 15) > 14.3 || Math.abs(lonD - 15) > 14.3) { r = r * 0.7 + 255 * 0.3 * (0.4 + diff); g = g * 0.7 + 205 * 0.3 * (0.4 + diff); b = b * 0.7 + 120 * 0.3 * (0.4 + diff); }
          const amb = 0.3 + 0.75 * diff; r *= amb; g *= amb; b *= amb;
          const rim = Math.pow(1 - z, 3); r += 255 * rim * 0.55 + spec * 200; g += 200 * rim * 0.55 + spec * 190; b += 120 * rim * 0.55 + spec * 160;
          d[p] = Math.min(255, r); d[p + 1] = Math.min(255, g); d[p + 2] = Math.min(255, b); d[p + 3] = 255;
        } }
      octx.putImageData(img, 0, 0);
    };
    const ringTilt = -0.12, Rx = R * 1.5, Ry = R * 0.46, ringCy = cy + 10;
    const ringPt = (a: number): [number, number] => { const ex = Math.cos(a) * Rx, ey = Math.sin(a) * Ry; return [cx + ex * Math.cos(ringTilt) - ey * Math.sin(ringTilt), ringCy + ex * Math.sin(ringTilt) + ey * Math.cos(ringTilt)]; };
    const ringHalf = (from: number, to: number, alpha: number) => {
      ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath();
      for (let a = from; a <= to + 1e-6; a += 0.05) { const [x, y] = ringPt(a); if (a === from) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      const g = ctx.createLinearGradient(cx - Rx, 0, cx + Rx, 0); g.addColorStop(0, "#8a5a12"); g.addColorStop(0.5, "#fff0b8"); g.addColorStop(1, "#8a5a12");
      ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.shadowColor = "rgba(255,200,100,.7)"; ctx.shadowBlur = 8; ctx.stroke(); ctx.restore();
    };
    const drawFlag = (im: HTMLImageElement, x: number, y: number, s: number, alpha: number, t: number, i: number) => {
      const w = 42 * s, h = 28 * s; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ringTilt * 0.8);
      ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      const slices = 6, iw = im.naturalWidth || 120, ih = im.naturalHeight || 80;
      for (let k = 0; k < slices; k++) { const sx = (k / slices) * iw, sw = iw / slices, wave = Math.sin(t * 2.4 + i + k * 0.6) * 1.1 * s;
        if (im.complete && im.naturalWidth) ctx.drawImage(im, sx, 0, sw, ih, -w / 2 + (k / slices) * w - 0.5, -h / 2 + wave, w / slices + 1.2, h); }
      ctx.shadowColor = "transparent"; ctx.strokeStyle = "rgba(255,230,160,.8)"; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore();
    };
    const frame = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.7); glow.addColorStop(0, "rgba(255,200,110,.35)"); glow.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      const base = t * 0.25, n = imgs.length;
      const items = imgs.map((im, i) => { const a = base + (i * Math.PI * 2) / n; const [x, y] = ringPt(a); return { im, i, x, y, depth: Math.sin(a) }; });
      ringHalf(Math.PI, Math.PI * 2, 0.55);
      items.filter((f) => f.depth < 0).sort((a, b) => a.depth - b.depth).forEach((f) => drawFlag(f.im, f.x, f.y, 0.72 + 0.1 * (1 + f.depth), 0.55 + 0.25 * (1 + f.depth), t, f.i));
      drawSphere(); ctx.drawImage(off, cx - R, cy - R, R * 2, R * 2);
      ringHalf(0, Math.PI, 1);
      items.filter((f) => f.depth >= 0).sort((a, b) => a.depth - b.depth).forEach((f) => drawFlag(f.im, f.x, f.y, 0.9 + 0.25 * f.depth, 1, t, f.i));
    };
    const start = performance.now();
    const loop = (now: number) => { const t = (now - start) / 1000; rot = t * 0.35; frame(t); raf = requestAnimationFrame(loop); };
    const still = () => { rot = 0.8; frame(1.2); };
    if (reduced) { still(); imgs.forEach((im) => im.addEventListener("load", still)); } else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); imgs.forEach((im) => im.removeEventListener("load", still)); };
  }, [reduced]);
  return <canvas ref={ref} aria-hidden />;
}

/* ---------------- floating gold particles (+ celebration burst) ---------------- */
type Particle = { x: number; y: number; vx: number; vy: number; r: number; life: number; g: number; hue: number };
export function Particles({ burst, reduced }: { burst: boolean; reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduced) return;
    const c = ref.current; const x = c?.getContext("2d"); if (!c || !x) return;
    let raf = 0, w = 0, h = 0, parts: Particle[] = []; const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { const r = c.getBoundingClientRect(); w = c.width = r.width * dpr; h = c.height = r.height * dpr; };
    size(); const ro = new ResizeObserver(size); ro.observe(c);
    const add = (n: number, boom: boolean) => { for (let i = 0; i < n; i++) parts.push(boom
      ? { x: w / 2, y: h * 0.3, vx: (Math.random() - 0.5) * 10 * dpr, vy: (-Math.random() * 8 - 2) * dpr, r: (1.4 + Math.random() * 2.6) * dpr, life: 1, g: 0.13 * dpr, hue: Math.random() }
      : { x: Math.random() * w, y: h * (0.3 + Math.random() * 0.8), vx: (Math.random() - 0.5) * 0.25, vy: -(0.25 + Math.random() * 0.6) * dpr, r: (0.7 + Math.random() * 1.7) * dpr, life: Math.random(), g: 0, hue: Math.random() }); };
    add(42, false); const burstTimer = burst ? window.setTimeout(() => add(160, true), 700) : 0;
    const tick = () => { x.clearRect(0, 0, w, h);
      for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life -= p.g ? 0.007 : 0.0025;
        if (!p.g && (p.y < -10 || p.life <= 0)) { p.x = Math.random() * w; p.y = h + 10; p.life = 1; }
        x.globalAlpha = Math.max(0, Math.min(1, p.life)) * 0.9; x.fillStyle = p.hue > 0.5 ? "#ffe08a" : "#f5b544"; x.shadowColor = "#ffcf6a"; x.shadowBlur = 8 * dpr;
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); }
      parts = parts.filter((p) => !p.g || p.life > 0); raf = requestAnimationFrame(tick); };
    tick();
    return () => { cancelAnimationFrame(raf); window.clearTimeout(burstTimer); ro.disconnect(); };
  }, [burst, reduced]);
  return <canvas className="particles" ref={ref} aria-hidden />;
}

/* ---------------- gold line icons ---------------- */
const PATHS = {
  gamepad: "M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.96 3.46L2 14.5A2.5 2.5 0 0 0 6.3 16.4L8 15h8l1.7 1.4A2.5 2.5 0 0 0 22 14.5l-.74-6.04A4 4 0 0 0 17.3 5Z",
  book: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3Z",
  chart: "M3 20h18M7 16v-4M12 16V8M17 16V4", user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  swords: "M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 14 2h3v3l-4.5 4.5M5 14l4 4M7 17l-3 3M3 19l2 2",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  church: "M12 2v4M10 4h4M6 22V12l6-4 6 4v10M2 22h20M10 22v-4a2 2 0 0 1 4 0v4",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM12 14l1 2h2l-1.6 1.2.6 2-2-1.3-2 1.3.6-2L9 16h2Z",
  cap: "M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 3 9 3 12 0v-5",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20", layers: "M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5",
  medal: "M7.2 2l2.8 5M16.8 2 14 7M12 22a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM12 11l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 17l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4Z",
  podium: "M8 21V11H3v10M14 21V5H8v16M21 21v-7h-7v7M2 21h20", check: "M5 12l5 5L20 7", chevron: "M6 9l6 6 6-6", back: "M15 6l-6 6 6 6", next: "M9 6l6 6-6 6",
} as const;
export type IconName = keyof typeof PATHS;
export function Icon({ name, size = 26, color = "#f0c55c", stroke = 1.9, className = "", style }: { name: IconName; size?: number; color?: string; stroke?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false}>
      <path d={PATHS[name]} />
    </svg>
  );
}
