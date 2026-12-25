import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rateLimit";
import { isPlayerLanguage } from "@/lib/i18n/locales";
import { computeLanguagePlayability } from "@/lib/questions/playabilityServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mission 37D — GET /api/languages/playability?lang=xx
 * Read-only: which Solo rounds (category × level) the loader can actually
 * serve in one language. Feeds the Learn screen's "levels ready" counter.
 */
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, "languages-playability", 60, 60_000);
  if (!rate.allowed) return rateLimitResponse(rate);

  const lang = request.nextUrl.searchParams.get("lang") ?? "";
  if (!isPlayerLanguage(lang)) {
    return NextResponse.json({ error: "Unknown language." }, { status: 400 });
  }

  try {
    const playability = await computeLanguagePlayability(lang);
    return NextResponse.json(playability, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to compute playability.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
