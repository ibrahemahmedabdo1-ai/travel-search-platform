import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Wayfare — Find your way to somewhere wonderful",
  description: "Compare stays, flights and travel experiences in one beautifully simple search.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://travel.otpprovider.com"),
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
