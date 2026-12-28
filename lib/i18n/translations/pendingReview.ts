import type { LangCode } from "@/lib/i18n/locales";
import type { DeepPartial, UIStrings } from "../types";
import drafts from "./pending-review.json";

// ---------------------------------------------------------------------------
// DRAFT translations, PENDING NATIVE-SPEAKER REVIEW (Missions 37C / 37D).
//
// The draft text lives in pending-review.json so scripts/promote-translations.mjs
// can move reviewer-approved strings into approved.json (merged in production)
// without hand-editing TypeScript.
//
// Nothing in pending-review.json is reviewed. It is never part of a
// production build: LanguageContext.tsx only loads this module on a local
// development server started with NEXT_PUBLIC_I18N_PREVIEW_DRAFTS=1. Drafts
// sit underneath each language's reviewed strings and never override them.
// Scripture is deliberately absent (see lib/bible/verses.ts).
// ---------------------------------------------------------------------------

export const PENDING_REVIEW_STATUS = "pending-native-review" as const;

export const PENDING_REVIEW = drafts as Partial<Record<LangCode, DeepPartial<UIStrings>>>;

export { ENGLISH_PLACEHOLDERS } from "./englishPlaceholders";

/** Every translation key the Home dashboard and its header/menu/bottom nav
 * render, with where it appears — the source for coverage checks and the
 * reviewer sheet. */
export const HOME_TRANSLATION_KEYS: ReadonlyArray<{ key: string; context: string }> = [
  { key: "home.welcomeBack", context: "Home banner greeting. {name} = player name (gold). \\n = line break after the greeting." },
  { key: "home.welcomeSubtitle", context: "Home banner, one short line under the greeting." },
  { key: "common.guest", context: "Name shown for players who are not signed in." },
  { key: "common.level", context: "Header pill 'Level 1' and tiny label inside the gold level medallion — keep very short." },
  { key: "home.playerProgressLabel", context: "Screen-reader name of the level/XP/streak panel (not visible)." },
  { key: "home.xpProgress", context: "Label above the XP progress bar ('300 / 500 XP')." },
  { key: "home.currentLevel", context: "Mobile website only: caption under the level number." },
  { key: "home.streak", context: "Label for the consecutive-days-played counter." },
  { key: "home.streakDays", context: "Days in the streak, e.g. '2 Days'. {count} = number. One form per plural category." },
  { key: "home.streakDaysLower", context: "Mobile website variant of streakDays (lowercase in English: '2 days')." },
  { key: "home.continueJourney", context: "Main gold button; opens the 10-level learning journey." },
  { key: "home.playNow", context: "Section heading above the four game cards (shown in capitals)." },
  { key: "home.specialModes", context: "Mobile website only: second group heading." },
  { key: "home.modes.solo.title", context: "Game card title: play alone through the levels." },
  { key: "home.modes.solo.subtitle", context: "Game card subtitle (max 2 short lines)." },
  { key: "friendsBattle.navTitle", context: "Game card title (also the Friends Battle screen title): several players share one phone." },
  { key: "home.modes.friends.subtitle", context: "Game card subtitle: players pass one device around." },
  { key: "home.modes.live.title", context: "Game card title: online real-time match in a room." },
  { key: "home.modes.live.subtitle", context: "Game card subtitle: create a room or join with a code." },
  { key: "church.heading", context: "Game card title (also Church Mode screen title): host a group quiz at church." },
  { key: "home.modes.church.subtitle", context: "Game card subtitle." },
  { key: "home.modes.daily.title", context: "Game card title (currently hidden by a feature flag)." },
  { key: "home.modes.daily.subtitle", context: "Game card subtitle (currently hidden by a feature flag)." },
  { key: "home.todaysVerse", context: "Heading of the daily Bible verse card. The verse itself is NOT translated here." },
  { key: "profile.recentActivityHeading", context: "Collapsible Recent Activity row (also on Profile)." },
  { key: "home.activityEmpty", context: "Shown when Recent Activity has no entries yet." },
  { key: "result.correct", context: "Activity row: '8/10 correct' (shown in lowercase)." },
  { key: "categories.*.title", context: "Category names in activity rows (10 categories)." },
  { key: "home.footer.about", context: "Footer link to the About page." },
  { key: "home.footer.privacy", context: "Footer link to the Privacy page." },
  { key: "home.footer.terms", context: "Footer link to the Terms page." },
  { key: "home.footer.support", context: "Footer link to the Support page." },
  { key: "nav.home", context: "Bottom navigation tab." },
  { key: "nav.learn", context: "Bottom navigation tab." },
  { key: "nav.battle", context: "Bottom navigation tab." },
  { key: "nav.leaderboard", context: "Bottom navigation tab." },
  { key: "profile.title", context: "Bottom navigation tab (also Profile screen title)." },
  { key: "settings.title", context: "Accessible name of the header ⋮ menu button (also Settings screen title)." },
  { key: "settings.navLabel", context: "Accessible name of the header settings (gear) button." },
  { key: "settings.soundLabel", context: "Header ⋮ menu: label next to the sound toggle." },
  { key: "settings.languageLabel", context: "Header ⋮ menu: label above the language selector." },
];

