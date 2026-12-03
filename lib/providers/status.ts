export type ProviderState = "connected" | "needs_credentials" | "not_configured";

type ProviderDefinition = {
  id: string;
  name: string;
  category: string[];
  requiredEnv: string[];
  setupUrl: string;
  docsUrl: string;
  mode: "live_api" | "affiliate_api" | "cached_data";
  access: "partner_approval" | "account_credentials" | "affiliate_program";
};

const definitions: ProviderDefinition[] = [
  {
    id: "travelpayouts",
    name: "Travelpayouts Partner Links",
    category: ["flights", "activities", "transfers", "cars", "esim", "storage", "insurance", "tours", "bikes"],
    requiredEnv: ["TRAVELPAYOUTS_API_TOKEN"],
    setupUrl: "https://app.travelpayouts.com/",
    docsUrl: "https://support.travelpayouts.com/hc/en-us/categories/200358578-For-developers-API-and-data-",
    mode: "affiliate_api",
    access: "account_credentials",
  },
  {
    id: "aviasales",
    name: "Aviasales Flight Data",
    category: ["flights"],
    requiredEnv: ["TRAVELPAYOUTS_API_TOKEN"],
    setupUrl: "https://app.travelpayouts.com/",
    docsUrl: "https://support.travelpayouts.com/hc/en-us/articles/20384016664594-Brands-that-provide-access-to-APIs-and-data-feeds-for-Travelpayouts-partners",
    mode: "cached_data",
    access: "partner_approval",
  },
  {
    id: "intui",
    name: "intui.travel Transfers",
    category: ["transfers"],
    requiredEnv: ["INTUI_API_TOKEN"],
    setupUrl: "https://app.travelpayouts.com/",
    docsUrl: "https://support.travelpayouts.com/hc/en-us/articles/20384016664594-Brands-that-provide-access-to-APIs-and-data-feeds-for-Travelpayouts-partners",
    mode: "live_api",
    access: "account_credentials",
  },
  {
    id: "hotelbeds",
    name: "Hotelbeds",
    category: ["stays"],
    requiredEnv: ["HOTELBEDS_API_KEY", "HOTELBEDS_API_SECRET"],
    setupUrl: "https://developer.hotelbeds.com/register/",
    docsUrl: "https://developer.hotelbeds.com/documentation/",
    mode: "live_api",
    access: "partner_approval",
  },
  {
    id: "nuitee",
    name: "Nuitée Connect",
    category: ["stays"],
    requiredEnv: ["NUITEE_API_KEY"],
    setupUrl: "https://connect.nuitee.com/",
    docsUrl: "https://connect.nuitee.com/",
    mode: "live_api",
    access: "account_credentials",
  },
  {
    id: "booking-demand",
    name: "Booking.com Demand API",
    category: ["stays", "cars", "activities", "transfers"],
    requiredEnv: ["BOOKING_AFFILIATE_ID", "BOOKING_API_TOKEN"],
    setupUrl: "https://developers.booking.com/",
    docsUrl: "https://developers.booking.com/demand/docs",
    mode: "live_api",
    access: "partner_approval",
  },
  {
    id: "expedia-rapid",
    name: "Expedia Group Rapid",
    category: ["stays", "cars", "activities", "flights"],
    requiredEnv: ["EXPEDIA_API_KEY", "EXPEDIA_SHARED_SECRET"],
    setupUrl: "https://developers.expediagroup.com/",
    docsUrl: "https://developers.expediagroup.com/docs/api",
    mode: "live_api",
    access: "partner_approval",
  },
  {
    id: "viator",
    name: "Viator Affiliate API",
    category: ["activities", "tours"],
    requiredEnv: ["VIATOR_API_KEY"],
    setupUrl: "https://partnerresources.viator.com/",
    docsUrl: "https://partnerresources.viator.com/travel-commerce/affiliate/",
    mode: "affiliate_api",
    access: "partner_approval",
  },
  {
    id: "airalo",
    name: "Airalo Partner API",
    category: ["esim"],
    requiredEnv: ["AIRALO_CLIENT_ID", "AIRALO_CLIENT_SECRET"],
    setupUrl: "https://partners.airalo.com/",
    docsUrl: "https://developers.partners.airalo.com/",
    mode: "live_api",
    access: "partner_approval",
  },
  {
    id: "omio",
    name: "Omio Partner Search API",
    category: ["trains", "buses", "flights"],
    requiredEnv: ["OMIO_API_TOKEN"],
    setupUrl: "https://www.omio.com/affiliate",
    docsUrl: "https://www.omio.com/affiliate",
    mode: "affiliate_api",
    access: "partner_approval",
  },
];

export function getProviderStatuses() {
  return definitions.map((provider) => {
    const missing = provider.requiredEnv.filter((key) => !process.env[key]?.trim());
    const configured = missing.length === 0;
    return {
      id: provider.id,
      name: provider.name,
      categories: provider.category,
      mode: provider.mode,
      access: provider.access,
      state: configured ? "connected" as const : "needs_credentials" as const,
      configured,
      verified: false,
      verification: "not_tested" as const,
      missingCredentials: missing,
      setupUrl: provider.setupUrl,
      docsUrl: provider.docsUrl,
    };
  });
}
