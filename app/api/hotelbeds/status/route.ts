import { NextResponse } from "next/server";
import { checkHotelbedsTestStatus } from "@/lib/providers/hotelbeds";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Read-only evaluation-environment probe. This never searches inventory,
// creates bookings, changes reservations, or calls a production endpoint.
export async function GET() {
  const status = await checkHotelbedsTestStatus();

  return NextResponse.json({
    provider: "hotelbeds",
    environment: "test",
    ...status,
    bookingEnabled: false,
    certificationReady: false,
    nextRequirements: [
      "Complete and associate the required Hotelbeds mTLS client certificate.",
      "Implement and test Hotels availability, RECHECK-only CheckRate, and confirmation workflow.",
      "Implement voucher delivery and required hotel content presentation.",
      "Complete the supplier certification review before requesting production credentials.",
    ],
  }, { status: status.verified ? 200 : status.configured ? 502 : 503 });
}
