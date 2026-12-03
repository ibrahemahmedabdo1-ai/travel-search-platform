"use client";

import { useMemo, useState } from "react";
import { affiliatePartners, type TravelCategory } from "@/lib/affiliate-partners";

type Mode = "stays" | "flights" | "bundles";
type Section = "hotels" | "flights" | "cars" | "activities" | "transfers" | "esim" | "storage" | "insurance" | "all";
type FlightOffer = { departureAt: string | null; price: number; tripDuration: number | null; bookingUrl: string };
const services: {id:Exclude<Section,"all">;en:string;ar:string;icon:string;note:string}[] = [
  {id:"hotels",en:"Hotels & resorts",ar:"الفنادق والمنتجعات",icon:"🏨",note:"Hotels, resorts & unique stays"},
  {id:"flights",en:"Flights",ar:"رحلات الطيران",icon:"✈️",note:"Airlines and flight providers"},
  {id:"cars",en:"Car rentals",ar:"تأجير السيارات",icon:"🚘",note:"Cars, bikes and road trips"},
  {id:"activities",en:"Tours & activities",ar:"الجولات والأنشطة",icon:"🎟️",note:"Tickets, tours and attractions"},
  {id:"transfers",en:"Airport transfers",ar:"التوصيلات",icon:"🚐",note:"Airport and city transfers"},
  {id:"esim",en:"eSIM & connectivity",ar:"شرائح eSIM",icon:"📶",note:"Mobile data around the world"},
  {id:"storage",en:"Luggage storage",ar:"تخزين الأمتعة",icon:"🧳",note:"Explore hands-free"},
  {id:"insurance",en:"Travel protection",ar:"حماية السفر",icon:"🛡️",note:"Insurance and flight support"},
];
const categoryMap: Record<Exclude<Section,"hotels"|"all">,TravelCategory[]> = {
  flights:["flights"],cars:["cars","bikes"],activities:["activities","tours"],transfers:["transfers"],esim:["esim"],storage:["storage"],insurance:["insurance"],
};
const domains:Record<string,string>={Aviasales:"aviasales.com",Klook:"klook.com",Tiqets:"tiqets.com",KKday:"kkday.com",WeGoTrip:"wegotrip.com","Go City":"gocity.com","Welcome Pickups":"welcomepickups.com",GetTransfer:"gettransfer.com",Kiwitaxi:"kiwitaxi.com","intui.travel":"intui.travel",Localrent:"localrent.com",GetRentacar:"getrentacar.com",EconomyBookings:"economybookings.com",QEEQ:"qeeq.com","Auto Europe":"autoeurope.com",BikesBooking:"bikesbooking.com",Yesim:"yesim.tech",GigSky:"gigsky.com",Airalo:"airalo.com",Drimsim:"drimsim.com",Saily:"saily.com","Radical Storage":"radicalstorage.com",Compensair:"compensair.com"};
const destinations=[
 {name:"Dubai · UAE",ar:"دبي · الإمارات",place:"Dubai, UAE",image:"https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&q=85"},
 {name:"Santorini · Greece",ar:"سانتوريني · اليونان",place:"Santorini, Greece",image:"https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1000&q=85"},
 {name:"Kyoto · Japan",ar:"كيوتو · اليابان",place:"Kyoto, Japan",image:"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1000&q=85"},
];
const ads=[
 {title:"Your next great trip starts here",copy:"A premium promotional space for an approved travel partner.",image:"https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1200&q=80"},
 {title:"Make more of every stop",copy:"Discover experiences that make every journey memorable.",image:"https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80"},
];
export default function Home(){
 const [mode,setMode]=useState<Mode>("stays"),[section,setSection]=useState<Section>("hotels");
 const [destination,setDestination]=useState(""),[origin,setOrigin]=useState("CAI");
 const [departure,setDeparture]=useState(""),[returnDate,setReturnDate]=useState("");
 const [travellers,setTravellers]=useState("2"),[rooms,setRooms]=useState("1");
 const [currency,setCurrency]=useState("USD"),[language,setLanguage]=useState<"en"|"ar">("ar");
 const [submitted,setSubmitted]=useState(false),[status,setStatus]=useState(""),[sessionId,setSessionId]=useState("");
 const [offers,setOffers]=useState<FlightOffer[]>([]),[flightNote,setFlightNote]=useState("");
 const [preferences,setPreferences]=useState<string[]>([]),[budget,setBudget]=useState(""),[sort,setSort]=useState("recommended");
 const [adVisible,setAdVisible]=useState(true),[scene,setScene]=useState(0),[wishlist,setWishlist]=useState<string[]>([]);
 const ar=language==="ar";
 const partners=useMemo(()=>section==="all"?affiliatePartners:section==="hotels"?[]:affiliatePartners.filter(p=>p.category.some(c=>categoryMap[section].includes(c))),[section]);
 const toggle=(v:string)=>setPreferences(old=>old.includes(v)?old.filter(x=>x!==v):[...old,v]);
 const chooseMode=(next:Mode)=>{setMode(next);setSection(next==="stays"?"hotels":"flights");setSubmitted(false);};
 const search=async(e:React.FormEvent<HTMLFormElement>)=>{
  e.preventDefault();setSubmitted(true);setStatus(ar?"جارٍ حفظ البحث والتحقق من العروض المتاحة...":"Saving your search and checking available partner data...");setSessionId("");setOffers([]);setFlightNote("");
  document.getElementById("results")?.scrollIntoView({behavior:"smooth"});
  try{
   const category=mode==="flights"?"flights":mode==="bundles"||section==="hotels"?"stays":section==="all"?"stays":section;
   const response=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({category,origin:mode!=="stays"?origin:undefined,destination,departureDate:departure||undefined,returnDate:returnDate||undefined,travellers:Number(travellers),filters:{preferences,maxBudget:budget||null,rooms:Number(rooms),mode}})});
   const payload=await response.json();if(!response.ok)throw new Error(payload.error||"Search failed");
   setSessionId(payload.search.id);setStatus(payload.message);
   if(mode==="flights"||mode==="bundles"){
    const month=departure?departure.slice(0,7):new Date().toISOString().slice(0,7);
    const r=await fetch("/api/travelpayouts/flights",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({origin,destination,month,limit:8})});
    const data=await r.json();if(r.ok){setOffers(data.offers||[]);setFlightNote(data.note||"Cached Aviasales flight insights.");}else setFlightNote(data.error||"Cached flight data is not available.");
   }
  }catch(err){setStatus(err instanceof Error?err.message:"Search service is temporarily unavailable.");}
 };
 const resetFilters=()=>{setPreferences([]);setBudget("");setSort("recommended");};
 const showAll=()=>{setSection("all");setSubmitted(false);document.getElementById("results")?.scrollIntoView({behavior:"smooth"});};
 const heroImage=["https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=2200&q=90","https://images.unsplash.com/photo-1533105079780-92b9be482077?w=2200&q=90","https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=2200&q=90"][scene];
 return <main className={ar?"site is-rtl":"site"} dir={ar?"rtl":"ltr"}>
  <header className="voy-header">
   <a className="loma-brand" href="/" aria-label="Loma Travel"><img src="/loma-travel-logo.svg" alt="Loma Travel"/><span>LOMA <b>TRAVEL</b></span></a>
   <nav className="voy-nav"><a href="#search">{ar?"اكتشف":"Discover"}</a><a href="#services">{ar?"خدمات السفر":"Travel services"}</a><a href="/partners">{ar?"شركاؤنا":"Our partners"}</a><a href="#destinations">{ar?"الوجهات":"Destinations"}</a></nav>
   <div className="voy-actions">
    <label className="currency-control"><span className="control-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4 4 0 1 0 0 7"/></svg></span><select value={currency} onChange={e=>setCurrency(e.target.value)} aria-label="Currency"><option>USD</option><option>EGP</option><option>SAR</option><option>AED</option><option>EUR</option></select></label>
    <button className="language-control" onClick={()=>setLanguage(ar?"en":"ar")}><svg className="control-icon-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span>{ar?"English":"العربية"}</span></button>
    <button className="wishlist-control" onClick={()=>document.getElementById("destinations")?.scrollIntoView({behavior:"smooth"})} aria-label="Saved destinations"><svg className="control-icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 8.8 2.4Z"/></svg><i>{wishlist.length}</i></button>
    <a className="trips-control" href="#results"><svg className="control-icon-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 5V3h8v2M8 11h8M8 15h5"/></svg><span>{ar?"رحلاتي":"My trips"}</span></a>
   </div>
  </header>
  <section className="voy-hero" style={{backgroundImage:`linear-gradient(90deg,rgba(5,13,29,.83),rgba(5,13,29,.38)),linear-gradient(0deg,rgba(5,13,29,.72),transparent 60%),url("${heroImage}")`}}>
   <div className="voy-hero-inner">
    <div className="hero-topline"><span className="live-dot"/>{ar?"اكتشف العالم — قارن خيارات السفر في مكان واحد":"THE WORLD, OPENED UP · YOUR JOURNEY STARTS HERE"}</div>
    <div className="hero-heading-row"><div><h1>{ar?<>اكتشف العالم،<em> وسافر بأذكى اختيار.</em></>:<>The world is yours.<em> Make every journey count.</em></>}</h1><p>{ar?"قارن الإقامات والرحلات وتجارب السفر من شركاء عالميين، واختر الأنسب لرحلتك.":"Compare stays, flights and experiences from travel partners around the world. Find the option that fits your journey."}</p></div>
     <div className="scene-switcher">{destinations.map((d,i)=><button key={d.name} onClick={()=>setScene(i)} className={scene===i?"active":""}>{ar?d.ar:d.name}</button>)}</div>
    </div>
    <div className="voy-search-card" id="search">
     <div className="search-tabs">
      <button className={mode==="stays"?"active":""} onClick={()=>chooseMode("stays")}><svg className="tab-icon" viewBox="0 0 24 24"><path d="M3 20V8l9-5 9 5v12M3 11h18M7 20v-5h10v5"/></svg><span>{ar?"الفنادق والإقامات":"Stays & hotels"}</span></button>
      <button className={mode==="flights"?"active":""} onClick={()=>chooseMode("flights")}><svg className="tab-icon" viewBox="0 0 24 24"><path d="m2 16 20-8-8 14-3-7-9 1Zm9-1L8 3l3-1 6 11"/></svg><span>{ar?"رحلات الطيران":"Flights"}</span></button>
      <button className={mode==="bundles"?"active":""} onClick={()=>chooseMode("bundles")}><svg className="tab-icon" viewBox="0 0 24 24"><path d="m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2Z"/></svg><span>{ar?"طيران + فندق":"Flight + hotel"}</span><b>BUNDLE</b></button>
      <span className="search-assurance">♧ {ar?"خيارات واضحة وحجز لدى مزود الخدمة":"Clear choices · Book with the provider"}</span>
     </div>
     <form onSubmit={search}>
      <div className="voy-fields">
       {mode!=="stays"&&<label className="voy-field"><small>{ar?"من مطار":"FROM AIRPORT"}</small><span>✈ <input required maxLength={3} value={origin} onChange={e=>setOrigin(e.target.value.toUpperCase())} placeholder="CAI"/></span></label>}
       <label className="voy-field destination-field"><small>{mode==="flights"?(ar?"إلى مطار (رمز IATA)":"TO AIRPORT · IATA"):(ar?"الوجهة أو المدينة أو الفندق":"DESTINATION, CITY OR HOTEL")}</small><span>⌖ <input required value={destination} onChange={e=>setDestination(mode==="flights"?e.target.value.toUpperCase():e.target.value)} placeholder={mode==="flights"?"DXB · LHR · JED":(ar?"إلى أين تريد الذهاب؟":"Where would you like to go?")}/></span></label>
       <label className="voy-field"><small>{mode==="flights"?(ar?"المغادرة":"DEPARTURE"):(ar?"تاريخ الوصول":"CHECK-IN")}</small><input required type="date" value={departure} onChange={e=>setDeparture(e.target.value)}/></label>
       <label className="voy-field"><small>{mode==="flights"?(ar?"العودة":"RETURN"):(ar?"تاريخ المغادرة":"CHECK-OUT")}</small><input type="date" value={returnDate} onChange={e=>setReturnDate(e.target.value)}/></label>
       <label className="voy-field guest-field"><small>{ar?"المسافرون / الغرف":"GUESTS / ROOMS"}</small><span><select value={travellers} onChange={e=>setTravellers(e.target.value)}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n} {ar?"مسافر":"guests"}</option>)}</select><select value={rooms} onChange={e=>setRooms(e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} {ar?"غرفة":"rooms"}</option>)}</select></span></label>
       <button className="voy-submit">{ar?"ابحث الآن":"Search"} <b>↗</b></button>
      </div>
      <div className="search-foot"><span>✓ {ar?"بدون رسوم حجز من Loma Travel":"No booking fees charged by Loma Travel"}</span><span>{ar?"قد تختلف الأسعار النهائية لدى مزود الحجز":"Final prices and availability are confirmed by each provider"}</span></div>
     </form>
    </div>
    <div className="hero-proof"><span>✦ {ar?"شركاء سفر عالميون":"Global travel partners"}</span><span>✦ {ar?"شفافية في الاختيارات":"Transparent choices"}</span><span>✦ {ar?"الحجز لدى المزود":"Provider-direct booking"}</span></div>
   </div>
   <div className="hero-orbit">LOMA <b>✳</b> GO FURTHER</div>
  </section>
  <section className="brand-strip"><span>{ar?"شركاؤنا حول العالم":"TRAVEL PARTNERS AROUND THE WORLD"}</span>{["Aviasales","Klook","Tiqets","KKday","Yesim","Airalo","QEEQ"].map(n=><div key={n}><img src={`https://www.google.com/s2/favicons?domain=${domains[n]}&sz=64`} alt=""/><b>{n}</b></div>)}</section>
  {adVisible&&<section className="sample-ad"><div className="ad-eyebrow">ADVERTISEMENT · SAMPLE PLACEMENT</div><div className="sample-ad-card"><img src={ads[0].image} alt="Travel landscape"/><div><small>LOMA TRAVEL PARTNER SPOTLIGHT</small><h2>{ads[0].title}</h2><p>{ads[0].copy}</p></div><span>Explore ↗</span></div><button className="hide-ad" onClick={()=>setAdVisible(false)}>Hide sample placements</button></section>}
  <section className="voy-section services-section" id="services"><div className="voy-section-head"><div><small>{ar?"كل ما تحتاجه للرحلة":"ONE PLACE FOR THE JOURNEY"}</small><h2>{ar?<>كل تفاصيل رحلتك،<em> في مكان واحد.</em></>:<>Everything you need.<em> All in one journey.</em></>}</h2></div><p>{ar?"من الإقامة إلى التنقل والأنشطة، اكتشف خدمات السفر المتاحة عبر شركائنا.":"From where you stay to how you get around, explore travel services from our partner network."}</p></div><div className="voy-service-grid">{services.map((s,i)=><button key={s.id} className={section===s.id?"voy-service active": "voy-service"} onClick={()=>{setSection(s.id);setMode(s.id==="flights"?"flights":"stays");setSubmitted(false);document.getElementById("results")?.scrollIntoView({behavior:"smooth"});}}><small>0{i+1}</small><b>{s.icon}</b><strong>{ar?s.ar:s.en}</strong><span>{s.note}</span><i>↗</i></button>)}</div></section>
  <section className="voy-section destination-section" id="destinations"><div className="voy-section-head"><div><small>{ar?"إلهام لرحلتك القادمة":"FIND YOUR NEXT SOMEWHERE"}</small><h2>{ar?<>وجهات تستحق<em> أن تعيشها.</em></>:<>Places worth<em> the journey.</em></>}</h2></div><p>{ar?"اختر وجهة لتبدأ استكشاف خيارات السفر المتاحة.":"A little inspiration for your next escape. Choose a destination to start exploring."}</p></div><div className="voy-destination-grid">{destinations.map((d,i)=><article key={d.name} className="voy-destination"><img src={d.image} alt={d.name}/><button className="save-destination" onClick={()=>setWishlist(old=>old.includes(d.name)?old.filter(x=>x!==d.name):[...old,d.name])}>{wishlist.includes(d.name)?"♥":"♡"}</button><div><small>0{i+1} · {ar?"وجهة مختارة":"CURATED DESTINATION"}</small><h3>{ar?d.ar:d.name}</h3><button onClick={()=>{setDestination(d.place);setMode("stays");setSection("hotels");document.getElementById("search")?.scrollIntoView({behavior:"smooth"});}}>{ar?"استكشف الوجهة":"Explore destination"} ↗</button></div></article>)}</div></section>
  <section className="voy-section results-section" id="results"><div className="voy-section-head"><div><small>{submitted?(ar?"نتائج بحثك":"YOUR SEARCH"):(ar?"شبكة شركائنا":"OUR PARTNER NETWORK")}</small><h2>{submitted?(ar?"استكشف خياراتك":"Explore your options"):(section==="all"?(ar?"جميع الشركاء":"All travel partners"):(services.find(s=>s.id===section)?.[ar?"ar":"en"]||"Travel")+" · "+(ar?"الشركاء":"Partners"))}</h2><p>{submitted?(destination+(departure?" · "+departure:"")+(returnDate?" – "+returnDate:"")):(ar?"اختر مزود الخدمة وانتقل إلى موقعه لإتمام الحجز.":"Choose a provider and continue to its booking experience.")}</p></div><button className="all-partners" onClick={showAll}>{ar?"عرض كل الشركاء":"View all partners"} ↗</button></div>
   {submitted&&<div className="search-status" role="status">{status}{sessionId?" · Ref "+sessionId.slice(0,8):""}</div>}
   <div className="voy-results-layout"><aside className="voy-filters"><div><b>{ar?"خصص النتائج":"Fine-tune your choice"}</b><button onClick={resetFilters}>{ar?"إعادة ضبط":"Reset"}</button></div><small>{ar?"ما يهمك":"WHAT MATTERS MOST"}</small>{["Lowest price","Free cancellation","Flexible booking","Top rated","Breakfast included","Pay later"].map(v=><label key={v}><input type="checkbox" checked={preferences.includes(v)} onChange={()=>toggle(v)}/>{v}</label>)}<small>{ar?"الحد الأقصى للميزانية":"MAXIMUM BUDGET"}</small><input className="budget-input" type="number" min="0" placeholder={ar?"بدون حد":"No limit"} value={budget} onChange={e=>setBudget(e.target.value)}/><small>{ar?"ترتيب الشركاء":"ORDER PARTNERS"}</small><select className="sort-input" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="name">Name A–Z</option><option value="mobile">Mobile availability</option></select><p>Filters are preference controls. Live offer-level filtering requires approved provider feeds.</p></aside>
    <div className="voy-provider-results">{section==="hotels"?<div className="hotel-coming"><b>⌂</b><small>HOTEL SEARCH INTEGRATION</small><h3>{ar?"مقارنة الفنادق المباشرة قيد التجهيز":"Hotel comparison is being connected."}</h3><p>{ar?"لن نعرض أسعارًا أو توافرًا غير مؤكد. ستظهر المقارنة المباشرة عند تفعيل مصادر الفنادق المعتمدة.":"We do not invent hotel prices or availability. Live property comparisons will appear when verified hotel search feeds are connected."}</p><a href="/integrations">View integration status ↗</a></div>:<><div className="provider-count"><b>{partners.length} {ar?"شريك":"providers"}</b><span>Affiliate partners · Not live quotes</span></div>{(mode==="flights"||mode==="bundles")&&submitted&&<div className="flight-insights"><small>AVIASALES · CACHED FLIGHT INSIGHTS</small><h3>Flight price insights</h3><p>{flightNote||"Checking cached data…"}</p>{offers.length?offers.map((o,i)=><article key={o.bookingUrl+i}><b>{o.price.toLocaleString()} <small>provider price indicator</small></b><span>{o.departureAt?new Date(o.departureAt).toLocaleDateString():"Date unavailable"} · {o.tripDuration===null?"Duration unavailable":o.tripDuration+" min"}</span><a href={o.bookingUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">Check fare ↗</a></article>):<p>No cached insights returned. Continue to the partner search below.</p>}</div>}<div className="voy-provider-list">{[...partners].sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="mobile"?a.mobile.localeCompare(b.mobile):0).map(p=><article key={p.name}><div className="provider-brand"><span><img src={`https://www.google.com/s2/favicons?domain=${domains[p.name]||"travelpayouts.com"}&sz=128`} alt="" onError={e=>{e.currentTarget.style.display="none"}}/>{p.name.slice(0,1)}</span><div><b>{p.name}</b><small>{p.category.join(" · ")}</small></div></div><div className="provider-reward"><small>PARTNER REWARD</small><b>{p.reward}</b></div><div className="provider-reward"><small>PLATFORM</small><b>{p.mobile==="web-and-app"?"Web + app":"Web"}</b></div>{p.shortUrl?<a href={`/api/partners/${p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}/go${sessionId?"?sessionId="+encodeURIComponent(sessionId)+"&destination="+encodeURIComponent(destination):""}`} target="_blank" rel="sponsored nofollow noopener noreferrer">Visit partner ↗</a>:<span className="pending-provider">Link pending</span>}</article>)}</div>{adVisible&&<div className="inline-sample-ad"><img src={ads[1].image} alt="Travel experience"/><div><small>ADVERTISEMENT · SAMPLE</small><b>{ads[1].title}</b><span>{ads[1].copy}</span></div></div>}<p className="affiliate-disclosure">Loma Travel may earn a commission when you book through a partner link. Partner reward rates are affiliate terms, not customer discounts. Prices and availability are confirmed by the booking provider.</p></>}</div>
   </div>
  </section>
  <section className="voy-editorial"><div><small>THE LOMA TRAVEL PROMISE</small><h2>{ar?<>سافر أبعد،<em> واختر بذكاء.</em></>:<>Travel further.<em> Choose better.</em></>}</h2></div><p>{ar?"نساعدك على اكتشاف خيارات السفر ومقارنة مزودي الخدمة بوضوح. نركز على تجربة المسافر وشفافية الشروط، لا على العمولة.":"We make travel choices easier to understand. Explore providers, compare the details that matter, and book directly with the provider. Our goal is to put the traveller first."}</p></section>
  <footer className="voy-footer"><div className="footer-main"><div className="footer-brand"><img src="/loma-travel-logo.svg" alt="Loma Travel"/><strong>{ar?"رحلتك تبدأ باختيار أذكى.":"Your journey starts with a smarter choice."}</strong><p>{ar?"اكتشف وقارن خدمات السفر من شركائنا حول العالم، ثم احجز مباشرة لدى مزود الخدمة.":"Discover and compare travel services from partners around the world, then book directly with the provider."}</p><div className="footer-trust"><span><svg viewBox="0 0 24 24"><path d="m12 3 8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"/><path d="m8 12 2.5 2.5L16 9"/></svg>{ar?"وضوح وشفافية":"Clear and transparent"}</span><span><svg viewBox="0 0 24 24"><path d="M3 12h18M13 4l8 8-8 8"/></svg>{ar?"الحجز لدى المزود":"Book with providers"}</span></div></div><div className="footer-column"><h3>{ar?"استكشف":"Explore"}</h3><a href="#services">{ar?"خدمات السفر":"Travel services"}</a><a href="#destinations">{ar?"الوجهات":"Destinations"}</a><a href="#search">{ar?"ابحث عن رحلة":"Search travel"}</a></div><div className="footer-column"><h3>{ar?"الشركة والشركاء":"Company & partners"}</h3><a href="/partners">{ar?"شركاؤنا":"Our partners"}</a><a href="/integrations">{ar?"التكاملات":"Integrations"}</a></div><div className="footer-column"><h3>{ar?"الشفافية":"Transparency"}</h3><p className="footer-note">{ar?"قد نحصل على عمولة عند الحجز عبر بعض روابط الشركاء، دون تكلفة إضافية عليك. الأسعار والتوافر يؤكدهما مزود الخدمة.":"We may earn a commission from some partner links at no extra cost to you. Providers confirm final prices and availability."}</p></div></div><div className="footer-bottom"><span>© 2026 Loma Travel. {ar?"جميع الحقوق محفوظة.":"All rights reserved."}</span><span>{ar?"نساعدك على السفر أبعد، والاختيار بذكاء.":"Travel further. Choose better."}</span></div></footer>
 </main>;
}
