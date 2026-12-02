import { NextRequest, NextResponse } from "next/server";
import { affiliatePartners, affiliateTracking } from "@/lib/affiliate-partners";

export const dynamic = "force-dynamic";

const hosts: Record<string, string[]> = {
  Aviasales: ["aviasales.com", "aviasales.ru", "aviasales.ge"],
  Klook: ["klook.com"],
  Tiqets: ["tiqets.com"],
  KKday: ["kkday.com"],
  WeGoTrip: ["wegotrip.com"],
  "Go City": ["gocity.com"],
  "Welcome Pickups": ["welcomepickups.com"],
  GetTransfer: ["gettransfer.com"],
  Kiwitaxi: ["kiwitaxi.com"],
  "intui.travel": ["intui.travel"],
  Localrent: ["localrent.com"],
  GetRentacar: ["getrentacar.com"],
  EconomyBookings: ["economybookings.com"],
  QEEQ: ["qeeq.com"],
  "Auto Europe": ["autoeurope.com", "autoeurope.eu"],
  BikesBooking: ["bikesbooking.com"],
  Yesim: ["yesim.tech", "yesim.app"],
  Airalo: ["airalo.com"],
  Drimsim: ["drimsim.com"],
  Saily: ["saily.com"],
  "Radical Storage": ["radicalstorage.com"],
  Compensair: ["compensair.com"],
};

function hostAllowed(hostname: string, allowed: string[]) {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return allowed.some((domain) => host === domain || host.endsWith("." + domain));
}

export async function POST(request: NextRequest) {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN?.trim();
  if (!token) {
    return NextResponse.json({ error: "Travelpayouts API token is not configured on the server." }, { status: 503 });
  }

  let body: { partner?: string; url?: string; subId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const partner = affiliatePartners.find((item) => item.name === body.partner);
  if (!partner || !partner.shortUrl) {
    return NextResponse.json({ error: "Unknown partner or affiliate link is not configured." }, { status: 404 });
  }

  let destination: URL;
  try {
    destination = new URL(body.url || "");
  } catch {
    return NextResponse.json({ error: "A valid partner destination URL is required." }, { status: 400 });
  }
  if (destination.protocol !== "https:" || !hostAllowed(destination.hostname, hosts[partner.name] || [])) {
    return NextResponse.json({ error: "The destination domain does not match the selected partner." }, { status: 400 });
  }

  const subId = typeof body.subId === "string" ? body.subId.trim().slice(0, 80) : "";
  if (subId && !/^[a-zA-Z0-9._-]+$/.test(subId)) {
    return NextResponse.json({ error: "subId may contain only letters, numbers, dots, underscores and hyphens." }, { status: 400 });
  }

  const trs = Number(process.env.TRAVELPAYOUTS_TRS_ID || affiliateTracking.trs);
  const marker = Number(process.env.TRAVELPAYOUTS_MARKER || affiliateTracking.marker);
  if (!Number.isSafeInteger(trs) || !Number.isSafeInteger(marker)) {
    return NextResponse.json({ error: "Travelpayouts project identifiers are invalid." }, { status: 503 });
  }

  try {
    const upstream = await fetch("https://api.travelpayouts.com/links/v1/create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Access-Token": token },
      body: JSON.stringify({
        trs,
        marker,
        shorten: true,
        links: [{ url: destination.toString(), ...(subId ? { sub_id: subId } : {}) }],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const payload = await upstream.json();
    const created = payload?.result?.links?.[0];
    if (!upstream.ok || created?.code !== "success" || typeof created?.partner_url !== "string") {
      return NextResponse.json({ error: created?.message || payload?.error || "Travelpayouts could not create this partner link.", providerStatus: upstream.status }, { status: upstream.status >= 500 ? 502 : 422 });
    }
    return NextResponse.json({ ok: true, partner: partner.name, partnerUrl: created.partner_url, source: "travelpayouts_links_api" });
  } catch {
    return NextResponse.json({ error: "Travelpayouts link service is temporarily unavailable." }, { status: 502 });
  }
}
