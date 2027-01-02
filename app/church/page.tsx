import type { Metadata } from "next";
import ChurchModeSection from "@/components/ChurchModeSection";

export const metadata: Metadata = {
  title: "Church Mode",
  alternates: { canonical: "/church" },
  description: "Host a shared-screen Bible quiz for church groups, Bible studies, and gatherings.",
};

// Full-screen Church Mode. The Home link and the site footer now live inside
// ChurchModeSection's welcome screen, so Host Settings, the lobby, the match
// and the results each fill the screen on their own.
export default function ChurchModePage() {
  return (
    <main
      id="main-content"
      className="min-h-screen w-full"
      style={{ background: "linear-gradient(165deg,#080d22 0%,#171034 45%,#080d22 100%)" }}
    >
      <ChurchModeSection />
    </main>
  );
}
