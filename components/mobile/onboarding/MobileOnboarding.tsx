"use client";
/* eslint-disable @next/next/no-img-element -- pre-optimized static WebP art and data-URI flags, absolutely positioned by the onboarding CSS */

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { ALL_LANGUAGES, type LangCode } from "@/lib/i18n/locales";
import { hapticLight } from "@/lib/mobile/haptics";
import {
  markOnboardingComplete,
  saveOnboardingExperiences,
  saveOnboardingGoals,
  type OnboardingExperience,
  type OnboardingGoal,
} from "@/lib/mobile/onboarding";
import { GlobeCanvas, GlobeStand, GoldDefs, Icon, LANGUAGE_FLAG, MenorahArt, MiniMenorah, Particles, ReadyArt, flagURI, type IconName } from "./premium/OnboardingArt";
import "./premium/premium-onboarding.css";

const TOTAL_STEPS = 7;
const ART = "/images/onboarding";
const BIBLE = "/images/learn/memory-verse.webp";

/* Display + body faces for each writing system. Loaded only while onboarding is
   on screen (the CSP already allows Google Fonts); every family has a system fallback. */
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Mulish:wght@400;600;700;800&family=Amiri:wght@700&family=Noto+Naskh+Arabic:wght@500;700&family=Noto+Serif+Ethiopic:wght@600;700&family=Noto+Sans+Ethiopic:wght@500;700&family=Noto+Serif+Devanagari:wght@600;700&family=Noto+Sans+Devanagari:wght@500;700&family=Noto+Serif+SC:wght@600;700&family=Noto+Sans+SC:wght@500;700&family=Noto+Serif+KR:wght@600;700&family=Noto+Sans+KR:wght@500;700&family=Noto+Serif+JP:wght@600;700&family=Noto+Sans+JP:wght@500;700&display=swap";
function useOnboardingFonts() {
  useEffect(() => {
    if (document.getElementById("mbo-fonts")) return;
    const link = document.createElement("link");
    link.id = "mbo-fonts"; link.rel = "stylesheet"; link.href = FONT_CSS;
    document.head.appendChild(link);
  }, []);
}

/** Splits the app's reviewed footer verse ("“…” — Psalm 119:105") into text and reference.
 *  Languages without a reviewed verse (Japanese) inherit the English one through the
 *  translation fallback, so no unlicensed Scripture text is ever shown. */
function splitVerse(raw: string): { text: string; reference: string } {
  const i = raw.lastIndexOf(" — ");
  const text = (i >= 0 ? raw.slice(0, i) : raw).trim().replace(/^[“"«„「]+|[”"»“」]+$/g, "");
  return { text, reference: i >= 0 ? raw.slice(i + 3).trim() : "" };
}

const Title = ({ a, b, i = 0 }: { a: string; b: string; i?: number }) => (
  <h1 className="rise" style={{ "--i": i } as CSSProperties}>{a ? <>{a} </> : null}<span className="gold">{b}</span></h1>
);
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

function OptionGrid<K extends string>({ items, picks, toggle, cols = 2, cls = "", start = 3 }: { items: [K, IconName, string, string?][]; picks: Set<K>; toggle: (k: K) => void; cols?: 2 | 3; cls?: string; start?: number }) {
  return (
    <div className={cols === 2 ? "grid2" : "grid3"}>
      {items.map(([k, ic, title, sub], i) => (
        <button key={k} type="button" className={`opt rise ${cls}${picks.has(k) ? " sel" : ""}`} style={rise(start + i)} aria-pressed={picks.has(k)} onClick={() => toggle(k)}>
          <span className="tick"><Icon name="check" size={13} color="#1d1405" stroke={3.2} /></span>
          <Icon className="ic" name={ic} size={cols === 2 ? 30 : 28} />
          <b>{title}</b>{sub ? <small>{sub}</small> : null}
        </button>
      ))}
    </div>
  );
}

