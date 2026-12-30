import { describe, expect, it } from "vitest";
import { ALL_LANGUAGES, type LangCode } from "@/lib/i18n/locales";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { BATTLE_TRANSLATION_KEYS, ENGLISH_PLACEHOLDERS, HOST_TRANSLATION_KEYS, ONBOARDING_TRANSLATION_KEYS, HOME_TRANSLATION_KEYS, LEARN_TRANSLATION_KEYS, PENDING_REVIEW } from "@/lib/i18n/translations/pendingReview";
import approvedJson from "@/lib/i18n/translations/approved.json";
import { CATEGORIES } from "@/lib/categories";

// Missions 37C/37D — every Home, Learn and campaign key must resolve in every
// selectable language from a reviewed translation (the language file or
// approved.json) or a pending-review draft — never silently from English.

const APPROVED = approvedJson as Partial<Record<LangCode, unknown>>;
const ALL_KEYS = [...HOME_TRANSLATION_KEYS, ...LEARN_TRANSLATION_KEYS, ...BATTLE_TRANSLATION_KEYS, ...HOST_TRANSLATION_KEYS, ...ONBOARDING_TRANSLATION_KEYS];

type Tree = Record<string, unknown>;

function lookup(tree: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Tree)[part] : undefined), tree);
}

/** Expands "categories.*.title" and plural objects into concrete leaf paths. */
function leafPaths(key: string): string[] {
  if (key === "categories.*.title") return CATEGORIES.map(({ id }) => `categories.${id}.title`);
  if (key === "categories.*.blurb") return CATEGORIES.map(({ id }) => `categories.${id}.blurb`);
  return [key];
}

function pluralCategories(lang: LangCode): string[] {
  return new Intl.PluralRules(lang).resolvedOptions().pluralCategories;
}

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

const en = TRANSLATIONS.en;

