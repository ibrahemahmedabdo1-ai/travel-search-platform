export type ProviderState = "connected" | "needs_credentials" | "not_configured";

type ProviderDefinition = {
  id: string;
  name: string;
  category: string[];
  requiredEnv: string[];
  setupUrl: string;
  mode: "live_api" | "affiliate_api";
};

const definitions: ProviderDefinition[] = [
  {
    id: "travelpayouts",
    name: "Travelpayouts",
    category: ["flights", "activities", "transfers", "cars", "esim", "storage", "insurance", "tours", "bikes"],
    requiredEnv: ["TRAVELPAYOUTS_API_TOKEN"],
    setupUrl: "https://app.travelpayouts.com/",
    mode: "affiliate_api",
  },
  {
    id: "intui",
    name: "intui.travel",
    category: ["transfers"],
    requiredEnv: ["INTUI_API_TOKEN"],
    setupUrl: "https://app.travelpayouts.com/",
    mode: "live_api",
  },
  {
    id: "hotelbeds",
    name: "Hotelbeds",
    category: ["stays"],
    requiredEnv: ["HOTELBEDS_API_KEY", "HOTELBEDS_API_SECRET"],
    setupUrl: "https://developer.hotelbeds.com/register/",
    mode: "live_api",
  },
  {
    id: "nuitee",
    name: "Nuitée Connect",
    category: ["stays"],
    requiredEnv: ["NUITEE_API_KEY"],
    setupUrl: "https://connect.nuitee.com/",
    mode: "live_api",
  },
];

export function getProviderStatuses() {
  return definitions.map((provider) => {
    const missing = provider.requiredEnv.filter((key) => !process.env[key]?.trim());
    const connected = missing.length === 0;
    return {
      id: provider.id,
      name: provider.name,
      categories: provider.category,
      mode: provider.mode,
      state: connected ? "connected" as const : "needs_credentials" as const,
      configured: connected,
      missingCredentials: missing,
      setupUrl: provider.setupUrl,
    };
  });
}