function HowItWorksSteps({ steps, reduced }: { steps: [ReactNode, string, string][]; reduced: boolean }) {
  const [on, setOn] = useState(reduced ? 4 : 0);
  useEffect(() => {
    if (reduced) { setOn(4); return; }
    const id = window.setInterval(() => setOn((n) => Math.min(4, n + 1)), 700);
    return () => window.clearInterval(id);
  }, [reduced]);
  const d = "M46 46 C 86 78, 6 104, 46 138 S 86 196, 46 230 S 6 288, 46 322";
  const len = 330, off = len - (len * Math.max(0, on - 1)) / 3;
  return (
    <div className="path-wrap">
      <svg className="path-svg" viewBox="0 0 92 368" preserveAspectRatio="none" aria-hidden focusable={false}>
        <path d={d} fill="none" stroke="rgba(232,184,77,.18)" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
        <path className={`glow${on > 1 ? " on" : ""}`} style={{ "--len": len, "--off": off } as CSSProperties} d={d} fill="none" stroke="#ffd877" strokeWidth="4" strokeLinecap="round" filter="drop-shadow(0 0 4px #ffcc55)" />
      </svg>
      {steps.map(([icon, title, sub], i) => (
        <div key={i} className={`stepline${on > i ? " on" : ""}`}>{icon}<div className="stepcard"><b>{title}</b><small>{sub}</small></div></div>
      ))}
    </div>
  );
}

/**
 * Mission 37L — premium seven-screen onboarding (approved 37K.1 design), mobile
 * only. Mounted by app/page.tsx in place of Home while hasCompletedOnboarding() is
 * false. Uses the existing LanguageContext (setLang persists the language) and the
 * local onboarding storage in lib/mobile/onboarding.ts; nothing touches gameplay,
 * Supabase or authentication. Replaces the Mission 21 flow's Reminder and Profile
 * screens (their stored values were never read anywhere; the storage helpers remain).
 */
