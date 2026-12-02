import { NextRequest, NextResponse } from "next/server";
import { affiliatePartners } from "@/lib/affiliate-partners";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const partner = affiliatePartners.find((item) => slugify(item.name) === slug);

  if (!partner) return NextResponse.json({ error: "Partner not found" }, { status: 404 });
  if (!partner.shortUrl) return NextResponse.json({ error: "Affiliate link is not configured for this partner" }, { status: 404 });

  const sessionId = request.nextUrl.searchParams.get("sessionId");
  const safeSessionId = sessionId && /^[0-9a-f-]{36}$/i.test(sessionId) ? sessionId : null;
  const category = partner.category[0] ?? null;

  try {
    await getDb()`
      insert into affiliate_clicks (partner_name, search_session_id, destination, category)
      values (${partner.name}, ${safeSessionId}::uuid, ${request.nextUrl.searchParams.get("destination")?.slice(0, 180) ?? null}, ${category})
    `;
  } catch (error) {
    // Preserve the affiliate journey even if first-party analytics is temporarily unavailable.
    console.error("Affiliate click attribution failed", error);
  }

  return NextResponse.redirect(partner.shortUrl, { status: 302 });
}
