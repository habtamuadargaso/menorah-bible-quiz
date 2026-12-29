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

/** Every translation key the phone Online Bible Battle entry page renders
 * (Mission 37H), with where it appears — enforced by the coverage tests. */
export const BATTLE_TRANSLATION_KEYS: ReadonlyArray<{ key: string; context: string }> = [
  { key: "multiplayerLobby.heading", context: "Battle page title (gold, large)." },
  { key: "multiplayerLobby.subheading", context: "One or two lines under the Battle title." },
  { key: "multiplayerLobby.playerSetupHeading", context: "Panel title above the name and language fields." },
  { key: "multiplayerLobby.playerNameLabel", context: "Field label." },
  { key: "multiplayerLobby.playerNamePlaceholder", context: "Grey hint inside the empty name field." },
  { key: "multiplayerLobby.languageLabel", context: "Label of the game-language selector." },
  { key: "multiplayerLobby.createGameHostTitle", context: "Title of the host card (crown badge)." },
  { key: "multiplayerLobby.categoryLabel", context: "Host card: category selector label." },
  { key: "multiplayerLobby.levelLabel", context: "Host card: level selector label; also prefixes each option ('Level 3 — Medium')." },
  { key: "multiplayerLobby.maxPlayersLabel", context: "Host card: player-limit selector label." },
  { key: "multiplayerLobby.createRoomButton", context: "Gold button that creates the room." },
  { key: "multiplayerLobby.creatingRoom", context: "Button/status text while the room is being created." },
  { key: "multiplayerLobby.joinExistingRoomTitle", context: "Title of the purple join card." },
  { key: "multiplayerLobby.joinRoomDescription", context: "Join card instructions." },
  { key: "multiplayerLobby.roomCodeLabel", context: "Screen-reader name of the room-code field." },
  { key: "multiplayerLobby.joinRoomButton", context: "Purple button next to the room-code field." },
  { key: "multiplayerLobby.switchPlayerButton", context: "Row title: start over as a different guest player." },
  { key: "multiplayerLobby.switchPlayerHint", context: "Small line under the switch-player title." },
  { key: "multiplayerLobby.switchingPlayer", context: "Row title while switching." },
  { key: "multiplayerLobby.errorEnterName", context: "Status shown when Create Room is pressed without a name." },
  { key: "multiplayerLobby.errorGeneric", context: "Status shown when something fails." },
  { key: "multiplayerLobby.backToHome", context: "Screen-reader name of the gold back arrow." },
  { key: "multiplayerLobby.featurePlayTogether", context: "Feature strip, column 1 title." },
  { key: "multiplayerLobby.featurePlayers", context: "Feature strip, column 1 note. {min}/{max} = smallest/largest player limit." },
  { key: "multiplayerLobby.featureForEveryone", context: "Feature strip, column 2 title." },
  { key: "multiplayerLobby.featureAudience", context: "Feature strip, column 2 note (keep the • separators)." },
  { key: "multiplayerLobby.featureLearnCompete", context: "Feature strip, column 3 title." },
  { key: "multiplayerLobby.featureLearnCompeteHint", context: "Feature strip, column 3 note." },
  { key: "quiz.difficulty.Easy", context: "Difficulty shown in the level options ('Level 1 — Easy')." },
  { key: "quiz.difficulty.Medium", context: "Difficulty shown in the level options." },
  { key: "quiz.difficulty.Hard", context: "Difficulty shown in the level options." },
];

/** Every translation key the native Live Battle host dashboard renders
 * (Mission 37J), with where it appears — enforced by the coverage tests. */
