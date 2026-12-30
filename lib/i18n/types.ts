import type { CategoryId } from "@/lib/categories";
import type { AchievementId } from "@/lib/achievements";

export interface CategoryText {
  title: string;
  blurb: string;
}

/**
 * All translatable UI text for the app. English (lib/i18n/translations/en.ts)
 * is the source of truth / fallback: any key missing in another language's
 * file is filled in from English automatically (see LanguageContext.tsx).
 *
 * NOTE on tier verses: the short Bible verse quotes shown on the result
 * screen are part of the UI strings below. Only English and Amharic have
 * been given real (though still worth double-checking) verse text; every
 * other language intentionally falls back to the English verse until a
 * reviewed translation is added, per the project's rule against
 * auto-translating Scripture without human review.
 */
/** CLDR plural categories (Intl.PluralRules). Only "other" is required;
 * each language supplies the categories its grammar uses. */
export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface UIStrings {
  tagline: string;
  slogan: string;
  nav: {
    home: string;
    categories: string;
    leaderboard: string;
    learn: string;
    battle: string;
  };
  hero: {
    eyebrow: string;
    startButton: string;
    leaderboardButton: string;
    statCategories: string;
    statQuestions: string;
    statFree: string;
  };
  categoriesSection: {
    heading: string;
    subheading: string;
    questionSingular: string;
    questionPlural: string;
  };
  categories: Record<CategoryId, CategoryText>;
  quiz: {
    quit: string;
    questionLabel: string; // "Question"
    ofLabel: string; // "of" as in "Question 2 of 10"
    streak: string;
    difficulty: {
      Easy: string;
      Medium: string;
      Hard: string;
    };
    nextQuestion: string;
    seeResults: string;
    noQuestions: string;
    backToCategories: string;
    fallbackNotice: string;
  };
  result: {
    tier: {
      master: string;
      scholar: string;
      believer: string;
      keepStudying: string;
    };
    verse: {
      master: string;
      scholar: string;
      believer: string;
      keepStudying: string;
    };
    correct: string;
    accuracy: string;
    score: string;
    points: string;
    namePlaceholder: string;
    saveButton: string;
    savedMessage: string;
    restartButton: string;
    backToCategoriesButton: string;
    leaderboardButton: string;
    headline: {
      perfect: string;
      levelComplete: string;
      keepStudying: string;
    };
    perfectRoundBanner: string;
    stats: {
      wrongAnswers: string;
      timeBonus: string;
      xpEarned: string;
      coinsEarned: string;
      perfectBonusIncluded: string;
    };
    playerProgress: string;
    nextPlayerLevel: string;
    fastSuffix: string;
    encouragementHeading: string;
    shareLabel: string;
    shareButton: string;
    shareCopied: string;
    shareText: string; // "{score} points ({correct}/{total})", "{category}", "{appName}" placeholders
  };
  leaderboard: {
    heading: string;
    subheading: string;
    empty: string;
  };
  footer: {
    verse: string;
    tagline: string;
  };
  common: {
    comingSoon: string;
    guest: string;
    signIn: string;
    level: string;
    xp: string;
    lives: string;
    appName: string;
    /** Mission 37D — keyboard/screen-reader skip link. */
    skipToContent: string;
  };
  difficultySection: {
    heading: string;
    subheading: string;
  };
  challenges: {
    heading: string;
    daily: { title: string; subtitle: string };
    weekly: { title: string; subtitle: string };
  };
  achievements: {
    heading: string;
    newBadge: string;
    newTag: string;
    list: Record<AchievementId, { title: string; description: string }>;
  };
  bible: {
    heading: string;
    subheading: string;
    dailyVerse: { title: string; copy: string; share: string; copied: string };
    memoryVerse: { title: string; subtitle: string; reveal: string; hideAgain: string };
    readingPlan: { title: string; subtitle: string };
    favorites: { title: string; subtitle: string };
    prayerJournal: { title: string; subtitle: string };
  };
  church: {
    heading: string;
    subheading: string;
    competition: { title: string; subtitle: string };
    youthChallenge: { title: string; subtitle: string };
    sundaySchool: { title: string; subtitle: string };
    teamVsTeam: { title: string; subtitle: string };
    dashboard: { title: string; subtitle: string };
  };
  profile: {
    title: string;
    guestNotice: string;
    signInNotice: string;
    statsHeading: string;
    quizzesCompleted: string;
    totalXp: string;
    badgesHeading: string;
    heroTagline: string;
    xpProgressHeading: string;
    totalGames: string;
    questionsAnswered: string;
    correctAnswers: string;
    longestStreak: string;
    currentStreak: string;
    totalCoins: string;
    dailyGoalHeading: string;
    dailyGoalQuestionsLabel: string;
    dailyGoalXpLabel: string;
    dailyGoalComplete: string;
    recentActivityHeading: string;
    recentActivityEmpty: string;
    favoriteCategoriesHeading: string;
    favoriteCategoriesEmpty: string;
    timesPlayed: string; // "{count}" placeholder
    actionsHeading: string;
    editProfile: string;
    settings: string;
    friends: string;
    statisticsAction: string;
  };
  sound: {
    on: string;
    off: string;
  };
  offline: {
    friendsBattleReassurance: string;
    liveBattleBlocked: string;
  };
  settings: {
    navLabel: string;
    title: string;
    subtitle: string;
    languageHeading: string;
    languageLabel: string;
    audioHeading: string;
    musicLabel: string;
    musicVolumeLabel: string;
    soundLabel: string;
    soundVolumeLabel: string;
    accessibilityHeading: string;
    reducedMotionLabel: string;
    reducedMotionHint: string;
    highContrastLabel: string;
    highContrastHint: string;
    backToHome: string;
  };
  campaign: {
    journey: string;
    passInstruction: string;
    foundation: string;
    growingDisciple: string;
    scriptureMaster: string;
    completedAll: string;
    unlocked: string;
    needToUnlock: string;
    continueToLevel: string;
    tryLevelAgain: string;
    practiceAgain: string;
    quizLevel: string;
    /** Mission 37D — Learn counter when every round is playable. {ready}/{total} levels, {count} questions per game. */
    levelsReady: string;
    /** Mission 37D — Learn counter when only some category rounds are playable. {ready}/{total} rounds. */
    roundsReady: string;
    /** Category card label. {number} = 01–10. */
    adventure: string;
    beginAdventure: string;
    /** {completed} of {total} levels completed in one category. */
    levelsCompleted: string;
    continue: string;
  };
  battle: {
    newMode: string;
    title: string;
    launcherDescription: string;
    play: string;
    sameQuestionTitle: string;
    setupDescription: string;
    players: string;
    player: string;
    addPlayer: string;
    removePlayer: string;
    category: string;
    battleLevel: string;
    scoringLabel: string;
    scoringText: string;
    back: string;
    start: string;
    champion: string;
    battlePoints: string;
    correctShort: string;
    wrongShort: string;
    fastest: string;
    exit: string;
    rematch: string;
    doublePoints: string;
    answerLocked: string;
    nextLoading: string;
    pointsShort: string;
    badgeRoomCode: string;
    badgeSeparateDevices: string;
    badgeOnline: string;
    badgeRealtime: string;
  };
  multiplayerLobby: {
    eyebrow: string;
    heading: string;
    subheading: string;
    playerSetupHeading: string;
    playerNameLabel: string;
    playerNamePlaceholder: string;
    languageLabel: string;
    switchPlayerButton: string;
    switchPlayerHint: string;
    switchingPlayer: string;
    createRoomTitle: string;
    createRoomDescription: string;
    createRoomButton: string;
    creatingRoom: string;
    joinRoomTitle: string;
    joinRoomDescription: string;
    roomCodeLabel: string;
    roomCodePlaceholder: string;
    joinRoomButton: string;
    joiningRoom: string;
    quickMatchTitle: string;
    quickMatchDescription: string;
    maxPlayersLabel: string;
    levelLabel: string;
    categoryLabel: string;
    difficultyLabel: string;
    roomNameLabel: string;
    hostLabel: string;
    privacyLabel: string;
    privateRoomBadge: string;
    errorGeneric: string;
    errorEnterName: string;
    errorEnterCode: string;
    errorRoomNotFound: string;
    errorRoomStarted: string;
    errorRoomFull: string;
    errorUniqueCode: string;
    backToHome: string;
    lobbyEyebrow: string;
    lobbyHeading: string;
    roomCodeShareHint: string;
    copyCodeButton: string;
    copiedMessage: string;
    shareButton: string;
    playersHeading: string;
    hostBadge: string;
    readyButton: string;
    notReadyButton: string;
    waitingBadge: string;
    readyBadge: string;
    minPlayersHint: string;
    startButton: string;
    startingBattle: string;
    waitingForHost: string;
    cancelRoomButton: string;
    leaveRoomButton: string;
    leavingRoom: string;
    cancelingRoom: string;
    emptyStateHeading: string;
    emptyStateBody: string;
    countdownGo: string;
    loadingLobby: string;
    roomNotFoundMessage: string;
    joinPageHeading: string;
    joinPageSubheading: string;
    yourLanguageLabel: string;
    yourLanguageHint: string;
    languageLockedHint: string;
    createGameHostTitle: string;
    joinExistingRoomTitle: string;
    featurePlayTogether: string;
    featurePlayers: string;
    featureForEveryone: string;
    featureAudience: string;
    featureLearnCompete: string;
    featureLearnCompeteHint: string;
  };
  battleShared: {
    connectedLabel: string;
    reconnectingLabel: string;
    disconnectedLabel: string;
    phaseWaiting: string;
    phaseCountdown: string;
    phaseQuestion: string;
    phaseReveal: string;
    phaseLeaderboard: string;
    phaseFinished: string;
    phaseChangedAnnouncement: string; // "{phase}" placeholder
    secondsShort: string;
    timeUpLabel: string;
  };
  multiplayerHost: {
    joinUrlLabel: string;
    qrHeading: string;
    qrHint: string;
    connectedPlayersLabel: string; // "{count}" placeholder
    levelLabel: string;
    questionCountLabel: string;
    startBattleButton: string;
    endRoomButton: string;
    endRoomConfirm: string;
    restartBattleButton: string;
    removePlayerButton: string;
    removePlayerConfirm: string; // "{name}" placeholder
    waitingPlayersHeading: string;
    noPlayersYet: string;
    audienceViewLabel: string;
    answeredCountLabel: string; // "{answered}" / "{total}" placeholders
    revealHeading: string;
    distributionHeading: string;
    fastestCorrectLabel: string;
    topPlayersHeading: string;
    nextQuestionCountdown: string; // "{seconds}" placeholder
    continueButton: string;
    finalWinnerHeading: string;
    finalTopThreeHeading: string;
    finalLeaderboardHeading: string;
    finalAccuracyLabel: string;
    finalFastestResponseLabel: string;
    finalXpLabel: string;
    finalRewardsLabel: string;
    newBattleButton: string;
    backToMultiplayerButton: string;
    notHostError: string;
    loadingHost: string;
    noOneAnsweredCorrectly: string;
    dashboardEyebrow: string;
    gameInformationHeading: string;
    hostControlsHeading: string;
    cancelRoomButton: string;
    livePlayerListHeading: string;
    playersConnectedLabel: string;
    readyPlayersLabel: string;
    readyCountLabel: string; // "{ready}" / "{total}" placeholders
    maximumPlayersLabel: string;
    scoreLabel: string;
    liveGameStatusLabel: string;
    leaderboardPreviewHeading: string;
    leaderboardPreviewHint: string;
    leaderboardPreviewLoading: string;
    leaderboardPreviewUnavailable: string;
    leaderboardPreviewEmpty: string;
    viewFullLeaderboardButton: string;
    roomStatisticsHeading: string;
    roomStatusHeading: string;
    endBattleButton: string;
    endBattleDialogTitle: string;
    endBattleDialogBody: string;
    endBattleEnding: string;
    endBattleContinue: string;
    shareRoomMessage: string;
  };
  multiplayerPlayer: {
    joinedAsLabel: string; // "{name}" placeholder
    connectedPlayersHeading: string;
    yourScoreLabel: string;
    yourStreakLabel: string;
    answerSubmittedMessage: string;
    waitingForOthersMessage: string;
    youAnsweredAria: string;
    correctMessage: string;
    incorrectMessage: string;
    correctAnswerWasLabel: string;
    pointsEarnedLabel: string;
    responseTimeLabel: string;
    currentRankHeading: string;
    currentRankLabel: string; // "{rank}" / "{total}" placeholders
    waitingForNextMessage: string;
    finalRankLabel: string;
    finalScoreLabel: string;
    finalAccuracyLabel: string;
    finalCorrectAnswersLabel: string;
    finalAvgResponseTimeLabel: string;
    playAgainButton: string;
    leaveButton: string;
    errorInvalidCode: string;
    errorRoomFinished: string;
    errorDuplicateName: string;
    errorAnswerFailed: string;
    errorExpiredRoom: string;
    reconnectingMessage: string;
    hostDisconnectedMessage: string;
    translationUnavailableMessage: string;
    quitBattleButton: string;
    quitBattleConfirmTitle: string;
    quitBattleConfirmMessage: string;
    quitBattleContinueButton: string;
    quitBattleConfirmButton: string;
  };
  globalLeaderboard: {
    navLabel: string;
    heading: string;
    subheading: string;
    filterGlobal: string;
    filterWeekly: string;
    filterMonthly: string;
    filterAllTime: string;
    filterFriends: string;
    filterChurch: string;
    metricTotalXp: string;
    metricBattleWins: string;
    metricAccuracy: string;
    metricCorrectAnswers: string;
    metricWinStreak: string;
    metricFastestResponse: string;
    podiumHeading: string;
    columnRank: string;
    columnPlayer: string;
    columnCountry: string;
    columnChurch: string;
    columnLevel: string;
    columnWins: string;
    columnStreak: string;
    youBadge: string;
    loading: string;
    emptyHeading: string;
    emptyBody: string;
    errorHeading: string;
    errorBody: string;
    retry: string;
    loadMore: string;
    showingCount: string; // "{shown}" / "{total}" placeholders
    yourGlobalRank: string;
    yourWeeklyRank: string;
    distanceToNextRank: string; // "{xp}" / "{rank}" placeholders
    alreadyTopRank: string;
    rankUp: string;
    rankDown: string;
    rankSame: string;
    notRankedYet: string;
    searchPlaceholder: string;
    clearSearch: string;
    noSearchResults: string;
    previewFavoriteCategory: string;
    previewBestStreak: string;
    previewClose: string;
    friendsEmptyHeading: string;
    friendsEmptyBody: string;
    churchEmptyHeading: string;
    churchEmptyBody: string;
    devModeBadge: string;
  };
  friendsBattle: {
    navTitle: string;
    setupHeading: string;
    setupDescription: string;
    badgeOneDevice: string;
    badgePassAndPlay: string;
    badgePlayerRange: string;
    badgeOfflineReady: string;
    badgeNoRoomCode: string;
    languageLabel: string;
    levelLabel: string;
    levelOptionLabel: string; // "Level {n}" — replace "{n}"
    difficultyLabel: string;
    difficultyEasy: string;
    difficultyMedium: string;
    difficultyDifficult: string;
    difficultyOnScreenLabel: string; // "Difficulty: {difficulty}" — replace "{difficulty}"
    difficultyFallbackNotice: string;
    playerCountLabel: string;
    playerNameLabel: string; // "Player {n}" — replace "{n}"
    playerNamePlaceholder: string; // "Player {n} name" — replace "{n}"
    startButton: string;
    errorMinPlayers: string;
    errorMaxPlayers: string;
    errorEmptyName: string;
    errorDuplicateName: string;
    errorContentUnavailable: string; // "{language}" placeholder
    backToHome: string;
    passDeviceToLabel: string;
    readyButton: string;
    questionLabel: string;
    ofLabel: string;
    answerSavedHeading: string;
    answerSavedBody: string; // "{name}" placeholder — next player's name
    lastQuestionAnswerSavedBody: string;
    timesUpLabel: string;
    revealHeading: string;
    correctAnswerLabel: string;
    timeoutTag: string;
    pointsGained: string; // "+{points}" — replace "{points}"
    continueButton: string;
    nextQuestionButton: string;
    seeFinalResultsButton: string;
    finalHeading: string;
    winnerLabel: string;
    rankLabel: string;
    scoreLabel: string;
    correctAnswersLabel: string;
    accuracyLabel: string;
    playAgainButton: string;
    homeButton: string;
    questionOfTotalLabel: string; // "Question {current} of {total}" — replace both
  };
  liveBattle: {
    roomLabel: string;
    questionProgress: string; // "{current}" / "{total}" placeholders
    remainingPlayers: string;
    loadingBattle: string;
    roomNotFound: string;
    battleComplete: string;
    waitingForQuestion: string;
    translationUnavailable: string;
    chooseAnswer: string;
    answerLockedWaiting: string;
    roundResults: string;
    correctAnswerLabel: string;
    streakLabel: string;
    statusWaiting: string;
    statusAnswered: string;
    statusCorrect: string;
    statusIncorrect: string;
    statusDisconnected: string;
    nextQuestionIn: string;
    winnerHeading: string;
    topThreeHeading: string;
    reactionTimeLabel: string;
    secondsShort: string;
    returnToMultiplayer: string;
  };
  onboarding: {
    progressLabel: string; // "{n} / 7" — {n} is replaced by the caller
    stepLabel: string; // "Step {n} of {t}"
    pickOne: string;
    skip: string;
    back: string;
    continueButton: string;
    welcome: {
      eyebrow: string;
      subtitle: string;
      tagline: string;
      skipForNow: string;
      play: string;
      learn: string;
      grow: string;
    };
    language: {
      heading: string;
      headingAccent: string;
      subheading: string;
      available: string;
    };
    howItWorks: {
      heading: string;
      headingAccent: string;
      subheading: string;
      chooseMode: { title: string; description: string };
      answer: { title: string; description: string };
      earn: { title: string; description: string };
      compete: { title: string; description: string };
    };
    features: {
      heading: string;
      headingAccent: string;
      subheading: string;
      languages: { title: string; description: string };
      multiplayer: { title: string; description: string };
      levels: { title: string; description: string };
      achievements: { title: string; description: string };
      bibleLearning: { title: string; description: string };
      leaderboard: { title: string; description: string };
    };
    experience: {
      heading: string;
      headingAccent: string;
      subheading: string;
      soloCampaign: { title: string; description: string };
      dailyChallenge: { title: string; description: string };
      liveBattle: { title: string; description: string };
      churchMode: { title: string; description: string };
      friendsBattle: { title: string; description: string };
    };
    goal: {
      heading: string;
      subheading: string;
      study: string;
      church: string;
      compete: string;
      devotion: string;
      family: string;
      knowledge: string;
    };
    reminder: {
      heading: string;
      subheading: string;
      notificationTitle: string;
      notificationBody: string;
      enable: string;
      notNow: string;
      settingsNote: string;
      enabledConfirmation: string;
    };
    profile: {
      heading: string;
      headingAccent: string;
      subheading: string;
      nameLabel: string;
      namePlaceholder: string;
      countryLabel: string;
      countryPlaceholder: string;
      churchLabel: string;
      churchPlaceholder: string;
    };
    ready: {
      headline: string;
      subtitle: string;
      verseQuote: string;
      verseReference: string;
      startButton: string;
      blessing: string;
    };
    replay: {
      heading: string;
      description: string;
      button: string;
    };
  };
  /** Mission 37C — Home dashboard (native app + mobile website). */
  home: {
    /** "{name}" is the player's display name; "\n" is a line break. */
    welcomeBack: string;
    welcomeSubtitle: string;
    /** Accessible name of the progress panel (screen readers only). */
    playerProgressLabel: string;
    currentLevel: string;
    xpProgress: string;
    streak: string;
    /** "{count}" is the number of days; forms follow Intl.PluralRules. */
    streakDays: PluralForms;
    /** Lowercase variant used by the mobile website card ("2 days"). */
    streakDaysLower: PluralForms;
    continueJourney: string;
    playNow: string;
    specialModes: string;
    todaysVerse: string;
    activityEmpty: string;
    modes: {
      solo: { title: string; subtitle: string };
      friends: { subtitle: string };
      live: { title: string; subtitle: string };
      church: { subtitle: string };
      daily: { title: string; subtitle: string };
    };
    footer: {
      about: string;
      privacy: string;
      terms: string;
      support: string;
    };
  };
}
