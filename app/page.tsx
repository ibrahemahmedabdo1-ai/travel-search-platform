"use client";

import { useMemo, useState } from "react";
import { affiliatePartners, type TravelCategory } from "@/lib/affiliate-partners";

type Section = "hotels" | "flights" | "cars" | "activities" | "transfers" | "esim" | "storage" | "insurance" | "all";
const sections: { id: Section; title: string; icon: string }[] = [
  { id: "hotels", title: "Hotels", icon: "▤" }, { id: "flights", title: "Flights", icon: "✈" },
  { id: "cars", title: "Car rental", icon: "⌑" }, { id: "activities", title: "Things to do", icon: "✧" },
  { id: "transfers", title: "Transfers", icon: "↗" }, { id: "esim", title: "eSIM", icon: "▥" },
  { id: "storage", title: "Luggage", icon: "▣" }, { id: "insurance", title: "Travel extras", icon: "＋" },
];
const categoryMap: Record<Exclude<Section, "hotels" | "all">, TravelCategory[]> = {
  flights: ["flights"], cars: ["cars", "bikes"], activities: ["activities", "tours"],
  transfers: ["transfers"], esim: ["esim"], storage: ["storage"], insurance: ["insurance"],
};

export default function Home() {
  const [section, setSection] = useState<Section>("hotels");
  const [destination, setDestination] = useState("");
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travellers, setTravellers] = useState("2");
  const [rooms, setRooms] = useState("1");
  const [submitted, setSubmitted] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [maxBudget, setMaxBudget] = useState("");

  const activeSection = sections.find((item) => item.id === section);
  const partners = useMemo(() => {
    if (section === "all") return affiliatePartners;
    if (section === "hotels") return [];
    const categories = categoryMap[section];
    return affiliatePartners.filter((partner) => partner.category.some((category) => categories.includes(category)));
  }, [section]);

  const togglePreference = (value: string) => setPreferences((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    document.getElementById("partner-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="site">
      <header className="header">
        <a className="wordmark" href="#" aria-label="Wayfare home"><span className="wordmark-symbol">W</span><span>wayfare<span className="wordmark-period">.</span></span></a>
        <nav className="main-nav"><a href="#search">Explore</a><a href="#partner-results">Travel partners</a><a href="#how-it-works">How it works</a></nav>
        <div className="header-actions"><span className="currency">USD <span>⌄</span></span><button className="account-button" type="button">My trips <span>↗</span></button><button className="menu-button" type="button" aria-label="Open menu">☰</button></div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-inner">
          <div className="eyebrow"><span className="eyebrow-line" /> A BETTER WAY TO GET THERE</div>
          <h1>Travel well.<br /><em>Choose wisely.</em></h1>
          <p className="hero-copy">Compare the options. Find what fits. Your next trip starts with a clearer view of the possibilities.</p>
          <div className="search-panel" id="search">
            <div className="service-tabs" role="tablist" aria-label="Travel service">
              {sections.map((item) => <button type="button" role="tab" aria-selected={section === item.id} className={section === item.id ? "service-tab active" : "service-tab"} key={item.id} onClick={() => { setSection(item.id); setSubmitted(false); }}><span className="tab-icon">{item.icon}</span>{item.title}</button>)}
            </div>
            <form onSubmit={submitSearch}>
              <div className="search-fields">
                <label className="search-field destination-field"><span className="field-label">{section === "flights" ? "FROM / TO" : section === "esim" ? "COUNTRY OR REGION" : "DESTINATION"}</span><span className="field-input"><span className="field-symbol">⌖</span><input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder={section === "flights" ? "City or airport" : "Where are you going?"} required /></span></label>
                <label className="search-field"><span className="field-label">{section === "flights" ? "DEPARTURE" : section === "esim" ? "TRAVEL DATE" : "CHECK IN"}</span><input type="date" value={departure} onChange={(event) => setDeparture(event.target.value)} /></label>
                <label className="search-field"><span className="field-label">{section === "flights" ? "RETURN" : "CHECK OUT"}</span><input type="date" value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label>
                <label className="search-field compact-field"><span className="field-label">{section === "hotels" ? "GUESTS / ROOMS" : "TRAVELLERS"}</span><span className="field-input"><select value={travellers} onChange={(event) => setTravellers(event.target.value)}>{[1,2,3,4,5,6,7,8,9].map((value) => <option key={value} value={value}>{value} {value === 1 ? "person" : "people"}</option>)}</select><span className="field-separator">·</span><select value={rooms} onChange={(event) => setRooms(event.target.value)}><option value="1">1 room</option><option value="2">2 rooms</option><option value="3">3 rooms</option><option value="4">4 rooms</option></select></span></label>
                <button className="search-submit" type="submit">Search options <span>↗</span></button>
              </div>
              <div className="search-footer"><span><i /> Search across our travel partner network</span><span>Compare first. Book with the provider.</span></div>
            </form>
          </div>
          <div className="hero-proof"><span>Independent comparison</span><span>Multiple travel partners</span><span>Direct provider booking</span></div>
        </div>
        <div className="hero-index">01 <span>/</span> FIND YOUR WAY</div>
      </section>

      <section className="intro-strip">
        <div><span className="section-label">THE WAYFARE APPROACH</span><h2>One place to explore.<br /><em>More ways to choose.</em></h2></div>
        <p>Different providers, different strengths. We organise the options by the journey you are planning, so you can see where to look and make the choice that works for you.</p>
      </section>

      <section className="results-area" id="partner-results">
        <div className="results-heading"><div><span className="section-label">{submitted ? "YOUR SEARCH" : "OUR PARTNER NETWORK"}</span><h2>{submitted ? "Explore " + (activeSection?.title.toLowerCase() ?? "travel") + " options" : "Start with what you need"}</h2><p>{submitted ? "Partner options for " + destination + (departure ? " · " + departure : "") + (returnDate ? " – " + returnDate : "") + "." : "Choose a travel service to see the providers available through Wayfare."}</p></div><button className="filter-toggle" type="button" onClick={() => setMobileFilters(!mobileFilters)}>Refine preferences <span>☷</span></button></div>
        <div className="results-layout">
          <aside className={mobileFilters ? "filter-panel filter-open" : "filter-panel"}>
            <div className="filter-title-row"><strong>Refine your search</strong><button type="button" onClick={() => { setPreferences([]); setMaxBudget(""); }}>Reset</button></div>
            <div className="filter-group"><span className="filter-heading">YOUR PRIORITIES</span>
              {["Lowest total price","Free cancellation","Breakfast included","Flexible dates","Highly rated","Pay later"].map((item) => <label className="filter-check" key={item}><input type="checkbox" checked={preferences.includes(item)} onChange={() => togglePreference(item)} /><span className="custom-check" />{item}</label>)}
            </div>
            <div className="filter-group"><span className="filter-heading">MAXIMUM BUDGET</span><label className="budget-input"><span>$</span><input type="number" min="0" placeholder="No limit" value={maxBudget} onChange={(event) => setMaxBudget(event.target.value)} /></label><span className="filter-hint">Set a target budget in your selected currency.</span></div>
            <div className="filter-group"><span className="filter-heading">SORT PROVIDERS</span><select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="name">Provider name</option><option value="mobile">App availability</option></select></div>
            <p className="filter-disclaimer">Preferences help organise your search. Live offer filtering requires each provider’s search integration.</p>
          </aside>
          <div className="provider-content">
            {section === "hotels" ? <div className="empty-state"><div className="empty-icon">⌂</div><span className="section-label">HOTEL PARTNERS NEEDED</span><h3>We’re preparing the stay search.</h3><p>Your current Travelpayouts list does not include a dedicated hotel booking partner. We’ll add hotel comparison when a hotel programme and its approved search feed or API are connected.</p><button type="button" onClick={() => { setSection("flights"); setSubmitted(false); }}>Explore available travel partners <span>→</span></button></div> :
            partners.length === 0 ? <div className="empty-state"><h3>No partner is connected to this category yet.</h3></div> :
            <>
              <div className="provider-toolbar"><span><strong>{partners.length}</strong> partner destinations <small>· Affiliate links ready where supplied</small></span><span className="live-indicator"><i /> PARTNER DIRECTORY</span></div>
              <div className="provider-grid">
                {[...partners].sort((a,b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "mobile" ? a.mobile.localeCompare(b.mobile) : 0).map((partner) => {
                  const available = Boolean(partner.affiliateUrl || partner.shortUrl);
                  return <article className="provider-card" key={partner.name}>
                    <div className="provider-card-top"><div className="provider-monogram">{partner.name.replace(/[^A-Za-z]/g, "").slice(0,2).toUpperCase()}</div><span className="provider-type">{partner.mobile === "web-and-app" ? "WEB + APP" : "WEB"}</span></div>
                    <h3>{partner.name}</h3><div className="provider-meta"><span>Reward rate</span><strong>{partner.reward}</strong></div>
                    <div className="provider-meta"><span>Mobile tracking</span><strong>{partner.mobile === "web-and-app" ? "Web & app" : "Web only"}</strong></div>
                    {available ? <a className="provider-link" href={partner.affiliateUrl || partner.shortUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">Explore with {partner.name} <span>↗</span></a> : <button className="provider-link disabled" type="button" disabled>Affiliate link not supplied</button>}
                  </article>;
                })}
              </div>
              <div className="affiliate-note"><span>ⓘ</span><p>These are partner entry points, not live price quotations. Your supplied links track referrals; real-time cross-provider prices, availability and comparable totals will appear after each provider’s approved API, feed or search widget is integrated. No sample prices are shown as real offers.</p></div>
            </>}
          </div>
        </div>
      </section>

      <section className="how-section" id="how-it-works"><div><span className="section-label">A CLEARER WAY TO TRAVEL</span><h2>Compare the details.<br /><em>Choose with confidence.</em></h2></div><div className="how-steps"><article><span>01</span><h3>Tell us what you need</h3><p>Choose a service, destination and dates. Add the details that matter to your trip.</p></article><article><span>02</span><h3>Explore trusted providers</h3><p>Wayfare brings partner options together and will compare live offers as approved search integrations become available.</p></article><article><span>03</span><h3>Book directly</h3><p>Choose the provider and complete your booking on its own secure website or app.</p></article></div></section>

      <footer className="footer"><a className="wordmark" href="#"><span className="wordmark-symbol">W</span><span>wayfare<span className="wordmark-period">.</span></span></a><span>Make the journey yours.</span><small>© 2026 Wayfare · Travel comparison</small></footer>
    </main>
  );
}
