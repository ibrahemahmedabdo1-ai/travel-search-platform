import { NextResponse } from "next/server";
import { getProviderStatuses } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const providers = getProviderStatuses();
  return NextResponse.json({
    providers,
    liveHotelSearchReady: providers
      .filter((provider) => provider.id === "hotelbeds" || provider.id === "nuitee")
      .some((provider) => provider.configured),
    affiliateApiReady: providers.some((provider) => provider.id === "travelpayouts" && provider.configured),
    note: "Credentials are checked server-side. Secret values are never returned.",
  });
}
