import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const allowedLocales = new Set(["en", "ar", "ru", "de", "fr", "es", "it", "pt", "zh"]);

export async function GET(request: NextRequest) {
  const term = (request.nextUrl.searchParams.get("term") || "").trim();
  const requestedLocale = (request.nextUrl.searchParams.get("locale") || "en").slice(0, 2).toLowerCase();
  const locale = allowedLocales.has(requestedLocale) ? requestedLocale : "en";

  if (term.length < 2 || term.length > 80) {
    return NextResponse.json({ places: [] });
  }

  const url = new URL("https://autocomplete.travelpayouts.com/places2");
  url.searchParams.set("term", term);
  url.searchParams.set("locale", locale);
  url.searchParams.append("types[]", "airport");
  url.searchParams.append("types[]", "city");

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "Airport suggestions are temporarily unavailable." }, { status: 502 });
    }
    const data: unknown = await response.json();
    const places = Array.isArray(data)
      ? data.filter((place: any) =>
          place && typeof place.code === "string" && /^[A-Z]{3}$/.test(place.code) &&
          typeof place.name === "string" && ["airport", "city"].includes(place.type)
        ).slice(0, 10)
      : [];

    return NextResponse.json({ places }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    return NextResponse.json({ error: "Could not load airport suggestions." }, { status: 502 });
  }
}
