"use client";

export default function Home() {
  return (
    <main
      className="fixed inset-0 m-0 h-[100dvh] w-screen max-w-none overflow-hidden bg-white p-0"
      style={{ left: 0, right: 0, top: 0, bottom: 0 }}
    >
      <iframe
        title="Loma Travel"
        src="/loma-travel-experience.html"
        className="absolute inset-0 block h-full w-full border-0"
        style={{ width: "100vw", height: "100dvh", maxWidth: "none" }}
        allow="clipboard-read; clipboard-write"
      />
    </main>
  );
}
