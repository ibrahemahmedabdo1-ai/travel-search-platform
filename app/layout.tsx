import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loma Travel — Discover more. Travel better.",
  description: "Discover and compare stays, flights, activities, transfers and more with Loma Travel.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://travel.otpprovider.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <script
          id="travelpayouts-drive"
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
