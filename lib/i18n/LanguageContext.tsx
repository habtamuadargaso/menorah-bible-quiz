"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ALL_LANGUAGES, DEFAULT_LANG, isPlayerLanguage, type LangCode } from "./locales";
import { TRANSLATIONS } from "./translations";
import approvedTranslations from "./translations/approved.json";
import type { DeepPartial, UIStrings } from "./types";

const STORAGE_KEY = "menorah-bible-quiz-lang";

// Mission 37C — draft translations awaiting native-speaker review
// (translations/pendingReview.ts) are merged only on a local development
// server started with NEXT_PUBLIC_I18N_PREVIEW_DRAFTS=1. Production builds
// inline NODE_ENV="production", so this branch — and the require() inside it
// — is removed at build time: unreviewed text is neither shown to players nor
// shipped in the production JavaScript. Drafts sit underneath each language's
// reviewed strings and can never override them.
const PREVIEW = (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_I18N_PREVIEW_DRAFTS === "1"
  ? require("./translations/pendingReview")
  : null) as typeof import("./translations/pendingReview") | null;
const PREVIEW_DRAFTS = PREVIEW?.PENDING_REVIEW ?? null;

// Mission 37D — reviewer-approved translations promoted by
// scripts/promote-translations.mjs. Merged in production on top of each
// language file; the script and __tests__/homeTranslations.test.ts ensure
// they only fill missing keys or a listed English placeholder.
const APPROVED = approvedTranslations as Partial<Record<LangCode, DeepPartial<UIStrings>>>;

function pickPaths(source: unknown, paths: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const path of paths) {
    const parts = path.split(".");
    const value = parts.reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), source);
    if (value === undefined) continue;
    let node = out;
    for (const part of parts.slice(0, -1)) node = (node[part] ??= {}) as Record<string, unknown>;
    node[parts[parts.length - 1]] = value;
  }
  return out;
}

interface LanguageContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: UIStrings;
  dir: "ltr" | "rtl";
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// Deep-merges a partial translation object onto the full English base, so
// any string a language hasn't translated yet silently falls back to
// English instead of rendering blank or undefined.
function deepMerge<T>(base: T, override: unknown): T {
  if (typeof override !== "object" || override === null || Array.isArray(override)) {
    return base;
  }
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(override as Record<string, unknown>)) {
    const overrideVal = (override as Record<string, unknown>)[key];
    const baseVal = (base as Record<string, unknown>)[key];
    if (
      typeof overrideVal === "object" &&
      overrideVal !== null &&
      !Array.isArray(overrideVal) &&
      typeof baseVal === "object" &&
      baseVal !== null
    ) {
      result[key] = deepMerge(baseVal, overrideVal);
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal;
    }
  }
  return result as T;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(DEFAULT_LANG);
  const [mounted, setMounted] = useState(false);

  // Read the saved language after mount only, so the server-rendered HTML
  // (always English/LTR) matches the first client render and React never
  // hits a hydration mismatch.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as LangCode | null;
      if (saved && isPlayerLanguage(saved)) {
        setLangState(saved);
      }
    } catch {
      // localStorage unavailable — stay on default language
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore write failures (e.g. private browsing)
    }
    const info = ALL_LANGUAGES.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = info?.rtl ? "rtl" : "ltr";
  }, [lang, mounted]);

  function setLang(next: LangCode) {
    setLangState(isPlayerLanguage(next) ? next : DEFAULT_LANG);
  }

  const t = useMemo<UIStrings>(() => {
    const base = TRANSLATIONS.en as UIStrings;
    const drafts = PREVIEW_DRAFTS?.[lang];
    let merged = deepMerge(drafts ? deepMerge(base, drafts) : base, TRANSLATIONS[lang]);
    const approved = APPROVED[lang];
    if (approved) merged = deepMerge(merged, approved);
    // Preview only: drafts also replace a language file's listed English placeholders.
    const placeholders = PREVIEW?.ENGLISH_PLACEHOLDERS[lang];
    if (drafts && placeholders) merged = deepMerge(merged, pickPaths(drafts, placeholders));
    return merged;
  }, [lang]);

  const dir: "ltr" | "rtl" = ALL_LANGUAGES.find((l) => l.code === lang)?.rtl ? "rtl" : "ltr";

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage() must be used inside <LanguageProvider>");
  }
  return ctx;
}
