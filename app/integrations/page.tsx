import Link from "next/link";

export const dynamic = "force-dynamic";

type Integration = { id: string; name: string; category: string; configured: boolean; verified?: boolean; verification?: string; mode: string; access?: string; missingCredentials?: string[]; setupUrl?: string; docsUrl?: string; note: string };
type Feed = { name: string; mode: string; configured: boolean };

async function getIntegrations(): Promise<{ integrations: Integration[]; partnerFeeds: Feed[]; note: string }> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    const response = await fetch(new URL("/api/integrations", base), { cache: "no-store" });
    if (response.ok) return response.json();
  } catch {}
  return { integrations: [], partnerFeeds: [], note: "Integration status is temporarily unavailable." };
}

export default async function IntegrationsPage() {
  const data = await getIntegrations();
  const ready = [...data.integrations, ...data.partnerFeeds].filter((item) => item.configured).length;
  const total = data.integrations.length + data.partnerFeeds.length;
  return <main className="integration-page">
    <header className="header">
      <Link className="brand" href="/" aria-label="Loma Travel home"><img className="brand-logo" src="/loma-travel-logo.svg" alt="Loma Travel" /></Link>
      <nav className="nav"><Link href="/">Discover</Link><Link href="/partners">Our partners</Link><Link href="/integrations">Integrations</Link></nav>
      <Link className="my-trips" href="/">Back to Loma Travel ↗</Link>
    </header>
    <section className="integration-hero">
      <span>LOMA TRAVEL OPERATIONS</span>
      <h1>Integration<br/><i>control center.</i></h1>
      <p>One place to review which partner APIs and data feeds are configured. Credentials remain on the server and are never displayed here.</p>
      <div className="integration-summary"><b>{ready} / {total}</b><span>integrations configured</span></div>
    </section>
    <section className="integration-content">
      <div className="integration-section-head"><div><small>API CONNECTIONS</small><h2>Core services</h2></div><span>Readiness only · no secret values</span></div>
      <div className="integration-cards">{data.integrations.map((item) => <article className="integration-card" key={item.id}>
        <div className="integration-card-top"><span>{item.category}</span><b className={item.verified ? "state-ready" : "state-pending"}>{item.verified ? "API verified" : item.configured ? "Credentials present · unverified" : "Needs credentials"}</b></div>
        <h3>{item.name}</h3><p>{item.note}</p><small>{item.mode.replaceAll("_", " ")} · {(item.access || "partner access").replaceAll("_", " ")}</small><div className="integration-links">{item.docsUrl ? <a href={item.docsUrl} target="_blank" rel="noreferrer">API docs ↗</a> : null}{item.setupUrl ? <a href={item.setupUrl} target="_blank" rel="noreferrer">Get access ↗</a> : null}</div>
      </article>)}</div>
      <div className="integration-section-head feed-head"><div><small>TRAVELPAYOUTS PROGRAM DATA</small><h2>Partner feeds & files</h2></div><span>Only enabled after program access is granted</span></div>
      <div className="integration-cards feed-cards">{data.partnerFeeds.map((item) => <article className="integration-card" key={item.name}>
        <div className="integration-card-top"><span>Travelpayouts partner</span><b className={item.configured ? "state-ready" : "state-pending"}>{item.configured ? "Configured" : "Not connected"}</b></div>
        <h3>{item.name}</h3><p>Connect the approved data feed or API endpoint from this program's Tools section.</p><small>{item.mode.replaceAll("_", " ")}</small>
      </article>)}</div>
      <div className="integration-notice"><b>Important</b><p>{data.note} Cached flight data is labelled as cached insight, not live inventory. Hotel live search stays disabled until an approved hotel supplier is connected and verified.</p></div>
      <div className="integration-actions"><Link href="/partners">Review affiliate partners ↗</Link><Link href="/">Open travel search ↗</Link></div>
    </section>
    <footer className="footer"><div className="footer-brand"><Link className="brand" href="/" aria-label="Loma Travel home"><img className="brand-logo" src="/loma-travel-logo.svg" alt="Loma Travel" /></Link><span>Travel further. Choose better.</span></div><small>© 2026 Loma Travel · Integration readiness · credentials do not equal verified API access</small></footer>
  </main>;
}
