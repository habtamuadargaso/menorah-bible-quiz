#!/usr/bin/env node
/**
 * Mission 37D — promote reviewer-approved translations into production.
 *
 *   node scripts/promote-translations.mjs <review.csv> [--lang=ar,ti] [--write] [--replace-approved]
 *
 * Reads a completed review sheet (the "Approved translation (reviewer)"
 * column), validates every approved string, and — only with --write and only
 * if there are no errors — moves it from lib/i18n/translations/pending-review.json
 * (drafts, never in production) into lib/i18n/translations/approved.json
 * (merged in production by LanguageContext). Without --write it is a dry run.
 *
 * Validation, per approved row:
 *   - language is one of the 15 selectable languages (lib/i18n/locales.ts)
 *   - key exists in English (lib/i18n/translations/en.ts); plural form is a
 *     CLDR category this language uses (Intl.PluralRules)
 *   - placeholders ({name}, {count}, …) match the English source exactly
 *   - not Scripture (footer.verse, result.verse.*, *.verseQuote, *.text …)
 *   - does not override a reviewed translation in the language file, except
 *     the keys listed in englishPlaceholders.ts
 *   - does not change a string already promoted to approved.json: identical
 *     text is a no-op; different text is rejected unless --replace-approved is
 *     given, and every replacement (language, key, previous value, new value,
 *     reviewer) is listed in both dry-run and write output
 *   - a reviewer name is present; no conflicting duplicate rows
 *   - plural keys become complete for the language (no mixing with English)
 *
 * Requires Node 23.6+ (imports the TypeScript translation files directly).
 */
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T = path.join(ROOT, "lib/i18n/translations");
const PENDING_FILE = path.join(T, "pending-review.json");
const APPROVED_FILE = path.join(T, "approved.json");

const args = process.argv.slice(2);
const csvPath = args.find((a) => !a.startsWith("--"));
const write = args.includes("--write");
const replaceApproved = args.includes("--replace-approved");
const langFilter = args.find((a) => a.startsWith("--lang="))?.slice(7).split(",").filter(Boolean);
if (!csvPath) {
  console.error("Usage: node scripts/promote-translations.mjs <review.csv> [--lang=ar,ti] [--write] [--replace-approved]");
  process.exit(2);
}

let en, locales, placeholdersModule;
try {
  en = (await import(path.join(T, "en.ts"))).en;
  locales = await import(path.join(ROOT, "lib/i18n/locales.ts"));
  placeholdersModule = await import(path.join(T, "englishPlaceholders.ts"));
} catch (error) {
  console.error("Could not load the TypeScript translation files. Use Node 23.6+ (or run with --experimental-strip-types).");
  console.error(String(error));
  process.exit(2);
}
const ENGLISH_PLACEHOLDERS = placeholdersModule.ENGLISH_PLACEHOLDERS;
const SELECTABLE = new Set(locales.LANGUAGES.map((l) => l.code));

// ---- CSV (RFC 4180: quotes, doubled quotes, newlines in fields, BOM) ----
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

const get = (tree, p) => p.split(".").reduce((n, k) => (n && typeof n === "object" ? n[k] : undefined), tree);
const setPath = (tree, p, value) => { const parts = p.split("."); let n = tree; for (const k of parts.slice(0, -1)) n = n[k] ??= {}; n[parts.at(-1)] = value; };
const deletePath = (tree, p) => {
  const parts = p.split(".");
  const stack = [];
  let n = tree;
  for (const k of parts.slice(0, -1)) { if (!n?.[k]) return; stack.push([n, k]); n = n[k]; }
  delete n[parts.at(-1)];
  for (let i = stack.length - 1; i >= 0; i--) { const [parent, k] = stack[i]; if (Object.keys(parent[k]).length === 0) delete parent[k]; }
};
const placeholders = (s) => (String(s).match(/\{\w+\}/g) ?? []).sort().join(",");
const SCRIPTURE = (p) => /^(footer\.verse|result\.verse)/.test(p) || /\.(text|reference|verseQuote|verseReference)$/.test(p);

const rows = parseCsv(readFileSync(csvPath, "utf8"));
const header = rows.shift();
const col = (name) => {
  const index = header.findIndex((h) => h.trim().toLowerCase().startsWith(name.toLowerCase()));
  if (index < 0) { console.error(`Missing column "${name}"`); process.exit(2); }
  return index;
};
const C = { lang: col("Language code"), key: col("Key"), form: col("Plural form"), approved: col("Approved translation"), reviewer: col("Reviewer name") };

const pending = JSON.parse(readFileSync(PENDING_FILE, "utf8"));
const approved = JSON.parse(readFileSync(APPROVED_FILE, "utf8"));
const langFiles = {};
const errors = [];
const warnings = [];
const accepted = new Map(); // "lang|leafPath" -> text
const unchanged = []; // already approved with identical text (no-op)
const replacements = []; // already approved with different text (needs --replace-approved)