/** Mission 37D — Learn, category selection and campaign screens. */
export const LEARN_TRANSLATION_KEYS: ReadonlyArray<{ key: string; context: string }> = [
  { key: "bible.heading", context: "Learn screen section heading." },
  { key: "bible.subheading", context: "Learn screen section subheading." },
  { key: "bible.dailyVerse.title", context: "Card title; the verse itself stays untranslated (Scripture policy)." },
  { key: "bible.dailyVerse.copy", context: "Screen-reader name of the copy-verse icon button (not visible)." },
  { key: "bible.dailyVerse.share", context: "Screen-reader name of the share-verse icon button (not visible)." },
  { key: "bible.dailyVerse.copied", context: "Announced to screen readers after the verse is copied (not visible)." },
  { key: "bible.memoryVerse.title", context: "Card title." },
  { key: "bible.memoryVerse.subtitle", context: "Card instructions." },
  { key: "bible.memoryVerse.reveal", context: "Button." },
  { key: "bible.memoryVerse.hideAgain", context: "Button." },
  { key: "campaign.journey", context: "Campaign level list heading." },
  { key: "campaign.passInstruction", context: "Level list / result instructions." },
  { key: "campaign.foundation", context: "Tier name for levels 1–3." },
  { key: "campaign.growingDisciple", context: "Tier name for levels 4–7." },
  { key: "campaign.scriptureMaster", context: "Tier name for levels 8–10." },
  { key: "campaign.completedAll", context: "Result screen after level 10." },
  { key: "campaign.unlocked", context: "Result screen. {level} = number." },
  { key: "campaign.needToUnlock", context: "Result screen." },
  { key: "campaign.continueToLevel", context: "Result button. {level} = number." },
  { key: "campaign.tryLevelAgain", context: "Result button. {level} = number." },
  { key: "campaign.practiceAgain", context: "Result button." },
  { key: "campaign.quizLevel", context: "Label." },
  { key: "campaign.levelsReady", context: "Learn counter when every round is playable: {ready}/{total} levels, {count} questions per game." },
  { key: "campaign.roundsReady", context: "Learn counter when only some category rounds are playable: {ready}/{total} rounds, {count} questions per game." },
  { key: "campaign.adventure", context: "Category card label. {number} = 01–10." },
  { key: "campaign.beginAdventure", context: "Category card button." },
  { key: "campaign.levelsCompleted", context: "Campaign progress: {completed} of {total} levels." },
  { key: "campaign.continue", context: "Level row button." },
  { key: "common.skipToContent", context: "Hidden keyboard/screen-reader link (all screens)." },
  { key: "categoriesSection.heading", context: "Learn screen heading above the category cards." },
  { key: "categoriesSection.subheading", context: "Learn screen subheading." },
  { key: "footer.tagline", context: "Site footer line under Learn / campaign screens. Keep the brand name." },
  { key: "categories.*.title", context: "Category name on the Learn screen." },
  { key: "categories.*.blurb", context: "Category description on the Learn screen." },
];
