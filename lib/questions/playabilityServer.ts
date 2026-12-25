import { createServiceRoleClient } from "@/lib/supabase/server";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import type { LangCode } from "@/lib/i18n/locales";
import { MAX_GAME_LEVEL } from "@/lib/levels";
import { categoryMatches } from "./mapDatabaseQuestion";
import { isRoundPlayable, localRoundSize, type LanguagePlayability, type RoundPlayability } from "./playability";

// Mission 37D — server-only, read-only. Counts, per category and level, the
// questions loadQuestionsForLevel would return for this language: the same
// filters (published question, published exact-language translation) and the
// same answer-key condition. The loader asks get_question_answer_keys (granted
// to signed-in players only) and drops rows without a correct_index; for a
// player outside a live room that RPC is exactly "published question with a
// non-null correct_index", which the service role reads directly here — so no
// anonymous player session is ever created. Never import into client code.

const PAGE_SIZE = 1000;

async function eligibleDatabaseQuestions(lang: LangCode): Promise<Array<{ level: number; category: string }>> {
  const supabase = createServiceRoleClient();
  const rows: Array<{ id: string; level: number; category: string; correct_index: number | null }> = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("questions")
      .select("id, level, category, correct_index, question_translations!inner(language_code)")
      .eq("status", "published")
      .eq("question_translations.language_code", lang)
      .eq("question_translations.status", "published")
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as Array<{ id: string; level: number; category: string; correct_index: number | null }>;
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return rows.filter((row) => row.correct_index !== null);
}

export async function computeLanguagePlayability(lang: LangCode): Promise<LanguagePlayability> {
  const eligible = await eligibleDatabaseQuestions(lang);
  const categories = {} as Record<CategoryId, RoundPlayability[]>;
  const playableLevels = new Set<number>();
  let playableRoundCount = 0;

  for (const { id: categoryId } of CATEGORIES) {
    categories[categoryId] = [];
    for (let level = 1; level <= MAX_GAME_LEVEL; level++) {
      const database = eligible.filter((q) => q.level === level && categoryMatches(q.category, categoryId)).length;
      const local = localRoundSize(lang, categoryId, level);
      const playable = isRoundPlayable(local, database);
      if (playable) {
        playableLevels.add(level);
        playableRoundCount++;
      }
      categories[categoryId].push({ level, local, database, playable });
    }
  }

  return {
    lang,
    categories,
    playableLevelCount: playableLevels.size,
    playableRoundCount,
    totalRoundCount: CATEGORIES.length * MAX_GAME_LEVEL,
  };
}