for (const [index, row] of rows.entries()) {
  const line = index + 2;
  const lang = row[C.lang]?.trim();
  const key = row[C.key]?.trim();
  const form = row[C.form]?.trim() ?? "";
  const text = row[C.approved] ?? "";
  const reviewer = row[C.reviewer]?.trim() ?? "";
  if (!text.trim()) continue; // not approved yet
  if (langFilter && !langFilter.includes(lang)) continue;
  const where = `line ${line} ${lang}:${key}${form ? "." + form : ""}`;

  if (!SELECTABLE.has(lang) || lang === "en") { errors.push(`${where}: not a translatable selectable language`); continue; }
  const source = get(en, key);
  if (source === undefined) { errors.push(`${where}: key does not exist in English`); continue; }
  const isPlural = source && typeof source === "object";
  if (isPlural !== Boolean(form)) { errors.push(`${where}: ${isPlural ? "plural key needs a Plural form" : "Plural form given for a non-plural key"}`); continue; }
  if (isPlural && !new Intl.PluralRules(lang).resolvedOptions().pluralCategories.includes(form)) { errors.push(`${where}: "${form}" is not a plural category for ${lang}`); continue; }
  if (SCRIPTURE(key)) { errors.push(`${where}: Scripture keys are never promoted from this sheet`); continue; }
  const englishText = isPlural ? source[form] ?? source.other : source;
  if (placeholders(text) !== placeholders(englishText)) { errors.push(`${where}: placeholders ${placeholders(text) || "(none)"} ≠ English ${placeholders(englishText) || "(none)"}`); continue; }
  if (!reviewer) { errors.push(`${where}: reviewer name is required`); continue; }
  if (text !== text.trim()) warnings.push(`${where}: leading/trailing whitespace trimmed`);

  langFiles[lang] ??= (await import(path.join(T, `${lang}.ts`)))[lang];
  const leaf = isPlural ? `${key}.${form}` : key;
  const existing = get(langFiles[lang], leaf);
  if (existing !== undefined && !(ENGLISH_PLACEHOLDERS[lang] ?? []).includes(key)) { errors.push(`${where}: would override the reviewed translation "${existing}"`); continue; }
  const id = `${lang}|${leaf}`;
  if (accepted.has(id) && accepted.get(id) !== text.trim()) { errors.push(`${where}: conflicting duplicate approval`); continue; }
  // Strings already promoted to approved.json are reviewed translations too.
  const prior = get(approved[lang], leaf);
  if (prior !== undefined) {
    if (prior === text.trim()) { if (!unchanged.includes(id)) unchanged.push(id); continue; }
    if (!replacements.some((r) => r.id === id)) replacements.push({ id, lang, key: leaf, previous: prior, replacement: text.trim(), reviewer, line });
    if (!replaceApproved) { errors.push(`${where}: already approved as "${prior}" — replacing it with "${text.trim()}" (reviewer: ${reviewer}) requires --replace-approved`); continue; }
  }
  accepted.set(id, text.trim());
}

// plural completeness: every category the language uses must end up approved
const pluralGroups = new Map();
for (const id of accepted.keys()) {
  const [lang, leaf] = id.split("|");
  const parent = leaf.split(".").slice(0, -1).join(".");
  if (get(en, parent) && typeof get(en, parent) === "object" && "other" in get(en, parent)) pluralGroups.set(`${lang}|${parent}`, true);
}
for (const group of pluralGroups.keys()) {
  const [lang, parent] = group.split("|");
  for (const category of new Intl.PluralRules(lang).resolvedOptions().pluralCategories) {
    const leaf = `${parent}.${category}`;
    if (!accepted.has(`${lang}|${leaf}`) && get(approved[lang], leaf) === undefined) errors.push(`${lang}:${parent}: plural form "${category}" not approved — promote all forms together`);
  }
}

const perLang = {};
for (const id of accepted.keys()) { const lang = id.split("|")[0]; perLang[lang] = (perLang[lang] ?? 0) + 1; }
console.log(`${write ? "WRITE" : "DRY RUN"} — ${accepted.size} approved string(s) valid${langFilter ? ` (languages: ${langFilter.join(",")})` : ""}`);
for (const [lang, n] of Object.entries(perLang)) console.log(`  ${lang}: ${n}`);
for (const w of warnings) console.log(`  warning: ${w}`);
if (unchanged.length) console.log(`  ${unchanged.length} already approved with identical text — skipped (no-op)`);
if (replacements.length) {
  console.log(`\n${replacements.length} replacement(s) of already-approved translations${replaceApproved ? " (authorized by --replace-approved)" : " (NOT authorized)"}:`);
  for (const r of replacements) console.log(`  ${r.lang}  ${r.key}\n      previous:    ${r.previous}\n      replacement: ${r.replacement}\n      reviewer:    ${r.reviewer}  (line ${r.line})`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s) — nothing written:`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
if (!write) {
  console.log("\nDry run only. Re-run with --write to move these strings into approved.json.");
  process.exit(0);
}
for (const [id, text] of accepted) {
  const [lang, leaf] = id.split("|");
  approved[lang] ??= {};
  setPath(approved[lang], leaf, text);
  deletePath(pending, `${lang}.${leaf}`); // also prunes emptied parents, including the language itself
}
writeFileSync(APPROVED_FILE, JSON.stringify(approved, null, 2) + "\n");
writeFileSync(PENDING_FILE, JSON.stringify(pending, null, 2) + "\n");
console.log(`\nWrote ${accepted.size} string(s) to approved.json (${replacements.length} replacement(s)) and removed them from pending-review.json.`);
console.log("Next: npm test && npm run build, then review the diff before deploying.");
