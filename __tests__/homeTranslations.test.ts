import { describe, expect, it } from "vitest";
import { ALL_LANGUAGES, type LangCode } from "@/lib/i18n/locales";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import { HOME_TRANSLATION_KEYS, PENDING_REVIEW } from "@/lib/i18n/translations/pendingReview";
import { CATEGORIES } from "@/lib/categories";

// Mission 37C — every Home key must resolve in every selectable language from
// either a reviewed translation (the language file) or a pending-review draft
// — never silently from the English fallback.

type Tree = Record<string, unknown>;

function lookup(tree: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Tree)[part] : undefined), tree);
}

/** Expands "categories.*.title" and plural objects into concrete leaf paths. */
function leafPaths(key: string): string[] {
  if (key === "categories.*.title") return CATEGORIES.map(({ id }) => `categories.${id}.title`);
  return [key];
}

function pluralCategories(lang: LangCode): string[] {
  return new Intl.PluralRules(lang).resolvedOptions().pluralCategories;
}

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

const en = TRANSLATIONS.en;

describe("Home translation coverage (Mission 37C)", () => {
  for (const { code } of ALL_LANGUAGES) {
    it(`${code}: every Home key is translated or drafted for review`, () => {
      const missing: string[] = [];
      for (const { key } of HOME_TRANSLATION_KEYS) {
        for (const path of leafPaths(key)) {
          const reviewed = lookup(TRANSLATIONS[code], path);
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
        else if (existing !== undefined && !(code === "am" && path.startsWith("home.footer."))) overlaps.push(`${code}:${path}`);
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

  it("drafts contain no Scripture (verses are never drafted)", () => {
    for (const draft of Object.values(PENDING_REVIEW)) {
      expect(lookup(draft, "footer.verse")).toBeUndefined();
      expect(lookup(draft, "result.verse")).toBeUndefined();
      expect(lookup(draft, "bible")).toBeUndefined();
    }
  });

  it("Japanese stays empty in ja.ts (review policy) — its Home text exists only as drafts", () => {
    expect(TRANSLATIONS.ja).toEqual({});
    expect(PENDING_REVIEW.ja?.home).toBeDefined();
  });

  it("English and Amharic Home copy is reviewed (not drafted), except new Amharic footer labels", () => {
    expect(PENDING_REVIEW.en).toBeUndefined();
    expect(Object.keys(PENDING_REVIEW.am ?? {})).toEqual(["home"]);
    expect(Object.keys((PENDING_REVIEW.am?.home ?? {}) as Tree)).toEqual(["footer"]);
  });
});
