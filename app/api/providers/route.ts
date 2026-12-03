import { NextResponse } from "next/server";
import { getProviderStatuses } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const providers = getProviderStatuses();
  const hotelProviders = providers.filter((provider) =>
    ["hotelbeds", "nuitee", "booking-demand", "expedia-rapid"].includes(provider.id)
  );
  return NextResponse.json({
    providers,
    liveHotelSearchReady: hotelProviders.some((provider) => provider.configured && provider.verified),
    affiliateApiReady: providers.some((provider) =>
      ["travelpayouts", "aviasales", "viator", "omio"].includes(provider.id) && provider.configured && provider.verified
    ),
    credentialsConfigured: providers.filter((provider) => provider.configured).length,
    verifiedProviders: providers.filter((provider) => provider.verified).length,
    note: "Credentials are checked server-side. A configured credential is not a verified live integration. Provider health checks are required before enabling live inventory or checkout.",
  });
}
