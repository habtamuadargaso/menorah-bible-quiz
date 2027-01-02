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
      style={{ background: "radial-gradient(120% 60% at 50% 0%,#10233B 0%,#071224 60%), #071224" }}
    >
      <ChurchModeSection />
    </main>
  );
}
