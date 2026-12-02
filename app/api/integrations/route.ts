import { NextResponse } from "next/server";
import { getProviderStatuses } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = (key: string) => Boolean(process.env[key]?.trim());
  const providers = getProviderStatuses();
  const travelpayouts = env("TRAVELPAYOUTS_API_TOKEN");
  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    integrations: [
      { id: "travelpayouts-links", name: "Travelpayouts Partner Links API", category: "Affiliate tracking", configured: travelpayouts, mode: "affiliate_link_generation", note: "Converts approved partner URLs into tracked affiliate links." },
      { id: "aviasales-data", name: "Aviasales Flight Data API", category: "Flights", configured: travelpayouts, mode: "cached_data", note: "Cached price insights only; not real-time flight inventory." },
      { id: "intui", name: "intui.travel Transfers API", category: "Transfers", configured: env("INTUI_API_TOKEN"), mode: "live_api", note: "Requires the API credentials supplied for the intui.travel partner integration." },
      { id: "hotelbeds", name: "Hotelbeds", category: "Stays", configured: env("HOTELBEDS_API_KEY") && env("HOTELBEDS_API_SECRET"), mode: "live_api", note: "Independent hotel supplier; credentials and production approval required." },
      { id: "nuitee", name: "Nuitée Connect", category: "Stays", configured: env("NUITEE_API_KEY"), mode: "live_api", note: "Independent hotel supplier; credentials and production approval required." },
    ],
    partnerFeeds: [
      { name: "Tiqets", mode: "data_feed", configured: env("TIQETS_FEED_URL") },
      { name: "WeGoTrip", mode: "partner_api", configured: env("WEGOTRIP_API_TOKEN") },
      { name: "Viator", mode: "data_feed", configured: env("VIATOR_FEED_URL") },
      { name: "Airalo", mode: "data_feed", configured: env("AIRALO_FEED_URL") },
      { name: "Omio", mode: "destination_data_files", configured: env("OMIO_DATA_URL") },
    ],
    note: "Readiness only. A configured credential does not mean a supplier has approved production traffic; each integration must be tested and approved.",
  });
}
