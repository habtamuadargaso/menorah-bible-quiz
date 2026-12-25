import { beforeEach, describe, expect, it, vi } from "vitest";
import { CATEGORIES } from "@/lib/categories";
import type { LangCode } from "@/lib/i18n/locales";

// Mission 37D — the Learn screen's availability counter must agree with the
// real Solo loader. The database call is mocked; everything else (local
// banks, Level 1 native fallback, category matching, complete-round rule) is
// the production loadQuestionsForGame.

const loadQuestionsForLevel = vi.fn();
// A simulated outage is raised in the plain wrapper (not through the vi.fn
// spy, whose result tracking reports a handled rejection as unhandled).
let simulateOutage = false;
vi.mock("@/lib/questions/loadQuestions", () => ({
  loadQuestionsForLevel: (...args: unknown[]) => (simulateOutage ? Promise.reject(new Error("network")) : loadQuestionsForLevel(...args)),
}));

const { loadQuestionsForGame } = await import("@/lib/questions/loadQuestionsForGame");
const { isRoundPlayable, localRoundSize } = await import("@/lib/questions/playability");

function databaseQuestions(count: number, category: string, level: number, otherCategoryCount = 0) {
  const make = (n: number, cat: string, prefix: string) =>
    Array.from({ length: n }, (_, i) => ({
      id: `${prefix}-${level}-${i}`,
      level,
      category: cat,
      book: "Genesis",
      chapter: 1,
      difficulty: "easy",
      correctIndex: 0,
      reference: "Genesis 1:1",
      question: "Q",
      choices: ["a", "b", "c", "d"],
      explanation: "",
    }));
  return [...make(count, category, "db"), ...make(otherCategoryCount, "Hard Questions", "other")];
}

describe("playability rule matches loadQuestionsForGame (Mission 37D)", () => {
  beforeEach(() => {
    loadQuestionsForLevel.mockReset();
    simulateOutage = false;
  });

  const languages: LangCode[] = ["en", "am", "ar", "ti", "ja"];
  const counts = [0, 5, 9, 10, 25];

  for (const lang of languages) {
    for (const { id: categoryId } of CATEGORIES.slice(0, 3)) {
      for (const level of [1, 2, 5, 10]) {
        for (const count of counts) {
          it(`${lang} · ${categoryId} · L${level} · ${count} DB questions`, async () => {
            loadQuestionsForLevel.mockResolvedValue(databaseQuestions(count, categoryId, level));
            const round = await loadQuestionsForGame(lang, categoryId, level);
            expect(round.length === 10).toBe(isRoundPlayable(localRoundSize(lang, categoryId, level), count));
            expect([0, 10]).toContain(round.length);
          });
        }
      }
    }
  }

  it("ten questions spread across an unrelated category never make a round playable", async () => {
    loadQuestionsForLevel.mockResolvedValue(databaseQuestions(4, "old-testament", 3, 30));
    const round = await loadQuestionsForGame("ar", "old-testament", 3);
    expect(round).toEqual([]);
    expect(isRoundPlayable(localRoundSize("ar", "old-testament", 3), 4)).toBe(false);
  });

  it("a database failure falls back to the bundled bank exactly as the rule assumes", async () => {
    simulateOutage = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const lang of ["en", "am", "ar"] as LangCode[]) {
      const round = await loadQuestionsForGame(lang, "old-testament", 1);
      expect(round.length === 10).toBe(localRoundSize(lang, "old-testament", 1) === 10);
    }
  });
});
