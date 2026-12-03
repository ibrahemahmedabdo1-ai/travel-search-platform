export type TravelCategory =
  | "stays"
  | "flights"
  | "activities"
  | "transfers"
  | "cars"
  | "esim"
  | "storage"
  | "insurance"
  | "tours"
  | "bikes";

export type AffiliatePartner = {
  name: string;
  category: TravelCategory[];
  reward: string;
  mobile: "web-and-app" | "web-only";
  shortUrl: string;
  affiliateUrl: string;
};

export const affiliatePartners: AffiliatePartner[] = [
  { name: "Booking.com", category: ["stays"], reward: "Application pending", mobile: "web-only", shortUrl: "", affiliateUrl: "" },
  { name: "Aviasales", category: ["flights"], reward: "40%", mobile: "web-and-app", shortUrl: "https://aviasales.tpo.lv/9P50J2Iu", affiliateUrl: "https://tp.media/r?campaign_id=100&marker=815873&p=4114&trs=610549&u=https%3A%2F%2Faviasales.com" },
  { name: "Klook", category: ["activities", "tours"], reward: "2–5%", mobile: "web-and-app", shortUrl: "https://klook.tpo.lv/gB39vx1Q", affiliateUrl: "https://tp.media/r?campaign_id=137&marker=815873&p=4110&trs=610549&u=https%3A%2F%2Fklook.com" },
  { name: "Tiqets", category: ["activities"], reward: "3.5–8%", mobile: "web-and-app", shortUrl: "https://tiqets.tpo.lv/3uDjr24B", affiliateUrl: "https://tp.media/r?campaign_id=89&marker=815873&p=2074&trs=610549&u=https%3A%2F%2Ftiqets.com" },
  { name: "KKday", category: ["activities", "tours"], reward: "1–3%", mobile: "web-and-app", shortUrl: "https://kkday.tpo.lv/kRYhsTcl", affiliateUrl: "https://tp.media/r?campaign_id=633&marker=815873&p=9074&trs=610549&u=https%3A%2F%2Fkkday.com" },
  { name: "WeGoTrip", category: ["activities", "tours"], reward: "6.64–41.5%", mobile: "web-and-app", shortUrl: "https://wegotrip.tpo.lv/GyCV0F6O", affiliateUrl: "https://tp.media/r?campaign_id=150&marker=815873&p=4487&trs=610549&u=https%3A%2F%2Fwegotrip.com" },
  { name: "Go City", category: ["activities", "tours"], reward: "3.4–6%", mobile: "web-only", shortUrl: "https://gocity.tpo.lv/dQRf5rAr", affiliateUrl: "https://tp.media/r?campaign_id=62&marker=815873&p=1942&trs=610549&u=https%3A%2F%2Fgocity.com" },
  { name: "Welcome Pickups", category: ["transfers", "activities"], reward: "8–9%", mobile: "web-only", shortUrl: "https://tpo.lv/a2bCFBvu", affiliateUrl: "https://tp.media/r?campaign_id=627&marker=815873&p=8919&trs=610549&u=https%3A%2F%2Fwelcomepickups.com" },
  { name: "GetTransfer", category: ["transfers"], reward: "4–25%", mobile: "web-and-app", shortUrl: "https://gettransfer.tpo.lv/DQnoKQw8", affiliateUrl: "https://tp.media/r?campaign_id=147&marker=815873&p=4439&trs=610549&u=https%3A%2F%2Fgettransfer.com" },
  { name: "Kiwitaxi", category: ["transfers"], reward: "9–11%", mobile: "web-only", shortUrl: "https://kiwitaxi.tpo.lv/yVvsNOUJ", affiliateUrl: "https://tp.media/r?campaign_id=1&marker=815873&p=647&trs=610549&u=https%3A%2F%2Fkiwitaxi.com" },
  { name: "intui.travel", category: ["transfers"], reward: "10%", mobile: "web-only", shortUrl: "https://intui.tpo.lv/398OgGcH", affiliateUrl: "https://tp.media/r?campaign_id=22&marker=815873&p=657&trs=610549&u=https%3A%2F%2Fintui.travel" },
  { name: "Localrent", category: ["cars"], reward: "7.5–10%", mobile: "web-only", shortUrl: "https://localrent.tpo.lv/OT2FsW6V", affiliateUrl: "https://tp.media/r?campaign_id=87&marker=815873&p=2043&trs=610549&u=https%3A%2F%2Flocalrent.com%2Fen" },
  { name: "GetRentacar", category: ["cars"], reward: "10%", mobile: "web-and-app", shortUrl: "https://getrentacar.tpo.lv/9bvQknlv", affiliateUrl: "https://tp.media/r?campaign_id=222&marker=815873&p=5996&trs=610549&u=https%3A%2F%2Fgetrentacar.com" },
  { name: "EconomyBookings", category: ["cars"], reward: "3–8%", mobile: "web-only", shortUrl: "https://economybookings.tpo.lv/KZ3tS8Ye", affiliateUrl: "https://tp.media/r?campaign_id=10&marker=815873&p=2018&trs=610549&u=https%3A%2F%2Fwww.economybookings.com" },
  { name: "QEEQ", category: ["cars"], reward: "5–10%", mobile: "web-only", shortUrl: "https://qeeq.tpo.lv/xPjUxGIq", affiliateUrl: "https://tp.media/r?campaign_id=172&marker=815873&p=4845&trs=610549&u=https%3A%2F%2Fqeeq.com" },
  { name: "Auto Europe", category: ["cars"], reward: "4.4–8%", mobile: "web-only", shortUrl: "https://autoeurope.tpo.lv/4JtXmL5N", affiliateUrl: "https://tp.media/r?campaign_id=143&marker=815873&p=4354&trs=610549&u=https%3A%2F%2Fautoeurope.eu" },
  { name: "BikesBooking", category: ["bikes", "cars"], reward: "4%", mobile: "web-only", shortUrl: "https://bikesbooking.tpo.lv/YrbUPkd9", affiliateUrl: "https://tp.media/r?campaign_id=57&marker=815873&p=1767&trs=610549&u=https%3A%2F%2Fbikesbooking.com" },
  { name: "Yesim", category: ["esim"], reward: "18%", mobile: "web-and-app", shortUrl: "https://yesim.tpo.lv/EkWn8gRi", affiliateUrl: "https://tp.media/r?campaign_id=224&marker=815873&p=5998&trs=610549&u=https%3A%2F%2Fyesim.tech" },
  { name: "GigSky", category: ["esim"], reward: "20%", mobile: "web-and-app", shortUrl: "", affiliateUrl: "" },
  { name: "Airalo", category: ["esim"], reward: "12%", mobile: "web-only", shortUrl: "https://airalo.tpo.lv/gwzVKu44", affiliateUrl: "https://tp.media/r?campaign_id=541&marker=815873&p=8310&trs=610549&u=https%3A%2F%2Fairalo.com" },
  { name: "Drimsim", category: ["esim"], reward: "€8 fixed", mobile: "web-only", shortUrl: "https://drimsim.tpo.lv/RRQXFYl6", affiliateUrl: "https://tp.media/r?campaign_id=102&marker=815873&p=2762&trs=610549&u=https%3A%2F%2Fw1.drimsim.com" },
  { name: "Saily", category: ["esim"], reward: "15%", mobile: "web-and-app", shortUrl: "https://saily.tpo.lv/yVA9F5rj", affiliateUrl: "https://tp.media/r?campaign_id=629&marker=815873&p=8979&trs=610549&u=https%3A%2F%2Fsaily.com" },
  { name: "Radical Storage", category: ["storage"], reward: "8%", mobile: "web-and-app", shortUrl: "https://radicalstorage.tpo.lv/mRdhuf6B", affiliateUrl: "https://tp.media/r?campaign_id=209&marker=815873&p=5867&trs=610549&u=https%3A%2F%2Fradicalstorage.com" },
  { name: "Compensair", category: ["insurance", "flights"], reward: "€5–12 fixed", mobile: "web-only", shortUrl: "https://compensair.tpo.lv/c4UUfwV3", affiliateUrl: "https://tp.media/r?campaign_id=86&marker=815873&p=4129&trs=610549&u=https%3A%2F%2Fcompensair.com" },
];

export const affiliateTracking = {
  accountId: "815873",
  marker: "815873",
  trs: "610549",
  driveScriptId: "travelpayouts-drive",
};
