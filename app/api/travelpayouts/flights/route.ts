import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type FlightPrice = {
  departure_at?: string;
  value?: number;
  trip_duration?: number;
  ticket_link?: string;
};

function getTicketCurrency(ticketLink: string): string | null {
  try {
    const url = new URL(ticketLink, "https://www.aviasales.com");
    const currency = url.searchParams.get("expected_price_currency")?.trim().toUpperCase();
    return currency && /^[A-Z]{3}$/.test(currency) ? currency : null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim();
  if (!token) {
    return NextResponse.json({ error: "Travelpayouts API token is not configured on the server.", liveSearch: false }, { status: 503 });
  }

  let body: { origin?: string; destination?: string; month?: string; limit?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const origin = (body.origin || "").trim().toUpperCase();
  const destination = (body.destination || "").trim().toUpperCase();
  const month = (body.month || "").trim();
  const limit = Math.min(10, Math.max(1, Math.floor(Number(body.limit || 5))));

  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || origin === destination) {
    return NextResponse.json({ error: "Enter different three-letter IATA airport or city codes for origin and destination." }, { status: 400 });
  }
  if (!/^\\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ error: "month must use YYYY-MM format." }, { status: 400 });
  }

  const query = `{
    prices_one_way(
      params: {
        origin: "${origin}"
        destination: "${destination}"
        depart_months: "${month}-01"
      }
      paging: { limit: ${limit}, offset: 0 }
      sorting: VALUE_ASC
    ) {
      departure_at
      value
      trip_duration
      ticket_link
    }
  }`;

  try {
    const response = await fetch("https://api.travelpayouts.com/graphql/v1/query", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Access-Token": token },
      body: JSON.stringify({ query }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json();
    if (!response.ok || payload?.errors?.length) {
      return NextResponse.json({ error: "Aviasales flight data could not be retrieved.", details: payload?.errors?.[0]?.message || undefined }, { status: response.status >= 500 ? 502 : 422 });
    }

    const prices: FlightPrice[] = Array.isArray(payload?.data?.prices_one_way) ? payload.data.prices_one_way : [];
    const offers = prices.filter((item) => typeof item.value === "number" && typeof item.ticket_link === "string" && item.ticket_link.startsWith("/")).map((item) => ({
      departureAt: item.departure_at || null,
      price: item.value,
      currency: getTicketCurrency(item.ticket_link!),
      priceType: "cached_reference" as const,
      tripDuration: item.trip_duration ?? null,
      bookingUrl: "https://www.aviasales.com/search" + item.ticket_link,
    }));

    return NextResponse.json({
      offers,
      count: offers.length,
      source: "Aviasales / Travelpayouts Flight Data API",
      dataMode: "cached_search_insights",
      liveSearch: false,
      priceDisclosure: "Prices are cached search insights, not live bookable offers. The original currency is read from the provider's booking link; if it is unavailable, currency is null and must not be guessed.",
      note: "Recheck availability and the final fare with the airline or booking provider before purchase.",
    });
  } catch {
    return NextResponse.json({ error: "Aviasales data service is temporarily unavailable." }, { status: 502 });
  }
}
