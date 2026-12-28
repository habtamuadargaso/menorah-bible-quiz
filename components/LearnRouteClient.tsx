"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import CategoryGrid from "@/components/CategoryGrid";
import BibleLearningSection from "@/components/BibleLearningSection";
import MobileBibleLearning from "@/components/learn/MobileBibleLearning";
import MobileBottomNav from "@/components/mobile/MobileBottomNav";
import type { CategoryId } from "@/lib/categories";

export default function LearnRouteClient({ verseDateIso }: { verseDateIso: string }) {
  const { t } = useLanguage();
  const router = useRouter();

  function handleSelectCategory(id: CategoryId) {
    router.push(`/?category=${id}`);
  }

  return (
    <main
      id="main-content"
      className="min-h-screen w-full pb-20 max-md:relative md:pb-0"
      style={{ background: "linear-gradient(165deg,#080d22 0%,#171034 45%,#080d22 100%)" }}
    >
      {/* Mission 37F — on phones the back link is a gold arrow over the emblem row
          (label kept for screen readers); desktop is unchanged. */}
      <div className="mx-auto max-w-6xl px-5 pt-5 max-md:absolute max-md:start-0 max-md:top-0 max-md:z-10 max-md:px-2 max-md:pt-2">
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-[#c6cbd6] outline-none transition-colors hover:text-gold-500 focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 max-md:justify-center max-md:text-gold-400"
        >
          <span aria-hidden className="inline-block max-md:text-[26px] max-md:leading-none rtl:-scale-x-100">←</span>
          <span className="max-md:sr-only">{t.nav.home}</span>
        </Link>
      </div>
      <div aria-hidden className="h-3 md:hidden" />

      <CategoryGrid onSelect={handleSelectCategory} />
      {/* Mission 37G — phones get the illustrated Bible Learning layout; desktop keeps BibleLearningSection. */}
      <MobileBibleLearning verseDateIso={verseDateIso} className="md:hidden" />
      <div className="max-md:hidden">
        <BibleLearningSection verseDateIso={verseDateIso} />
      </div>
      <MobileBottomNav />
    </main>
  );
}
