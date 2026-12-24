"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { Capacitor } from "@capacitor/core";

import Hero from "@/components/Hero";
import Header from "@/components/Header";
import DailyVerseBanner from "@/components/DailyVerseBanner";
import BattleLauncher from "@/components/BattleLauncher";
import PlayCards from "@/components/PlayCards";
import ContinuePlaying from "@/components/ContinuePlaying";
import LeaderboardPreview from "@/components/LeaderboardPreview";
import CategoryGrid from "@/components/CategoryGrid";
import QuizCard, {
  type QuizResult,
} from "@/components/QuizCard";
import ResultCard from "@/components/ResultCard";
import ProfilePage from "@/components/profile/ProfilePage";
import Leaderboard from "@/components/Leaderboard";
import ChallengesStrip from "@/components/ChallengesStrip";
import { SHOW_CHURCH_MODE, SHOW_DAILY_CHALLENGE } from "@/lib/features/version";
import BibleLearningSection from "@/components/BibleLearningSection";
import ChurchModeSection from "@/components/ChurchModeSection";
import Footer from "@/components/Footer";
import Confetti from "@/components/Confetti";
import CampaignMap from "@/components/CampaignMap";
import LanguageModal from "@/components/LanguageModal";
import MobileAppShell from "@/components/mobile/MobileAppShell";
import MobileBottomNav from "@/components/mobile/MobileBottomNav";
import MobileHomeDashboard, { MobileHomeFooterLinks } from "@/components/mobile/MobileHomeDashboard";
import MobileCampaignJourney from "@/components/mobile/MobileCampaignJourney";
import MobileLevelComplete from "@/components/mobile/MobileLevelComplete";
import MobileOnboarding from "@/components/mobile/onboarding/MobileOnboarding";
import { hasCompletedOnboarding } from "@/lib/mobile/onboarding";

import {
  loadLeaderboard,
  type ScoreEntry,
} from "@/lib/leaderboard";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  addQuizRewards,
  loadProgress,
  levelForXp,
  type Progress,
} from "@/lib/progress";
import {
  checkAchievements,
  type AchievementId,
} from "@/lib/achievements";
import {
  difficultyForLevel,
  MAX_GAME_LEVEL,
} from "@/lib/levels";
import {
  hasPassedLevel,
  loadCampaignProgress,
  unlockNextCampaignLevel,
  type CampaignProgress,
} from "@/lib/campaign";
import { recordCompletedQuiz, loadProfileStats, type ProfileStats } from "@/lib/profileStats";
import { hapticHeavy } from "@/lib/mobile/haptics";

type Stage =
  | "categories"
  | "quiz"
  | "result"
  | "leaderboard"
  | "profile";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeInner />
    </Suspense>
  );
}

