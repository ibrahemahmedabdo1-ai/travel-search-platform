import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getProviderStatuses } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

const categories = new Set([
  "stays", "flights", "cars", "activities", "transfers",
  "esim", "storage", "insurance", "tours", "bikes", "rail", "bus",
]);

type SearchBody = {
  category?: string;
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  travellers?: number;
  filters?: Record<string, unknown>;
};

function validDate(value?: string) {
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export async function POST(request: NextRequest) {
  let body: SearchBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const category = body.category ?? "stays";
  const destination = body.destination?.trim();
  const origin = body.origin?.trim() || null;
  const travellers = Number(body.travellers ?? 1);

  if (!categories.has(category)) {
    return NextResponse.json({ error: "Unsupported travel category" }, { status: 400 });
  }
  if (!destination || destination.length > 180) {
    return NextResponse.json({ error: "A destination is required (max 180 characters)" }, { status: 400 });
  }
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > 20) {
    return NextResponse.json({ error: "Travellers must be between 1 and 20" }, { status: 400 });
  }

  try {
    const sql = getDb();
    const [session] = await sql`
      insert into search_sessions
        (category, origin, destination, departure_date, return_date, travellers, filters)
      values
        (${category}, ${origin}, ${destination}, ${validDate(body.departureDate)},
         ${validDate(body.returnDate)}, ${travellers}, ${JSON.stringify(body.filters ?? {})}::jsonb)
      returning id, category, origin, destination, departure_date, return_date, travellers, filters, created_at
    `;

    const offers = await sql`
      select id, partner_id, external_offer_id, category, destination, title,
             price, currency, deeplink, availability_status, expires_at, fetched_at
      from offer_cache
      where category = ${category}
        and lower(coalesce(destination, '')) = lower(${destination})
        and availability_status = 'available'
        and (expires_at is null or expires_at > now())
      order by price asc nulls last, fetched_at desc
      limit 100
    `;

    return NextResponse.json({
      search: session,
      offers,
      source: "verified_offer_cache",
      liveProviderSearch: false,
      providers: getProviderStatuses().filter((provider) => category === "stays" ? provider.id === "hotelbeds" || provider.id === "nuitee" : provider.id === "travelpayouts"),
      message: offers.length
        ? "Showing verified offers currently available in the Loma Travel verified-offer cache."
        : "No verified offers are available yet for this search. Provider API/feed connections are required; no sample prices are shown.",
    }, { status: 201 });
  } catch (error) {
    console.error("Loma Travel search failed", error);
    return NextResponse.json({ error: "Search could not be saved. Please try again." }, { status: 503 });
  }
}

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId");
  if (!sessionId || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return NextResponse.json({ error: "A valid sessionId is required" }, { status: 400 });
  }

  try {
    const sql = getDb();
    const [session] = await sql`
      select id, category, origin, destination, departure_date, return_date, travellers, filters, created_at
      from search_sessions where id = ${sessionId}::uuid
    `;
    if (!session) return NextResponse.json({ error: "Search session not found" }, { status: 404 });

    const offers = await sql`
      select id, partner_id, external_offer_id, category, destination, title,
             price, currency, deeplink, availability_status, expires_at, fetched_at
      from offer_cache
      where category = ${session.category}
        and lower(coalesce(destination, '')) = lower(${session.destination})
        and availability_status = 'available'
        and (expires_at is null or expires_at > now())
      order by price asc nulls last, fetched_at desc
      limit 100
    `;
    return NextResponse.json({ search: session, offers, source: "verified_offer_cache", liveProviderSearch: false, providers: getProviderStatuses().filter((provider) => session.category === "stays" ? provider.id === "hotelbeds" || provider.id === "nuitee" : provider.id === "travelpayouts") });
  } catch (error) {
    console.error("Loma Travel search retrieval failed", error);
    return NextResponse.json({ error: "Search results are temporarily unavailable" }, { status: 503 });
  }
}
