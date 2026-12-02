import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wayfare — Find your way to somewhere wonderful",
  description: "Compare stays, flights and travel experiences in one beautifully simple search.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://travel.otpprovider.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script
          id="travelpayouts-drive"
          nowprocket=""
          data-noptimize="1"
          data-cfasync="false"
          data-wpfc-render="false"
          seraph-accel-crit="1"
          data-no-defer="1"
          data-cmp-ab="2"
          dangerouslySetInnerHTML={{
            __html: `(function () {
  var script = document.createElement("script");
  script.async = 1;
  script.setAttribute("data-cmp-ab", "2");
  script.src = "https://emrldtp.cc/NjEwNTQ5.js?t=610549";
  document.head.appendChild(script);
})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