// Mission 15 — split out so useSearchParams() (needed for the /learn
// category hand-off above) doesn't force the whole "/" route out of static
// prerendering; only this inner component opts into the suspense boundary.
function HomeInner() {
  const { lang, t } = useLanguage();
  const isAmharic = lang === "am";
  const { user, isGuest } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [stage, setStage] =
    useState<Stage>("categories");
  const [categoryId, setCategoryId] =
    useState<CategoryId | null>(null);
  const [gameLevel, setGameLevel] = useState(1);
  const [result, setResult] =
    useState<QuizResult | null>(null);
  const [newBadges, setNewBadges] = useState<
    AchievementId[]
  >([]);
  const [entries, setEntries] = useState<
    ScoreEntry[]
  >([]);
  const [confettiActive, setConfettiActive] =
    useState(false);
  const [campaignProgress, setCampaignProgress] =
    useState<CampaignProgress>({});
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  // Mission 16 — mobile-only: whether the phone should show the campaign
  // journey list or the active gameplay screen for the current `stage ===
  // "quiz"` visit. Desktop always shows both CampaignMap + QuizCard
  // together (unchanged), so this flag has no effect there.
  const [mobileGameActive, setMobileGameActive] = useState(false);
  // Mission 38 — inside the native app only, active Solo gameplay hides the
  // site header/footer (below md) so the quiz fills the screen like a game.
  // The website and desktop layouts never set this.
  const [isNativeApp, setIsNativeApp] = useState(false);
  useEffect(() => {
    setIsNativeApp(Capacitor.isNativePlatform());
  }, []);
  const [mobileProgress, setMobileProgress] = useState<Progress>({ totalXp: 0, coins: 0, quizzesCompleted: 0 });
  const [mobileStats, setMobileStats] = useState<ProfileStats | null>(null);
  const [mobileFeature, setMobileFeature] = useState<"daily" | "church" | null>(null);

  const gameRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const challengesRef = useRef<HTMLDivElement>(null);
  const bibleRef = useRef<HTMLDivElement>(null);
  const churchRef = useRef<HTMLDivElement>(null);
  const mobileFeatureRef = useRef<HTMLDivElement>(null);
  // Mission 21 — mobile-only first-launch onboarding gate. Starts as
  // `null` ("not checked yet") so the very first client render never
  // shows the wrong thing before localStorage has actually been read —
  // same "checked only after mount" pattern LanguageContext already uses
  // for its own saved-language read, which avoids a hydration mismatch.
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    setShowOnboarding(!hasCompletedOnboarding());
  }, []);

  useEffect(() => {
    setEntries(loadLeaderboard());
    setCampaignProgress(loadCampaignProgress());
    setMobileProgress(loadProgress());
    setMobileStats(loadProfileStats());
  }, [stage]);

  function scrollTo(ref: RefObject<HTMLDivElement>) {
    setTimeout(() => {
      ref.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  }

  function handleStart() {
    setStage("categories");
    scrollTo(gameRef);
  }

  function handlePlaySingle() {
    setShowLanguageModal(true);
  }

  function handleLanguageContinue() {
    setShowLanguageModal(false);
    setStage("categories");
    scrollTo(categoriesRef);
  }

  function handleBattleSetup() {
    router.push("/multiplayer");
  }

  function handleDailyChallenge() {
    setStage("categories");
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileFeature("daily");
      scrollTo(mobileFeatureRef);
      return;
    }
    scrollTo(challengesRef);
  }

  function handleContinueCategory(id: CategoryId, level: number) {
    setCategoryId(id);
    setGameLevel(level);
    setStage("quiz");
    scrollTo(gameRef);
  }

  function handleSelectCategory(id: CategoryId) {
    setCategoryId(id);
    setGameLevel(1);
    setStage("quiz");
    setMobileGameActive(false);
    scrollTo(gameRef);
  }

  // Mission 15 — the mobile /learn route can't launch the quiz directly
  // (categoryId/gameLevel/stage live only here), so it hands off a
  // ?category= param instead. Consume it once on mount, then strip it from
  // the URL so it doesn't re-trigger on back/forward navigation.
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam && CATEGORIES.some((c) => c.id === categoryParam)) {
      handleSelectCategory(categoryParam as CategoryId);
      router.replace("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  function handleFinish(res: QuizResult) {
    const progressUpdate = addQuizRewards(
      res.xpEarned,
      res.coinsEarned
    );

    // Purely additive: mirrors a few extra numbers for the Profile screen
    // (questions answered, correct answers, day streak, recent activity).
    // Does not read or affect XP/coins/campaign/achievement state above.
    recordCompletedQuiz(res);

    const playerLevel = levelForXp(
      progressUpdate.progress.totalXp
    ).level;

    const unlocked = checkAchievements({
      correct: res.correct,
      total: res.total,
      bestStreak: res.bestStreak,
      difficulty: res.difficulty,
      lang,
      fastAnswers: res.fastAnswers,
      playerLevel,
      totalQuizzesCompleted:
        progressUpdate.progress.quizzesCompleted,
    });

    setNewBadges(unlocked);
    setResult(res);

    // Mission 20 — heavy haptic reserved for a genuinely major moment (a
    // brand-new achievement badge), separate from QuizCard's own medium
    // haptic on every level finish. Purely decorative — reads the same
    // `unlocked` array already computed above, writes nothing.
    if (unlocked.length > 0) hapticHeavy();

    if (hasPassedLevel(res.correct, res.total)) {
      setCampaignProgress(
        unlockNextCampaignLevel(
          res.categoryId,
          res.level
        )
      );
    } else {
      setCampaignProgress(loadCampaignProgress());
    }

    setStage("result");

    const percentage = res.total
      ? Math.round((res.correct / res.total) * 100)
      : 0;

    if (percentage >= 70) {
      setConfettiActive(true);

      window.setTimeout(() => {
        setConfettiActive(false);
      }, 4200);
    }
  }

  function handleRestart() {
    if (categoryId) {
      setStage("quiz");
      setMobileGameActive(true);
      scrollTo(gameRef);
    }
  }

  function handleNextLevel() {
    if (
      !categoryId ||
      !result ||
      !hasPassedLevel(result.correct, result.total)
    ) {
      return;
    }

    setGameLevel((level) =>
      Math.min(MAX_GAME_LEVEL, level + 1)
    );
    setStage("quiz");
    setMobileGameActive(true);
    scrollTo(gameRef);
  }

  function handleSelectCampaignLevel(level: number) {
    setGameLevel(level);
    setStage("quiz");
    setMobileGameActive(true);
    scrollTo(gameRef);
  }

  function handleLeaderboard() {
    setStage("leaderboard");
    scrollTo(gameRef);
  }

  function handleProfile() {
    setStage("profile");
    scrollTo(gameRef);
  }

  function handleBible() {
    setStage("categories");
    scrollTo(bibleRef);
  }

  function handleChurch() {
    setStage("categories");
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileFeature("church");
      scrollTo(mobileFeatureRef);
      return;
    }
    scrollTo(churchRef);
  }

  const nativeGameplay = isNativeApp && stage === "quiz" && mobileGameActive;
  // Mission 37B — the native Home dashboard (after onboarding).
  const nativeHome = isNativeApp && stage === "categories" && showOnboarding === false;
  // Mission 37 — the native Home screen shows compact footer links instead.
  const hideSiteFooter = nativeGameplay || (isNativeApp && stage === "categories");

  return (
    <main
      id="main-content"
      className={nativeGameplay ? "w-full md:min-h-screen" : nativeHome ? "w-full" : "min-h-screen w-full"}
      style={{
        background:
          "linear-gradient(165deg,#080d22 0%,#171034 45%,#080d22 100%)",
        // Mission 37B — native Home: <body> already adds the home-indicator
        // inset below <main> (globals.css), so fill the screen minus it.
        ...(nativeHome && { minHeight: "calc(100dvh - env(safe-area-inset-bottom))" }),
      }}
    >
      <Confetti active={confettiActive} />

      <div className={nativeGameplay ? "contents max-md:hidden" : "contents"}>
      <Header
        onHome={handleStart}
        onCategories={() => {
          setStage("categories");
          scrollTo(gameRef);
        }}
        onBible={handleBible}
        onChurch={handleChurch}
        onLeaderboard={handleLeaderboard}
        onProfile={handleProfile}
        stage={stage}
        compactMobile={nativeHome}
      />
      </div>

      <div className="hidden md:block">
      <Hero
        onStart={handleStart}
        onLeaderboard={handleLeaderboard}
      />

      <DailyVerseBanner onExplore={handleBible} />

      <div ref={gameRef} />

      <AnimatePresence mode="wait">
        {stage === "categories" && (
          <motion.div
            key="categories"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PlayCards
              onSinglePlayer={handlePlaySingle}
              onDailyChallenge={handleDailyChallenge}
              onChurchMode={handleChurch}
            />

            <BattleLauncher onStart={handleBattleSetup} />

            <ContinuePlaying
              progress={campaignProgress}
              onContinue={handleContinueCategory}
            />

            <LeaderboardPreview
              entries={entries}
              onViewAll={handleLeaderboard}
            />

            <div ref={challengesRef}>
              {SHOW_DAILY_CHALLENGE && <ChallengesStrip />}
            </div>

            <div ref={categoriesRef}>
              <CategoryGrid onSelect={handleSelectCategory} />
            </div>

            <div ref={bibleRef}>
              <BibleLearningSection />
            </div>

            {SHOW_CHURCH_MODE && (
              <div ref={churchRef}>
                <ChurchModeSection />
              </div>
            )}
          </motion.div>
        )}

        {stage === "quiz" && categoryId && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <CampaignMap
              categoryId={categoryId}
              activeLevel={gameLevel}
              progress={campaignProgress}
              onSelectLevel={handleSelectCampaignLevel}
            />

            <QuizCard
              key={`${lang}-${categoryId}-${gameLevel}`}
              categoryId={categoryId}
              difficulty={difficultyForLevel(gameLevel)}
              level={gameLevel}
              onFinish={handleFinish}
              onExit={() => setStage("categories")}
            />
          </motion.div>
        )}

        {stage === "result" && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ResultCard
              result={result}
              newBadges={newBadges}
              onRestart={handleRestart}
              onNextLevel={handleNextLevel}
              canNextLevel={
                hasPassedLevel(
                  result.correct,
                  result.total
                ) && gameLevel < MAX_GAME_LEVEL
              }
              onCategories={() =>
                setStage("categories")
              }
              onLeaderboard={handleLeaderboard}
            />
          </motion.div>
        )}

        {stage === "leaderboard" && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Leaderboard entries={entries} />
          </motion.div>
        )}

        {stage === "profile" && (
          <motion.div
            key="profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ProfilePage
              onCategories={() => {
                setStage("categories");
                scrollTo(gameRef);
              }}
              onLeaderboard={handleLeaderboard}
            />
          </motion.div>
        )}

      </AnimatePresence>
      </div>

      <div className="md:hidden">
      {/* Mission 21 — first-launch onboarding takes over the mobile screen
          entirely (its own fixed full-bleed overlay) until the user
          finishes or skips it; the normal Home/Result/Leaderboard/Profile/
          quiz stages below are only rendered once showOnboarding is known
          to be false, so onboarding and Home never render on top of each
          other. showOnboarding stays `null` ("not checked yet") for one
          tick after mount, during which neither renders — see the
          useEffect near the top of this component for why. */}
      {showOnboarding && (
        <MobileOnboarding
          onComplete={() => setShowOnboarding(false)}
          initialDisplayName={!isGuest ? user?.displayName : undefined}
        />
      )}

      {showOnboarding === false && (
      <>
      {/* Mission 20 — a shared fade transition (250ms, matching the "quiz"
          stage's own AnimatePresence below) between the four non-gameplay
          mobile stages (Home/Result/Leaderboard/Profile). "quiz" keeps its
          own dedicated AnimatePresence untouched — it already has its own
          campaign-list <-> gameplay transition and must never be pooled
          with these under one mode="wait", since gameplay's mount/unmount
          timing (haptics, timers starting) is unrelated to this fade. */}
      <AnimatePresence mode="wait">
        {stage === "categories" && (
          <motion.div
            key="mobile-categories"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
          <MobileAppShell fitNativeScreen={nativeHome}>
            <MobileHomeDashboard
              displayName={user?.displayName ?? t.common.guest}
              isGuest={isGuest}
              level={levelForXp(mobileProgress.totalXp).level}
              progressPct={levelForXp(mobileProgress.totalXp).progressPct}
              xpIntoLevel={levelForXp(mobileProgress.totalXp).xpIntoLevel}
              xpForNextLevel={levelForXp(mobileProgress.totalXp).xpForNextLevel}
              totalXp={mobileProgress.totalXp}
              streak={mobileStats?.currentDayStreak ?? 0}
              stats={mobileStats}
              onDailyChallenge={handleDailyChallenge}
              onLiveBattle={handleBattleSetup}
              onChurchMode={handleChurch}
              compact={isNativeApp}
            />
            {mobileFeature && (
              <div ref={mobileFeatureRef} data-mobile-feature={mobileFeature}>
                {mobileFeature === "daily"
                  ? SHOW_DAILY_CHALLENGE && <ChallengesStrip />
                  : SHOW_CHURCH_MODE && <ChurchModeSection />}
              </div>
            )}
            {isNativeApp && <MobileHomeFooterLinks />}
          </MobileAppShell>
          </motion.div>
        )}

        {stage === "result" && result && (
          <motion.div
            key="mobile-result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <MobileLevelComplete
              result={result}
              newBadges={newBadges}
              onRestart={handleRestart}
              onNextLevel={handleNextLevel}
              canNextLevel={hasPassedLevel(result.correct, result.total) && gameLevel < MAX_GAME_LEVEL}
              onCategories={() => {
                setStage("categories");
                setMobileGameActive(false);
              }}
              onLeaderboard={handleLeaderboard}
            />
          </motion.div>
        )}

        {stage === "leaderboard" && (
          <motion.div
            key="mobile-leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Leaderboard entries={entries} />
            <MobileBottomNav />
          </motion.div>
        )}

        {stage === "profile" && (
          <motion.div
            key="mobile-profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ProfilePage
              onCategories={() => {
                setStage("categories");
                scrollTo(gameRef);
              }}
              onLeaderboard={handleLeaderboard}
            />
            <MobileBottomNav />
          </motion.div>
        )}
      </AnimatePresence>

        {stage === "quiz" && categoryId && (
          <AnimatePresence mode="wait">
            {!mobileGameActive ? (
              <motion.div
                key="campaign"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <MobileCampaignJourney
                  categoryId={categoryId}
                  activeLevel={gameLevel}
                  progress={campaignProgress}
                  onSelectLevel={handleSelectCampaignLevel}
                />
              </motion.div>
            ) : (
              <motion.div
                key="gameplay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <QuizCard
                  key={`${lang}-${categoryId}-${gameLevel}-mobile`}
                  categoryId={categoryId}
                  difficulty={difficultyForLevel(gameLevel)}
                  level={gameLevel}
                  onFinish={handleFinish}
                  onExit={() => {
                    setStage("categories");
                    setMobileGameActive(false);
                  }}
                  variant="mobile"
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </>
      )}
      </div>

      <LanguageModal
        open={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onContinue={handleLanguageContinue}
      />

      <div className={hideSiteFooter ? "contents max-md:hidden" : "contents"}>
        <Footer />
      </div>
    </main>
  );
}