describe("Home / Learn / campaign translation coverage (Missions 37C–37D)", () => {
  for (const { code } of ALL_LANGUAGES) {
    it(`${code}: every key is translated, approved or drafted for review`, () => {
      const missing: string[] = [];
      for (const { key } of ALL_KEYS) {
        for (const path of leafPaths(key)) {
          const reviewed = lookup(APPROVED[code], path) ?? lookup(TRANSLATIONS[code], path);
          const draft = lookup(PENDING_REVIEW[code], path);
          const source = lookup(en, path);
          if (source && typeof source === "object") {
            // plural forms: each category the language uses must exist
            for (const category of pluralCategories(code)) {
              const value = lookup(reviewed, category) ?? lookup(draft, category) ?? (category === "other" ? undefined : null);
              if (value === undefined) missing.push(`${path}.${category}`);
              if (value === null && code !== "en") missing.push(`${path}.${category}`);
            }
          } else if (reviewed === undefined && draft === undefined) {
            missing.push(path);
          }
        }
      }
      expect(missing).toEqual([]);
    });
  }

  it("drafts never duplicate (and so never override) an existing translation", () => {
    const overlaps: string[] = [];
    const walk = (draft: unknown, reviewed: unknown, prefix: string, code: string) => {
      if (!draft || typeof draft !== "object") return;
      for (const [key, value] of Object.entries(draft as Tree)) {
        const path = prefix ? `${prefix}.${key}` : key;
        const existing = reviewed && typeof reviewed === "object" ? (reviewed as Tree)[key] : undefined;
        if (value && typeof value === "object") walk(value, existing, path, code);
        else if (existing !== undefined && !(ENGLISH_PLACEHOLDERS[code as LangCode] ?? []).includes(path)) overlaps.push(`${code}:${path}`);
      }
    };
    for (const [code, draft] of Object.entries(PENDING_REVIEW)) walk(draft, TRANSLATIONS[code as LangCode], "", code);
    expect(overlaps).toEqual([]);
  });

  it("drafts keep the same placeholders as the English source", () => {
    const mismatches: string[] = [];
    const walk = (draft: unknown, source: unknown, path: string, code: string) => {
      if (typeof draft === "string") {
        // plural forms all derive from English "other"
        const src = typeof source === "string" ? source : String(lookup(source, "other") ?? "");
        if (placeholders(draft).join() !== placeholders(src).join()) mismatches.push(`${code}:${path}`);
        return;
      }
      if (!draft || typeof draft !== "object") return;
      const isPlural = source && typeof source === "object" && "other" in (source as Tree);
      for (const [key, value] of Object.entries(draft as Tree)) {
        walk(value, isPlural ? source : lookup(source, key), `${path}.${key}`, code);
      }
    };
    for (const [code, draft] of Object.entries(PENDING_REVIEW)) walk(draft, en, "", code);
    expect(mismatches).toEqual([]);
  });

  it("drafts and approvals contain no Scripture (verse text is never drafted)", () => {
    // Scripture lives in footer.verse, result.verse.* and lib/bible/verses.ts;
    // the "bible" UI section holds interface labels only (titles, buttons).
    const scripture: string[] = [];
    const walk = (node: unknown, prefix: string) => {
      for (const [k, v] of Object.entries((node ?? {}) as Tree)) {
        const path = prefix ? `${prefix}.${k}` : k;
        if (/^(footer\.verse|result\.verse)/.test(path) || /\.(text|reference|verseQuote|verseReference)$/.test(path)) scripture.push(path);
        if (v && typeof v === "object") walk(v, path);
      }
    };
    for (const tree of [...Object.values(PENDING_REVIEW), ...Object.values(APPROVED)]) walk(tree, "");
    expect(scripture).toEqual([]);
  });

  it("Japanese stays empty in ja.ts (review policy) — its Home text lives only in drafts or approved.json", () => {
    expect(TRANSLATIONS.ja).toEqual({});
    expect(lookup(PENDING_REVIEW.ja, "home") ?? lookup(APPROVED.ja, "home")).toBeDefined();
  });

  it("English is never drafted; Amharic drafts/approvals cover exactly its listed English placeholders", () => {
    expect(PENDING_REVIEW.en).toBeUndefined();
    const amDrafts: string[] = [];
    const collect = (node: unknown, prefix: string) => {
      for (const [k, v] of Object.entries(node as Tree)) {
        const path = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object") collect(v, path); else amDrafts.push(path);
      }
    };
    collect(PENDING_REVIEW.am ?? {}, "");
    // Before release every placeholder has a draft; after release the drafts move to approved.json.
    for (const path of amDrafts) expect(ENGLISH_PLACEHOLDERS.am ?? []).toContain(path);
    for (const path of ENGLISH_PLACEHOLDERS.am ?? []) expect(lookup(PENDING_REVIEW.am, path) ?? lookup(APPROVED.am, path)).toBeDefined();
    // and each placeholder really is the English text today
    for (const path of ENGLISH_PLACEHOLDERS.am ?? []) expect(lookup(TRANSLATIONS.am, path)).toBe(lookup(en, path));
  });

  it("approved.json only fills missing keys or listed placeholders, with valid placeholders, and never overlaps drafts", () => {
    const problems: string[] = [];
    const walk = (node: unknown, prefix: string, code: LangCode) => {
      for (const [k, v] of Object.entries(node as Tree)) {
        const path = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === "object" && !("other" in (v as Tree))) { walk(v, path, code); continue; }
        const source = lookup(en, path);
        if (source === undefined) problems.push(`${code}:${path} not an English key`);
        const existing = lookup(TRANSLATIONS[code], path);
        if (existing !== undefined && !(ENGLISH_PLACEHOLDERS[code] ?? []).includes(path)) problems.push(`${code}:${path} overrides a reviewed translation`);
        if (lookup(PENDING_REVIEW[code], path) !== undefined) problems.push(`${code}:${path} still drafted`);
        if (typeof v === "string" && typeof source === "string" && placeholders(v).join() !== placeholders(source).join()) problems.push(`${code}:${path} placeholders`);
      }
    };
    for (const [code, tree] of Object.entries(APPROVED)) walk(tree, "", code as LangCode);
    expect(problems).toEqual([]);
  });
});
