"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

// Mission 37D — the keyboard/screen-reader "skip to content" link, localized.
// Moved here from app/layout.tsx (a server component outside
// LanguageProvider); same target, same .skip-to-content styles.
export default function SkipToContent() {
  const { t } = useLanguage();
  return (
    <a href="#main-content" className="skip-to-content">
      {t.common.skipToContent}
    </a>
  );
}
