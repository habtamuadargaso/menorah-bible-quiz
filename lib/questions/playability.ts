import type { CategoryId } from "@/lib/categories";
import type { LangCode } from "@/lib/i18n/locales";
import { nativeQuestionBank, questionsForLevel } from "./index";

/**
 * Mission 37D — the exact "complete round or nothing" rule that
 * loadQuestionsForGame applies, expressed without loading anything, so the
 * Learn screen's availability counter never claims a round the Solo loader
 * would refuse. A round is one language + category + level:
 *
 *  - the bundled bank yields a complete category round for that level
 *    (questionsForLevel), or — at Level 1 only — the language's whole native
 *    bank has at least 10 questions (the loader's Level 1 fallback); or
 *  - the database has at least 10 eligible questions in that category at that
 *    level (published question + published exact-language translation +
 *    answer key with a correct index — what loadQuestionsForLevel returns —
 *    matched with categoryMatches).
 *
 * Ten questions spread across unrelated categories never make a round
 * playable. __tests__/playability.test.ts checks this against the real loader.
 */
export const QUESTIONS_PER_ROUND = 10;

/** Questions the bundled bank alone contributes to a round (10 or 0). */
export function localRoundSize(lang: LangCode, categoryId: CategoryId, level: number): number {
  const categoryLevel = questionsForLevel(lang, categoryId, level).questions.length;
  if (categoryLevel === QUESTIONS_PER_ROUND) return QUESTIONS_PER_ROUND;
  if (level === 1 && nativeQuestionBank(lang).length >= QUESTIONS_PER_ROUND) return QUESTIONS_PER_ROUND;
  return 0;
}

export function isRoundPlayable(localQuestions: number, eligibleDatabaseQuestions: number): boolean {
  return localQuestions >= QUESTIONS_PER_ROUND || eligibleDatabaseQuestions >= QUESTIONS_PER_ROUND;
}

export interface RoundPlayability {
  level: number;
  local: number;
  database: number;
  playable: boolean;
}

export interface LanguagePlayability {
  lang: LangCode;
  /** Per category, one entry per level 1..MAX_GAME_LEVEL. */
  categories: Record<CategoryId, RoundPlayability[]>;
  /** Levels with at least one playable category round. */
  playableLevelCount: number;
  /** Playable (category, level) rounds out of categories × levels. */
  playableRoundCount: number;
  totalRoundCount: number;
}
