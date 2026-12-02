import { NextResponse } from "next/server";
import { affiliatePartners } from "@/lib/affiliate-partners";

export const dynamic = "force-static";

export async function GET() {
  const partners = affiliatePartners.map((partner) => ({
    name: partner.name,
    categories: partner.category,
    reward: partner.reward,
    mobile: partner.mobile,
    hasAffiliateLink: Boolean(partner.shortUrl),
    affiliateUrl: partner.shortUrl || null,
    liveSearchEnabled: false,
    status: partner.shortUrl ? "affiliate_link_ready" : "link_pending",
  }));

  return NextResponse.json({
    partners,
    count: partners.length,
    note: "An affiliate link does not mean live inventory or price-search API access is enabled.",
  });
}
