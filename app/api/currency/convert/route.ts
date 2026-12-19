import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DISPLAY_CURRENCIES = new Set(["USD", "EGP", "SAR", "AED", "EUR"]);

export async function GET(request: NextRequest) {
  const from = (request.nextUrl.searchParams.get("from") || "").trim().toUpperCase();
  const to = (request.nextUrl.searchParams.get("to") || "").trim().toUpperCase();
  const rawAmount = request.nextUrl.searchParams.get("amount");
  const amount = rawAmount === null ? null : Number(rawAmount);

  if (!/^[A-Z]{3}$/.test(from) || !DISPLAY_CURRENCIES.has(to)) {
    return NextResponse.json({ error: "Provide a valid ISO currency code for from and one of USD, EGP, SAR, AED or EUR for to." }, { status: 400 });
  }
  if (rawAmount !== null && (!Number.isFinite(amount) || amount! < 0 || amount! > 1_000_000_000_000)) {
    return NextResponse.json({ error: "amount must be a finite non-negative number." }, { status: 400 });
  }

  if (from === to) {
    return NextResponse.json({
      from, to, rate: 1, amount, convertedAmount: amount,
      rateDate: null, rateSource: "identity",
      rateType: "no_conversion",
    });
  }

  try {
    const url = new URL("https://api.frankfurter.dev/v2/rates");
    url.searchParams.set("base", from);
    url.searchParams.set("quotes", to);
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return NextResponse.json({
        error: "A reference exchange rate is not available for this currency pair. The original supplier price must be shown without conversion.",
        from, to, rateAvailable: false,
      }, { status: 422 });
    }

    const rows: Array<{ date?: string; base?: string; quote?: string; rate?: number }> = await response.json();
    const row = rows.find((item) => item.base === from && item.quote === to && Number.isFinite(item.rate) && item.rate! > 0);
    if (!row) {
      return NextResponse.json({
        error: "The exchange-rate source returned no usable rate. The original supplier price must be shown without conversion.",
        from, to, rateAvailable: false,
      }, { status: 422 });
    }

    return NextResponse.json({
      from, to, rate: row.rate,
      amount,
      convertedAmount: amount === null ? null : Math.round(amount * row.rate! * 100) / 100,
      rateDate: row.date || null,
      rateSource: "Frankfurter (central-bank reference rates)",
      rateType: "reference_not_transaction",
      disclaimer: "This is a reference conversion for display only, not a bank, card, airline or booking-provider settlement rate. The supplier's original amount and currency remain authoritative.",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({
      error: "The exchange-rate source is temporarily unavailable. Show the supplier's original amount and currency without conversion.",
      from, to, rateAvailable: false,
    }, { status: 502 });
  }
}
