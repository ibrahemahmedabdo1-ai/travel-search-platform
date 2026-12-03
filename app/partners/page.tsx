"use client";

import Link from "next/link";
import { affiliatePartners } from "@/lib/affiliate-partners";

const domains: Record<string,string> = {
  "Booking.com":"booking.com",
  Aviasales:"aviasales.com",Klook:"klook.com",Tiqets:"tiqets.com",KKday:"kkday.com",WeGoTrip:"wegotrip.com",
  "Go City":"gocity.com","Welcome Pickups":"welcomepickups.com",GetTransfer:"gettransfer.com",Kiwitaxi:"kiwitaxi.com",
  "intui.travel":"intui.travel",Localrent:"localrent.com",GetRentacar:"getrentacar.com",EconomyBookings:"economybookings.com",
  QEEQ:"qeeq.com","Auto Europe":"autoeurope.eu",BikesBooking:"bikesbooking.com",Yesim:"yesim.tech",GigSky:"gigsky.com",
  Airalo:"airalo.com",Drimsim:"drimsim.com",Saily:"saily.com","Radical Storage":"radicalstorage.com",Compensair:"compensair.com"
};
const categoryNames: Record<string,string> = {stays:"Hotels & stays",flights:"Flights",activities:"Things to do",transfers:"Transfers",cars:"Car rental",esim:"eSIM",storage:"Luggage storage",insurance:"Travel extras",tours:"Tours",bikes:"Bike rental"};

export default function PartnersPage(){
  return <main className="partners-page">
    <header className="header">
      <Link className="brand" href="/" aria-label="Loma Travel home"><img className="brand-logo" src="/loma-travel-logo.svg" alt="Loma Travel" /></Link>
      <nav className="nav"><Link href="/">Discover</Link><a href="/#services">Travel services</a><Link href="/partners">Our partners</Link></nav>
      <Link className="my-trips" href="/">Back to search ↗</Link>
    </header>
    <section className="partners-hero">
      <div className="partners-hero-image"/>
      <div className="partners-hero-copy"><span>THE LOMA TRAVEL NETWORK</span><h1>Good journeys<br/><i>start with choice.</i></h1><p>Meet the travel brands in our network. Explore trusted booking destinations across flights, stays, car hire, experiences, transfers and travel connectivity.</p><div className="partner-stats"><div><b>{affiliatePartners.length}</b><small>TRAVEL BRANDS</small></div><div><b>8</b><small>TRAVEL CATEGORIES</small></div><div><b>Worldwide</b><small>DESTINATIONS</small></div></div></div>
    </section>
    <section className="partners-intro"><div><span>OUR PARTNERS</span><h2>Explore the brands<br/>behind your next trip.</h2></div><p>Loma Travel helps you discover travel providers in one place. When you choose a brand, booking and payment take place on that provider’s website. Some links may earn Loma Travel a commission.</p></section>
    <section className="partners-grid-wrap"><div className="partners-grid">{affiliatePartners.map((p,i)=><article className="partner-brand-card" key={p.name}><div className="partner-card-top"><span className="partner-index">{String(i+1).padStart(2,"0")}</span><div className="partner-big-logo"><img src={"https://www.google.com/s2/favicons?domain="+(domains[p.name]??"travelpayouts.com")+"&sz=128"} alt={p.name+" logo"} onError={e=>{e.currentTarget.style.display="none";}}/><span>{p.name.slice(0,1)}</span></div><span className="partner-arrow">↗</span></div><h3>{p.name}</h3><div className="partner-categories">{p.category.map(c=><span key={c}>{categoryNames[c]??c}</span>)}</div><div className="partner-card-bottom"><span>{p.mobile==="web-and-app"?"Web & app":"Web booking"}</span>{p.shortUrl?<a href={`/api/partners/${p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}/go`} target="_blank" rel="sponsored nofollow noopener noreferrer">Visit website ↗</a>:<span className="partner-pending">Link coming soon</span>}</div></article>)}</div></section>
    <section className="partner-cta"><div><span>COMPARE WITH CONFIDENCE</span><h2>Your trip. Your call.</h2><p>Browse travel services and choose the provider that suits your plans.</p></div><Link href="/#search">Start exploring ↗</Link></section>
    <footer className="footer"><div className="footer-brand"><Link className="brand" href="/" aria-label="Loma Travel home"><img className="brand-logo" src="/loma-travel-logo.svg" alt="Loma Travel" /></Link><span>Travel further. Choose better.</span></div><div className="footer-links"><Link href="/partners">Our travel partners</Link><Link href="/#services">Explore services</Link><Link href="/#about">About Loma Travel</Link></div><small>© 2026 Loma Travel · Affiliate disclosure · Privacy · Terms</small></footer>
  </main>;
}
