"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import MobileBottomNav from "./MobileBottomNav";
import MobileAmbientGlow from "./MobileAmbientGlow";

// Mission 15 — layout shell for the new mobile home dashboard only. Not a
// replacement for components/Providers.tsx (LanguageProvider/AuthProvider/
// NativeAppBootstrap stay exactly where they are in app/layout.tsx); this
// just gives new mobile-only screens a min-h-[100dvh] frame plus the bottom
// nav, with room at the bottom for the nav's own safe-area padding.
//
// Mission 37B — `fitNativeScreen` (native Home only, set by app/page.tsx;
// the website never passes it). The default frame is min-h-[100dvh] below
// the site header, plus pb-20, plus the native body's home-indicator
// padding (globals.css), so the page always scrolled by roughly header +
// inset even when the dashboard fit. In fit mode the shell is only as tall
// as its content, and its bottom padding is the bottom nav's measured
// height minus the body's safe-area padding — that inset is already part
// of the nav's height and already in the document via <body>, so it is
// counted exactly once. app/page.tsx gives <main> a matching
// calc(100dvh - inset) minimum so the background still fills the screen.
// Taller content still scrolls naturally; nothing is clipped.
const NAV_RESERVE_FALLBACK = "calc(64px + max(env(safe-area-inset-bottom), 8px) - env(safe-area-inset-bottom))";

export default function MobileAppShell({
  children,
  hideBottomNav,
  fitNativeScreen = false,
}: {
  children: ReactNode;
  hideBottomNav?: boolean;
  fitNativeScreen?: boolean;
}) {
  const navSlotRef = useRef<HTMLDivElement>(null);
  const [navReserve, setNavReserve] = useState<number | null>(null);
  const measureNav = fitNativeScreen && !hideBottomNav;

  useEffect(() => {
    if (!measureNav) return;
    const nav = navSlotRef.current?.firstElementChild;
    if (!nav) return;
    const update = () => {
      const bodyInset = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
      setNavReserve(Math.max(0, Math.ceil(nav.getBoundingClientRect().height - bodyInset)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [measureNav]);

  if (fitNativeScreen) {
    return (
      <div
        className="relative flex w-full flex-col md:hidden"
        style={hideBottomNav ? undefined : { paddingBottom: navReserve === null ? NAV_RESERVE_FALLBACK : `${navReserve}px` }}
      >
        <MobileAmbientGlow />
        <div className="relative flex-1">{children}</div>
        {!hideBottomNav && <div ref={navSlotRef}><MobileBottomNav /></div>}
      </div>
    );
  }

  return (
    <div className={`relative flex min-h-[100dvh] w-full flex-col md:hidden ${hideBottomNav ? "" : "pb-20"}`}>
      <MobileAmbientGlow />
      <div className="relative flex-1">{children}</div>
      {!hideBottomNav && <MobileBottomNav />}
    </div>
  );
}
