import type { LangCode } from "@/lib/i18n/locales";

/** Mission 37D — keys a language file fills with an English placeholder
 * (today's behaviour, because the file is typed as complete) while its
 * translation is still a draft. scripts/promote-translations.mjs may replace
 * exactly these; every other reviewed string is protected. */
export const ENGLISH_PLACEHOLDERS: Partial<Record<LangCode, readonly string[]>> = {
  am: ["home.footer.about", "home.footer.privacy", "home.footer.terms", "home.footer.support", "campaign.roundsReady", "common.skipToContent", "bible.dailyVerse.copy", "bible.dailyVerse.share", "bible.dailyVerse.copied", "multiplayerLobby.createGameHostTitle", "multiplayerLobby.joinExistingRoomTitle", "multiplayerLobby.featurePlayTogether", "multiplayerLobby.featurePlayers", "multiplayerLobby.featureForEveryone", "multiplayerLobby.featureAudience", "multiplayerLobby.featureLearnCompete", "multiplayerLobby.featureLearnCompeteHint", "multiplayerHost.roomStatisticsHeading", "multiplayerHost.roomStatusHeading", "multiplayerHost.endBattleButton", "multiplayerHost.endBattleDialogTitle", "multiplayerHost.endBattleDialogBody", "multiplayerHost.endBattleEnding", "multiplayerHost.endBattleContinue", "multiplayerHost.shareRoomMessage"],
};
