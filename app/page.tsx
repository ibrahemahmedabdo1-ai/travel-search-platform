"use client";

import { useEffect, useMemo, useState } from "react";
import { affiliatePartners, type TravelCategory } from "@/lib/affiliate-partners";

type Section = "hotels" | "flights" | "cars" | "activities" | "transfers" | "esim" | "storage" | "insurance" | "all";
type FlightOffer = { departureAt: string | null; price: number; tripDuration: number | null; bookingUrl: string };
const sections: { id: Section; title: string; icon: string; note: string }[] = [
  { id: "hotels", title: "Stays", icon: "⌂", note: "Hotels, resorts & unique stays" },
  { id: "flights", title: "Flights", icon: "✈", note: "Airlines & flight providers" },
  { id: "cars", title: "Cars", icon: "▰", note: "Car and bike rental" },
  { id: "activities", title: "Things to do", icon: "✧", note: "Tickets, tours & attractions" },
  { id: "transfers", title: "Transfers", icon: "⇄", note: "Airport and city transfers" },
  { id: "esim", title: "eSIM", icon: "▥", note: "Mobile data around the world" },
  { id: "storage", title: "Luggage", icon: "▣", note: "Luggage storage" },
  { id: "insurance", title: "Travel extras", icon: "＋", note: "Travel protection & claims" },
];
const categoryMap: Record<Exclude<Section, "hotels" | "all">, TravelCategory[]> = {
  flights: ["flights"], cars: ["cars", "bikes"], activities: ["activities", "tours"],
  transfers: ["transfers"], esim: ["esim"], storage: ["storage"], insurance: ["insurance"],
};
const logoDomains: Record<string, string> = {
  Aviasales:"aviasales.com",Klook:"klook.com",Tiqets:"tiqets.com",KKday:"kkday.com",WeGoTrip:"wegotrip.com",
  "Go City":"gocity.com","Welcome Pickups":"welcomepickups.com",GetTransfer:"gettransfer.com",Kiwitaxi:"kiwitaxi.com",
  "intui.travel":"intui.travel",Localrent:"localrent.com",GetRentacar:"getrentacar.com",EconomyBookings:"economybookings.com",
  QEEQ:"qeeq.com","Auto Europe":"autoeurope.com",BikesBooking:"bikesbooking.com",Yesim:"yesim.tech",GigSky:"gigsky.com",
  Airalo:"airalo.com",Drimsim:"drimsim.com",Saily:"saily.com","Radical Storage":"radicalstorage.com",Compensair:"compensair.com",
};
const destinations = [
  {name:"The Italian escape",place:"Amalfi Coast, Italy",image:"https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&q=85"},
  {name:"City break, reimagined",place:"Lisbon, Portugal",image:"https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900&q=85"},
  {name:"A little farther away",place:"Bali, Indonesia",image:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=85"},
];
const adSlots = [
  {id:"home-leaderboard",label:"Homepage feature",size:"970 × 90",title:"Your next great trip starts here",copy:"A premium promotional space for an approved travel partner.",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&q=80"},
  {id:"results-inline",label:"Search results promotion",size:"728 × 100",title:"Make more of every stop",copy:"A clearly marked sponsored placement between organic results.",image:"https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80"},
];


type AirportPlace = { type: string; code: string; name: string; country_name?: string; city_name?: string; country_code?: string };
function AirportPicker({ label, value, onSelect, placeholder }: { label: string; value: string; onSelect: (code: string) => void; placeholder: string }) {
  const [query, setQuery] = useState(value);
  const [places, setPlaces] = useState<AirportPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => { setQuery(value); }, [value]);
  useEffect(() => {
    if (query.trim().length < 2 || (query.trim().toUpperCase() === value && /^[A-Z]{3}$/.test(value))) { setPlaces([]); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/airports?term=${encodeURIComponent(query.trim())}&locale=en`, { signal: controller.signal });
        const data = await response.json();
        setPlaces(Array.isArray(data.places) ? data.places : []);
        setOpen(true);
      } catch { if (!controller.signal.aborted) setPlaces([]); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, value]);
  return <div className="airport-picker">
    <label className="airport-label">{label}</label>
    <input aria-label={label} autoComplete="off" value={query} placeholder={placeholder}
      onFocus={() => { if (places.length) setOpen(true); }}
      onChange={e => { setQuery(e.target.value); onSelect(e.target.value.toUpperCase()); setOpen(true); }} />
    {loading && <span className="airport-hint">Finding airports…</span>}
    {open && places.length > 0 && <div className="airport-suggestions" role="listbox">
      {places.map((place, index) => <button type="button" role="option" key={place.code + place.type + index}
        onMouseDown={e => e.preventDefault()}
        onClick={() => { onSelect(place.code); setQuery(`${place.name} (${place.code})`); setOpen(false); }}>
        <span className="airport-suggestion-icon">{place.type === "airport" ? "✈" : "⌖"}</span>
        <span><b>{place.name}</b><small>{place.type === "airport" ? "Airport" : "City"} · {place.city_name && place.city_name !== place.name ? place.city_name + " · " : ""}{place.country_name || ""}</small></span>
        <strong>{place.code}</strong>
      </button>)}
    </div>}
  </div>;
}

export default function Home() {
  const [section,setSection]=useState<Section>("hotels");
  const [destination,setDestination]=useState("");
  const [origin,setOrigin]=useState("");
  const [flightOffers,setFlightOffers]=useState<FlightOffer[]>([]);
  const [flightDataStatus,setFlightDataStatus]=useState("");
  const [departure,setDeparture]=useState("");
  const [returnDate,setReturnDate]=useState("");
  const [travellers,setTravellers]=useState("2");
  const [rooms,setRooms]=useState("1");
  const [submitted,setSubmitted]=useState(false);
  const [searchStatus,setSearchStatus]=useState("");
  const [searchSessionId,setSearchSessionId]=useState("");
  const [sort,setSort]=useState("recommended");
  const [preferences,setPreferences]=useState<string[]>([]);
  const [maxBudget,setMaxBudget]=useState("");
  const [adPreview,setAdPreview]=useState(true);
  const active=sections.find(x=>x.id===section);
  const partners=useMemo(()=>{
    if(section==="all") return affiliatePartners;
    if(section==="hotels") return [];
    const categories=categoryMap[section];
    return affiliatePartners.filter(p=>p.category.some(c=>categories.includes(c)));
  },[section]);
  const toggle=(v:string)=>setPreferences(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v]);
  const search=async(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();if(section==="flights"&&(!/^[A-Z]{3}$/.test(origin)||!/^[A-Z]{3}$/.test(destination))){setSearchStatus("Please choose a city or airport from the suggestions for both route fields.");setSubmitted(true);return;}setSubmitted(true);setSearchStatus("Saving your search and checking verified offers…");setSearchSessionId("");setFlightOffers([]);setFlightDataStatus("");document.getElementById("results")?.scrollIntoView({behavior:"smooth"});const categoryMap:Record<string,string>={hotels:"stays",flights:"flights",cars:"cars",activities:"activities",transfers:"transfers",esim:"esim",storage:"storage",insurance:"insurance"};try{const response=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({category:categoryMap[section]??"stays",origin:section==="flights"?origin:undefined,destination,departureDate:departure||undefined,returnDate:returnDate||undefined,travellers:Number(travellers),filters:{preferences,maxBudget:maxBudget||null,rooms:Number(rooms)}})});const payload=await response.json();if(!response.ok)throw new Error(payload.error||"Search failed");setSearchSessionId(payload.search.id);setSearchStatus(payload.message);if(section==="flights"){const month=departure?departure.slice(0,7):new Date().toISOString().slice(0,7);const flightResponse=await fetch("/api/travelpayouts/flights",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({origin,destination,month,limit:8})});const flightPayload=await flightResponse.json();if(flightResponse.ok){setFlightOffers(flightPayload.offers||[]);setFlightDataStatus(flightPayload.note||"Cached Aviasales flight insights.");}else{setFlightDataStatus(flightPayload.error||"Aviasales cached flight data is not connected yet.");}}}catch(error){setSearchStatus(error instanceof Error?error.message:"Search service is temporarily unavailable.");}};
  const showPartners=()=>{setSection("all");setSubmitted(false);document.getElementById("results")?.scrollIntoView({behavior:"smooth"});};

  return <main className="site">
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark">L</span><span>Loma Travel</span></a>
      <nav className="nav"><a href="#search">Discover</a><a href="#services">Travel services</a><a href="/partners">Our partners</a><a href="/integrations">Integrations</a><a href="#destinations">Inspiration</a></nav>
      <div className="head-right"><button className="currency">EGP⌄</button><a className="my-trips" href="#results">My shortlist <span>↗</span></a><button className="mobile-menu" aria-label="Menu">☰</button></div>
    </header>

    <section className="hero">
      <div className="hero-photo"/>
      <div className="hero-content">
        <div className="kicker"><span/> INDEPENDENT TRAVEL COMPARISON</div>
        <h1>The world is wide.<br/><i>Your options should be too.</i></h1>
        <p className="hero-lede">Compare travel providers side by side. Find the right price, the right details, and the right way to go.</p>
        <div className="search-shell" id="search">
          <div className="tabs">{sections.map(s=><button key={s.id} className={section===s.id?"tab selected":"tab"} onClick={()=>{setSection(s.id);setSubmitted(false);}}><span className="tab-icon" aria-hidden="true">{({hotels:"🏨",flights:"✈️",cars:"🚘",activities:"🎟️",transfers:"🚐",esim:"📶",storage:"🧳",insurance:"🛡️"} as Record<string,string>)[s.id]}</span>{s.title}</button>)}</div>
          <form onSubmit={search}>
            <div className="fields">
              <div className="field field-destination"><small>{section==="flights"?"FLIGHT ROUTE":"WHERE TO?"}</small>{section==="flights"?<div className="flight-route-inputs"><AirportPicker label="From" value={origin} onSelect={setOrigin} placeholder="City or airport"/><b className="route-arrow">→</b><AirportPicker label="To" value={destination} onSelect={setDestination} placeholder="City or airport"/></div>:<span className="field-value"><b>⌖</b><input required value={destination} onChange={e=>setDestination(e.target.value)} placeholder="City, region or property"/></span>}</div>
              <label className="field"><small>{section==="flights"?"DEPARTURE":"CHECK IN"}</small><input type="date" value={departure} onChange={e=>setDeparture(e.target.value)}/></label>
              <label className="field"><small>{section==="flights"?"RETURN":"CHECK OUT"}</small><input type="date" value={returnDate} onChange={e=>setReturnDate(e.target.value)}/></label>
              <label className="field field-guests"><small>TRAVELLERS / ROOMS</small><span className="field-value"><select value={travellers} onChange={e=>setTravellers(e.target.value)}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n} guests</option>)}</select><select value={rooms} onChange={e=>setRooms(e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} rooms</option>)}</select></span></label>
              <button className="search-button">Explore options <span>→</span></button>
            </div>
            <div className="search-caption"><span>✓ No booking fees from Loma Travel</span><span>Compare first. Book securely with the provider.</span></div>
          </form>
        </div>
        <div className="trust-line"><span>Curated travel partners</span><span>Transparent choices</span><span>Provider-direct booking</span></div>
      </div>
      <div className="hero-stamp">GO FURTHER <b>✳</b> SPEND WISER</div>
    </section>

    <section className="partner-ribbon"><span>YOUR TRIP, MORE POSSIBILITIES</span><div>{["Aviasales","Klook","Yesim","Airalo","Tiqets","QEEQ"].map(n=><span key={n} className="ribbon-logo"><img src={"https://www.google.com/s2/favicons?domain="+logoDomains[n]+"&sz=64"} alt=""/>{n}</span>)}</div></section>

    {adPreview&&<section className="ad-wrap"><div className="ad-label">ADVERTISEMENT · SAMPLE CREATIVE</div><div className="ad-banner"><img src={adSlots[0].image} alt="Coastal travel destination"/><div><small>WAYFARE PARTNER SPOTLIGHT</small><h2>{adSlots[0].title}</h2><p>{adSlots[0].copy}</p></div><span className="ad-cta">Explore campaign ↗</span></div><div className="ad-admin"><span>Preview mode: sample ad placement</span><button onClick={()=>setAdPreview(false)}>Hide sample ads</button></div></section>}

    <section className="services" id="services"><div className="section-top"><div><span className="eyebrow-dark">ONE TRAVEL DESK</span><h2>Everything for the<br/><i>journey ahead.</i></h2></div><p>Start with the part of your trip you are planning. We’ll show you the travel providers available in that category, with more live comparisons added as integrations go online.</p></div>
      <div className="service-grid">{sections.map((s,i)=><button className={section===s.id?"service-card chosen":"service-card"} key={s.id} onClick={()=>{setSection(s.id);setSubmitted(false);document.getElementById("results")?.scrollIntoView({behavior:"smooth"});}}><span className="service-number">0{i+1}</span><b className="service-icon">{({hotels:"🏨",flights:"✈️",cars:"🚘",activities:"🎟️",transfers:"🚐",esim:"📶",storage:"🧳",insurance:"🛡️"} as Record<string,string>)[s.id]}</b><strong>{s.title}</strong><small>{s.note}</small><span className="service-arrow">↗</span></button>)}</div>
    </section>

    <section className="destination-section" id="destinations"><div className="section-top"><div><span className="eyebrow-dark">A LITTLE INSPIRATION</span><h2>Somewhere worth<br/><i>going.</i></h2></div><p>Explore a few ideas, then search providers for the pieces that make your trip yours.</p></div><div className="destination-grid">{destinations.map(d=><article className="destination-card" key={d.name}><img src={d.image} alt={d.place}/><div><small>TRAVEL INSPIRATION</small><h3>{d.name}</h3><p>{d.place}</p><button onClick={()=>{setDestination(d.place);setSection("hotels");document.getElementById("search")?.scrollIntoView({behavior:"smooth"});}}>Explore destination ↗</button></div></article>)}</div></section>

    <section className="results" id="results"><div className="section-top results-top"><div><span className="eyebrow-dark">{submitted?"YOUR SEARCH":"PARTNER DIRECTORY"}</span><h2>{submitted?"Explore your options":section==="all"?"Our travel partners":(active?.title??"Travel")+" providers"}</h2><p>{submitted?"Your search: "+(section==="flights"?origin+" → ":"")+destination+(departure?" · "+departure:"")+(returnDate?" – "+returnDate:""):"Choose a provider and continue to its official booking experience."}</p></div><button className="all-partners" onClick={showPartners}>View all partners ↗</button></div>
      {submitted&&<p className="search-api-status" role="status">{searchStatus}{searchSessionId?` · Search ref ${searchSessionId.slice(0,8)}`:""}</p>}
      <div className="result-layout"><aside className="filters"><div className="filter-heading"><b>Fine-tune your choice</b><button onClick={()=>{setPreferences([]);setMaxBudget("");}}>Reset</button></div><small>WHAT MATTERS MOST</small>{["Lowest price","Free cancellation","Flexible booking","Top rated","Breakfast included","Pay later"].map(v=><label key={v}><input type="checkbox" checked={preferences.includes(v)} onChange={()=>toggle(v)}/><span/>{v}</label>)}<small>MAXIMUM BUDGET</small><input className="budget" type="number" placeholder="No limit" value={maxBudget} onChange={e=>setMaxBudget(e.target.value)}/><small>ORDER PROVIDERS</small><select className="order" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="name">Name A–Z</option><option value="mobile">Mobile availability</option></select><p>Filters are preference controls. Live offer-level filtering activates when approved provider search feeds are connected.</p></aside>
        <div className="provider-results">{section==="hotels"?<div className="integration-state"><span>⌂</span><small>HOTEL SEARCH INTEGRATION</small><h3>Hotel comparison is the next major connection.</h3><p>We are not showing invented hotel listings or prices. The hotel provider programme and live search feed/API must be connected before Loma Travel can compare the same property across booking sites.</p><button onClick={()=>setSection("flights")}>Browse connected categories ↗</button></div>:<><div className="provider-count"><b>{partners.length} providers</b><span>Affiliate destinations · Not live quotes</span></div>{section==="flights"&&submitted&&<div className="flight-data-panel"><div><small>AVIASALES · CACHED FLIGHT DATA</small><h3>Flight price insights</h3><p>{flightDataStatus||"Searching cached flight data…"}</p></div>{flightOffers.length?flightOffers.map((offer,index)=><article className="flight-offer" key={offer.bookingUrl+index}><div><b>{offer.price.toLocaleString()}</b><small>Provider-returned price indicator · verify final currency and fare</small></div><div><b>{offer.departureAt?new Date(offer.departureAt).toLocaleDateString():"Date not supplied"}</b><small>{offer.tripDuration===null?"Duration unavailable":offer.tripDuration+" min (provider data)"}</small></div><a href={offer.bookingUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">Check with Aviasales ↗</a></article>):<p className="flight-empty">No cached flight insights were returned. You can still continue to the Aviasales partner search below.</p>}</div>}<div className="provider-list">{[...partners].sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="mobile"?a.mobile.localeCompare(b.mobile):0).map(p=><article className="provider-row" key={p.name}><div className="provider-identity"><div className="provider-logo"><img src={"https://www.google.com/s2/favicons?domain="+(logoDomains[p.name]??"travelpayouts.com")+"&sz=128"} alt={p.name+" logo"} onError={e=>{e.currentTarget.style.display="none";}}/><span>{p.name.slice(0,1)}</span></div><div><h3>{p.name}</h3><small>{p.category.join(" · ")}</small></div></div><div className="provider-facts"><small>PARTNER REWARD</small><b>{p.reward}</b></div><div className="provider-facts"><small>TRACKING</small><b>{p.mobile==="web-and-app"?"Web + app":"Web"}</b></div>{p.shortUrl?<a className="provider-visit" href={`/api/partners/${p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}/go${searchSessionId?`?sessionId=${encodeURIComponent(searchSessionId)}&destination=${encodeURIComponent(destination)}`:""}`} target="_blank" rel="sponsored nofollow noopener noreferrer">Visit partner <span>↗</span></a>:<span className="pending-link">Link pending</span>}</article>)}</div>{adPreview&&<div className="inline-ad"><span>ADVERTISEMENT · SAMPLE</span><div><b>{adSlots[1].title}</b><small>{adSlots[1].copy}</small></div><img src={adSlots[1].image} alt="Beach travel"/></div>}<p className="disclosure">Loma Travel may earn a commission when you book through a partner link. This does not guarantee the lowest price. Partner reward percentages are affiliate commission terms, not customer discounts or price comparisons.</p></>}</div>
      </div>
    </section>

    <section className="editorial" id="about"><div><span className="eyebrow-dark">THE WAYFARE DIFFERENCE</span><h2>More than a list<br/>of links.</h2></div><div className="editorial-copy"><p>Our goal is to make travel choices easier to understand: compare the total cost, the important conditions, and the provider behind each offer. We’ll rank by the traveller’s priorities—not by commission.</p><div className="editorial-points"><span>01 / Price transparency</span><span>02 / Useful filters</span><span>03 / Clear partner disclosure</span></div></div></section>
    <footer className="footer"><div className="footer-brand"><a className="brand" href="#"><span className="brand-mark">w.</span><span>Loma Travel</span></a><span>Travel further. Choose better.</span></div><div className="footer-links"><a href="/partners">Our travel partners</a><a href="/integrations">Integrations</a><a href="#services">Explore services</a><a href="#about">About Loma Travel</a></div><small>© 2026 Loma Travel · Affiliate disclosure · Privacy · Terms</small></footer>
  </main>;
}
