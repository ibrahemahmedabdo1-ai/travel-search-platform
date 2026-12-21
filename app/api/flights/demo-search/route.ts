import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MCP_URL = "https://mcp.octotrip.app/flights/mcp";

type JsonRpc = { result?: any; error?: { message?: string; code?: number } };

async function mcpRequest(id: number, method: string, params?: Record<string, unknown>) {
  const response = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) }),
    cache: "no-store",
    signal: AbortSignal.timeout(25000),
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`Flight search provider returned HTTP ${response.status}`);

  // Streamable HTTP may return JSON or Server-Sent Events.
  const dataLines = raw.split(/\r?\n/).filter((line) => line.startsWith("data:"));
  const candidates = dataLines.length
    ? dataLines.map((line) => line.slice(5).trim()).filter(Boolean)
    : [raw.trim()];
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as JsonRpc;
      if (parsed.error) throw new Error(parsed.error.message || "Flight search request failed");
      if (parsed.result !== undefined) return parsed.result;
    } catch (error) {
      if (error instanceof Error && error.message !== "Unexpected end of JSON input" && !error.message.includes("JSON")) {
        throw error;
      }
    }
  }
  throw new Error("Flight search provider returned an unreadable response");
}

function parseToolResult(result: any) {
  if (result?.isError) throw new Error(result.content?.[0]?.text || "Flight search failed");
  if (result?.structuredContent) return result.structuredContent;
  const textBlock = Array.isArray(result?.content)
    ? result.content.find((item: any) => item.type === "text" && typeof item.text === "string")
    : null;
  if (textBlock?.text) {
    try { return JSON.parse(textBlock.text); } catch { throw new Error(textBlock.text.slice(0, 500)); }
  }
  return result;
}

export async function POST(request: NextRequest) {
  let body: {
    origin?: string;
    destination?: string;
    departureDate?: string;
    returnDate?: string;
    adults?: number;
    children?: number;
    infants?: number;
    cabin?: "Y" | "C";
    currency?: string;
    locale?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const origin = (body.origin || "").trim();
  const destination = (body.destination || "").trim();
  const departureDate = (body.departureDate || "").trim();
  const returnDate = (body.returnDate || "").trim();
  const adults = Number(body.adults ?? 1);
  const children = Number(body.children ?? 0);
  const infants = Number(body.infants ?? 0);
  const currency = (body.currency || "USD").trim().toUpperCase();
  const locale = (body.locale || "en").trim().toLowerCase();

  if (!origin || origin.length > 100 || !destination || destination.length > 100 || origin.toLowerCase() === destination.toLowerCase()) {
    return NextResponse.json({ error: "Enter different departure and arrival cities or airport codes." }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(departureDate) || Number.isNaN(Date.parse(departureDate))) {
    return NextResponse.json({ error: "Departure date must use YYYY-MM-DD." }, { status: 400 });
  }
  if (returnDate && (!/^\d{4}-\d{2}-\d{2}$/.test(returnDate) || Number.isNaN(Date.parse(returnDate)) || returnDate < departureDate)) {
    return NextResponse.json({ error: "Return date must be on or after departure date." }, { status: 400 });
  }
  if (!Number.isInteger(adults) || adults < 1 || adults > 9 ||
      !Number.isInteger(children) || children < 0 || children > 9 ||
      !Number.isInteger(infants) || infants < 0 || infants > 9 ||
      adults + children + infants > 9) {
    return NextResponse.json({ error: "Passenger count must be between 1 and 9 in total." }, { status: 400 });
  }
  if (!/^[A-Z]{3}$/.test(currency) || !/^(ar|en|ru|es|de|zh)$/.test(locale)) {
    return NextResponse.json({ error: "Unsupported currency or locale." }, { status: 400 });
  }

  try {
    await mcpRequest(1, "initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "loma-travel", version: "1.0.0" },
    });
    const tools = await mcpRequest(2, "tools/list");
    const searchTool = Array.isArray(tools?.tools) ? tools.tools.find((tool: any) => tool.name === "search") : null;
    if (!searchTool) throw new Error("The live flight search tool is currently unavailable.");

    const args = {
      origin,
      destination,
      departure_date: departureDate,
      ...(returnDate ? { return_date: returnDate } : {}),
      adults,
      children,
      infants,
      trip_class: body.cabin === "C" ? "C" : "Y",
      currency,
      locale,
    };
    const raw = await mcpRequest(3, "tools/call", { name: "search", arguments: args });
    const payload = parseToolResult(raw);
    const results = Array.isArray(payload?.results) ? payload.results : [];
    return NextResponse.json({
      results,
      total: Number(payload?.total ?? results.length),
      totalAvailable: Number(payload?.total_available ?? results.length),
      originResolved: payload?.origin_resolved ?? null,
      destinationResolved: payload?.destination_resolved ?? null,
      validity: payload?.validity ?? "Prices and booking links are time-sensitive; re-search before purchase.",
      source: "OctoTrip live flight search",
      dataMode: "live_search",
      liveSearch: true,
      bookingEnabled: false,
      disclaimer: "Live search results only. LOMA TRAVEL does not book, issue tickets, or collect payment through this experimental connection.",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Flight search is temporarily unavailable.";
    return NextResponse.json({
      error: message,
      source: "OctoTrip live flight search",
      dataMode: "unavailable",
      liveSearch: false,
      bookingEnabled: false,
    }, { status: 502 });
  }
}
