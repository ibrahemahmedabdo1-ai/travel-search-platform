import { NextResponse } from "next/server";
import { getProviderStatuses } from "@/lib/providers/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const providers = getProviderStatuses();
  const configuredCount = providers.filter((provider) => provider.configured).length;

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    integrations: providers.map((provider) => ({
      id: provider.id,
      name: provider.name,
      category: provider.categories.join(", "),
      configured: provider.configured,
      verified: provider.verified,
      verification: provider.verification,
      mode: provider.mode,
      access: provider.access,
      missingCredentials: provider.missingCredentials,
      setupUrl: provider.setupUrl,
      docsUrl: provider.docsUrl,
      note: provider.configured
        ? "Credentials are present. The live API has not yet passed a connection test."
        : "Partner access and real credentials are required. Add credentials in the server environment; never paste secrets into the website.",
    })),
    partnerFeeds: [
      { name: "Tiqets", mode: "data_feed", configured: Boolean(process.env.TIQETS_FEED_URL?.trim()), note: "Partner feed access; not a direct booking API." },
      { name: "WeGoTrip", mode: "partner_api", configured: Boolean(process.env.WEGOTRIP_API_TOKEN?.trim()), note: "Partner API access is subject to program terms." },
      { name: "Viator feed", mode: "data_feed", configured: Boolean(process.env.VIATOR_FEED_URL?.trim()), note: "Use the Viator API key integration for API access." },
      { name: "Airalo feed", mode: "data_feed", configured: Boolean(process.env.AIRALO_FEED_URL?.trim()), note: "Use Airalo Partner API for live eSIM orders and management." },
      { name: "Omio data", mode: "destination_data_files", configured: Boolean(process.env.OMIO_DATA_URL?.trim()), note: "Affiliate data feed; Search API access requires partner approval." },
    ],
    summary: {
      total: providers.length,
      credentialsConfigured: configuredCount,
      apiVerified: 0,
    },
    note: "Configured means required environment variables exist only. No provider is labelled verified until a real authenticated API health/search request succeeds. Affiliate links and static partner feeds are not live inventory.",
  });
}