export default function MobileOnboarding({ onComplete }: { onComplete: () => void; initialDisplayName?: string }) {
  const { t, lang, setLang, dir } = useLanguage();
  const ts = t.onboarding;
  const reduced = !!useReducedMotion();
  useOnboardingFonts();
  const [step, setStep] = useState(0);
  const [anim, setAnim] = useState<"next" | "prev">("next");
  const [modes, setModes] = useState<Set<OnboardingExperience>>(new Set(["solo"]));
  const [goals, setGoals] = useState<Set<OnboardingGoal>>(new Set());

  const go = useCallback((n: number) => { const c = Math.max(0, Math.min(TOTAL_STEPS - 1, n)); setAnim(c >= step ? "next" : "prev"); setStep(c); }, [step]);
  const canGo = step === 2 ? modes.size > 0 : step === 3 ? goals.size > 0 : true;
  function toggle<K extends string>(set: Set<K>, setter: (s: Set<K>) => void) {
    return (k: K) => { hapticLight(); const n = new Set(set); if (n.has(k)) n.delete(k); else n.add(k); setter(n); };
  }
  function next() {
    if (!canGo) return;
    hapticLight();
    if (step === 2) saveOnboardingExperiences([...modes]);
    if (step === 3) saveOnboardingGoals([...goals]);
    if (step === TOTAL_STEPS - 1) { markOnboardingComplete(); onComplete(); return; }
    go(step + 1);
  }

  const languages = ALL_LANGUAGES;
  const verse = splitVerse(t.footer.verse);
  const verseLang = lang === "ja" ? "en" : lang; // no reviewed Japanese verse yet → English fallback
  const brand = (text: string) => text.split("Menorah Bible Quiz").flatMap((part, i) => (i ? [<bdi key={i} dir="ltr">Menorah Bible Quiz</bdi>, part] : [part]));
  const bibleUnder = (h?: string) => <div className="bible" aria-hidden style={h ? { height: h } : undefined}><img src={BIBLE} alt="" /></div>;

  const screens: ReactNode[] = [
    <div key="w" className="welcome" style={{ display: "contents" }}>
      <div className="logo-tile"><MiniMenorah /></div>
      <h1 className="rise" style={rise(1)}><small>{ts.welcome.eyebrow}</small><span className="gold" dir="ltr">Menorah Bible Quiz</span></h1>
      <div className="hero"><div className="halo" aria-hidden /><div className="rays" aria-hidden /><MenorahArt /></div>
      <div className="pillars rise" style={rise(6)}>
        <span className="p"><Icon name="gamepad" size={22} />{ts.welcome.play}</span><i />
        <span className="p"><Icon name="book" size={22} />{ts.welcome.learn}</span><i />
        <span className="p"><Icon name="chart" size={22} />{ts.welcome.grow}</span>
      </div>
    </div>,
    <div key="l" style={{ display: "contents" }}>
      <Title a={ts.language.heading} b={ts.language.headingAccent} />
      <p className="sub rise" style={rise(1)}>{ts.language.subheading}</p>
      <div className="globe-hero rise" style={rise(2)}><GlobeStand /><GlobeCanvas reduced={reduced} /></div>
      <div className="select-wrap rise" style={rise(3)}>
        <span className="flagbox"><img src={flagURI(LANGUAGE_FLAG[lang] ?? "us")} alt="" /></span>
        <label htmlFor="mbo-lang" className="vh">{ts.language.headingAccent}</label>
        <select id="mbo-lang" className="lang-select" value={lang} onChange={(e) => setLang(e.target.value as LangCode)}>
          {languages.map((l) => <option key={l.code} value={l.code}>{l.nativeName}{l.nativeName !== l.englishName ? ` — ${l.englishName}` : ""}</option>)}
        </select>
        <span className="chev"><Icon name="chevron" size={20} color="#f7f1e1" /></span>
      </div>
      <div className="pill rise" style={rise(4)}>{ts.language.available}</div>
    </div>,
    <div key="e" style={{ display: "contents" }}>
      <Title a={ts.experience.heading} b={ts.experience.headingAccent} />
      <p className="sub rise" style={rise(1)}>{ts.experience.subheading}</p>
      <div className="hero rise" style={{ ...rise(2), maxWidth: 300 }}>
        <div className="halo" aria-hidden />{bibleUnder()}
        <div className="art3d" style={{ aspectRatio: "900 / 560" }}><img className="laurel3d" src={`${ART}/laurels.webp`} alt="" /><img className="pad3d" src={`${ART}/controller.webp`} alt="" /></div>
      </div>
      <OptionGrid<OnboardingExperience> picks={modes} toggle={toggle(modes, setModes)} items={[
        ["solo", "user", ts.experience.soloCampaign.title, ts.experience.soloCampaign.description],
        ["live", "swords", ts.experience.liveBattle.title, ts.experience.liveBattle.description],
        ["friends", "users", ts.experience.friendsBattle.title, ts.experience.friendsBattle.description],
        ["church", "church", ts.experience.churchMode.title, ts.experience.churchMode.description],
      ]} />
    </div>,
    <div key="g" style={{ display: "contents" }}>
      <Title a="" b={ts.goal.heading} />
      <p className="sub rise" style={rise(1)}>{ts.goal.subheading}</p>
      <div className="hero goal-hero rise" style={{ ...rise(2), maxWidth: 290 }}>
        <div className="halo" aria-hidden /><div className="rays" aria-hidden />{bibleUnder()}
        <div className="art3d compass3d"><img src={`${ART}/compass.webp`} alt="" /><img className="needle3d" src={`${ART}/needle.webp`} alt="" /></div>
      </div>
      <OptionGrid<OnboardingGoal> cols={3} cls="goal-opt" picks={goals} toggle={toggle(goals, setGoals)} items={[
        ["study", "book", ts.goal.study], ["church", "church", ts.goal.church], ["compete", "users", ts.goal.compete],
        ["devotion", "calendar", ts.goal.devotion], ["family", "users", ts.goal.family], ["knowledge", "cap", ts.goal.knowledge],
      ]} />
    </div>,
    <div key="h" style={{ display: "contents" }}>
      <Title a={ts.howItWorks.heading} b={ts.howItWorks.headingAccent} />
      <p className="sub rise" style={rise(1)}>{ts.howItWorks.subheading}</p>
      <HowItWorksSteps reduced={reduced} steps={[
        [<img key="1" className="ico3d" src={`${ART}/controller-icon.webp`} alt="" />, ts.howItWorks.chooseMode.title, ts.howItWorks.chooseMode.description],
        [<span key="2" className="ico3d book3d"><img src={BIBLE} alt="" /></span>, ts.howItWorks.answer.title, ts.howItWorks.answer.description],
        [<img key="3" className="ico3d" src={`${ART}/coins-icon.webp`} alt="" />, ts.howItWorks.earn.title, ts.howItWorks.earn.description],
        [<img key="4" className="ico3d" src={`${ART}/trophy-icon.webp`} alt="" />, ts.howItWorks.compete.title, ts.howItWorks.compete.description],
      ]} />
    </div>,
    <div key="f" style={{ display: "contents" }}>
      <Title a={ts.features.heading} b={ts.features.headingAccent} />
      <p className="sub rise" style={rise(1)}>{ts.features.subheading}</p>
      <div className="hero rise" style={{ ...rise(2), maxWidth: 320 }}>
        <div className="halo" aria-hidden /><div className="rays" aria-hidden />{bibleUnder()}
        <div className="art3d medal3d" style={{ aspectRatio: "1000 / 560" }}><img src={`${ART}/medal.webp`} alt="" /><span className="shine" aria-hidden /></div>
      </div>
      <div className="grid3">
        {([["globe", ts.features.languages], ["users", ts.features.multiplayer], ["layers", ts.features.levels], ["medal", ts.features.achievements], ["book", ts.features.bibleLearning], ["podium", ts.features.leaderboard]] as [IconName, { title: string; description: string }][]).map(([ic, item], i) => (
          <div key={ic} className="feat rise" style={rise(3 + i)}><Icon className="ic" name={ic} size={28} style={{ "--i": i } as CSSProperties} /><b>{item.title}</b><small>{item.description}</small></div>
        ))}
      </div>
    </div>,
    <div key="r" style={{ display: "contents" }}>
      <Title a="" b={ts.ready.headline} />
      <p className="sub rise" style={rise(1)}>{brand(ts.ready.subtitle)}</p>
      <div className="hero" style={{ maxWidth: 330 }}><div className="halo" aria-hidden /><div className="rays" aria-hidden />{bibleUnder("40%")}<ReadyArt /></div>
      <figure className="verse rise" style={rise(6)} lang={verseLang} dir={verseLang === "ar" ? "rtl" : "ltr"}>
        <cite className="gold">{verse.reference}</cite>
        <p>{verseLang === "ar" ? `«${verse.text}»` : `“${verse.text}”`}</p>
      </figure>
    </div>,
  ];

  return (
    <div className="mbo md:hidden" dir={dir} lang={lang} role="dialog" aria-modal="true" aria-label={ts.welcome.eyebrow + " Menorah Bible Quiz"}>
      <GoldDefs />
      <div className="bg" aria-hidden><img src="/images/learn/daily-verse.webp" alt="" /></div>
      <Particles key={step === 6 ? "burst" : "float"} burst={step === 6} reduced={reduced} />
      <div className="top">
        <div className="row">
          <button type="button" className="icon-btn" disabled={step === 0} onClick={() => go(step - 1)} aria-label={ts.back}><Icon name="back" size={20} color="#f7f1e1" /></button>
          <span className="steplabel">{ts.stepLabel.replace("{n}", String(step + 1)).replace("{t}", String(TOTAL_STEPS))}</span>
          {step < TOTAL_STEPS - 1 ? <button type="button" className="skip" onClick={() => go(TOTAL_STEPS - 1)}>{ts.skip}</button> : <span />}
        </div>
        <div className="bar" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL_STEPS} aria-valuenow={step + 1}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => <span key={i} className={i <= step ? "on" : ""} />)}
        </div>
      </div>
      <section key={step} className={`screen enter-${anim}`}>{screens[step]}</section>
      <div className="bottom">
        <button type="button" className="cta" disabled={!canGo} onClick={next}>
          {step === TOTAL_STEPS - 1 ? ts.ready.startButton : ts.continueButton}
          <Icon name="next" size={22} color="#1d1405" stroke={2.8} />
        </button>
        <p className="hint" aria-live="polite">{!canGo ? ts.pickOne : ""}</p>
      </div>
    </div>
  );
}