export const HOST_TRANSLATION_KEYS: ReadonlyArray<{ key: string; context: string }> = [
  { key: "battle.title", context: "Host dashboard title (Live Battle mode name)." },
  { key: "multiplayerHost.dashboardEyebrow", context: "Gold badge under the title." },
  { key: "multiplayerHost.liveGameStatusLabel", context: "Prefix of the connection chip ('Live Status: Connected')." },
  { key: "multiplayerHost.roomStatisticsHeading", context: "Heading above the three count cards." },
  { key: "multiplayerHost.playersConnectedLabel", context: "Count card label." },
  { key: "multiplayerHost.readyPlayersLabel", context: "Count card label." },
  { key: "multiplayerHost.maximumPlayersLabel", context: "Count card label (the room's player limit)." },
  { key: "multiplayerHost.qrHeading", context: "Label under the QR code." },
  { key: "multiplayerHost.gameInformationHeading", context: "Panel heading." },
  { key: "multiplayerHost.questionCountLabel", context: "'Questions: 10' pill." },
  { key: "multiplayerHost.hostControlsHeading", context: "Panel heading." },
  { key: "multiplayerHost.startBattleButton", context: "Gold button." },
  { key: "multiplayerHost.endBattleButton", context: "Red button; opens the End Battle confirmation." },
  { key: "multiplayerHost.roomStatusHeading", context: "Heading of the readiness row." },
  { key: "multiplayerHost.readyCountLabel", context: "Readiness line. {ready}/{total} = counts." },
  { key: "multiplayerHost.livePlayerListHeading", context: "Player list heading (count appended)." },
  { key: "multiplayerHost.connectedPlayersLabel", context: "Chip beside the list heading. {count} = players." },
  { key: "multiplayerHost.noPlayersYet", context: "Shown when nobody has joined." },
  { key: "multiplayerHost.removePlayerButton", context: "Button on each non-host player row." },
  { key: "multiplayerHost.leaderboardPreviewHeading", context: "Leaderboard panel heading." },
  { key: "multiplayerHost.viewFullLeaderboardButton", context: "Link to the full leaderboard." },
  { key: "multiplayerHost.leaderboardPreviewEmpty", context: "Leaderboard has no rows." },
  { key: "multiplayerHost.leaderboardPreviewUnavailable", context: "Leaderboard failed to load." },
  { key: "multiplayerHost.leaderboardPreviewLoading", context: "Screen-reader label while loading." },
  { key: "multiplayerHost.endBattleDialogTitle", context: "End Battle confirmation dialog: title." },
  { key: "multiplayerHost.endBattleDialogBody", context: "End Battle confirmation dialog: explanation." },
  { key: "multiplayerHost.endBattleEnding", context: "Confirm button text while the battle is being ended." },
  { key: "multiplayerHost.endBattleContinue", context: "Dialog button that closes it and keeps the battle going." },
  { key: "multiplayerHost.shareRoomMessage", context: "Message sent with the join link by Share Room. {code} = room code; keep it." },
  { key: "multiplayerLobby.roomCodeLabel", context: "Label above the big room code." },
  { key: "multiplayerLobby.copyCodeButton", context: "Button." },
  { key: "multiplayerLobby.copiedMessage", context: "Button text after copying." },
  { key: "multiplayerLobby.shareButton", context: "Button." },
  { key: "multiplayerLobby.levelLabel", context: "Info card label." },
  { key: "multiplayerLobby.categoryLabel", context: "Info card label." },
  { key: "multiplayerLobby.languageLabel", context: "Info card label (the room's game language)." },
  { key: "multiplayerLobby.difficultyLabel", context: "Info card label." },
  { key: "multiplayerLobby.startingBattle", context: "Start button text while starting." },
  { key: "multiplayerLobby.minPlayersHint", context: "Readiness line when the battle cannot start yet." },
  { key: "multiplayerLobby.hostBadge", context: "Under the host's name (with crown)." },
  { key: "multiplayerLobby.readyBadge", context: "Player status chip." },
  { key: "multiplayerLobby.waitingBadge", context: "Player status chip." },
  { key: "battleShared.connectedLabel", context: "Connection chip state." },
  { key: "battleShared.reconnectingLabel", context: "Connection chip state." },
  { key: "battleShared.disconnectedLabel", context: "Connection chip state; also a player status chip." },
  { key: "battleShared.phaseWaiting", context: "Room status chip." },
];
