import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const term = (request.nextUrl.searchParams.get("term") || "").trim();
  const locale = (request.nextUrl.searchParams.get("locale") || "en").slice(0, 5);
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
    const places = Array.isArray(data) ? data.slice(0, 10) : [];
    return NextResponse.json({ places }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    return NextResponse.json({ error: "Could not load airport suggestions." }, { status: 502 });
  }
}
