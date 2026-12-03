"use client";

import Link from "next/link";
import { useState } from "react";

type Card = { title: string; subtitle: string; image: string; tag: string };
type PageData = { eyebrow: string; title: string; accent: string; intro: string; cta: string; cards: Card[] };

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;
const pages: Record<string, PageData> = {
  stays: { eyebrow:"CURATED STAYS", title:"إقامات استثنائية،", accent:"تبدأ منها الحكاية.", intro:"اكتشف فنادق ومنتجعات وإقامات مختارة بعناية، وقارن خيارات الشركاء قبل الحجز.", cta:"استكشف الإقامات", cards:[
    {title:"فنادق المدينة",subtitle:"إقامات مميزة بالقرب من أهم المعالم",image:image("photo-1566073771259-6a8506099945"),tag:"فنادق"},
    {title:"منتجعات شاطئية",subtitle:"مساحات هادئة وإطلالات مفتوحة",image:image("photo-1571896349842-33c89424de2d"),tag:"منتجعات"},
    {title:"إقامات بتصميم فريد",subtitle:"تجارب إقامة خارج المألوف",image:image("photo-1510798831971-661eb04b3739"),tag:"مختارة"}
  ]},
  flights: { eyebrow:"FLIGHT DISCOVERY", title:"اعثر على رحلتك،", accent:"وقارن بذكاء.", intro:"استكشف خيارات الطيران ومؤشرات الأسعار المتاحة عبر شركائنا. الأسعار والتوافر النهائيان لدى مزود الحجز.", cta:"ابحث عن رحلات", cards:[
    {title:"رحلات دولية",subtitle:"قارن مسارات السفر بين المدن",image:image("photo-1436491865332-7a61a109cc05"),tag:"طيران"},
    {title:"وجهات بلا توقف",subtitle:"اكتشف خيارات الرحلات المباشرة",image:image("photo-1474302770737-173ee21bab63"),tag:"مسارات"},
    {title:"سفر بمرونة",subtitle:"خيارات متعددة لمواعيد رحلتك",image:image("photo-1436491865332-7a61a109cc05"),tag:"مرونة"}
  ]},
  packages: { eyebrow:"FLIGHT + STAY", title:"رحلتك كاملة،", accent:"في تجربة واحدة.", intro:"خطط لإقامة ورحلة متناسقتين، واستكشف خيارات السفر من مكان واحد.", cta:"اكتشف الباقات", cards:[
    {title:"عطلات المدينة",subtitle:"رحلة قصيرة بإقامة في قلب المدينة",image:image("photo-1519501025264-65ba15a82390"),tag:"مدينة"},
    {title:"عطلات الشاطئ",subtitle:"إقامة مريحة بجوار البحر",image:image("photo-1500375592092-40eb2168fd21"),tag:"شاطئ"},
    {title:"رحلات الاسترخاء",subtitle:"وقت هادئ بعيداً عن الروتين",image:image("photo-1540541338287-41700207dee6"),tag:"استرخاء"}
  ]},
  destinations: { eyebrow:"THE WORLD, WELL CHOSEN", title:"وجهات تلهمك،", accent:"في كل موسم.", intro:"من المدن النابضة إلى الشواطئ الهادئة، ابدأ رحلتك باكتشاف المكان المناسب لك.", cta:"اكتشف الوجهات", cards:[
    {title:"دبي، الإمارات",subtitle:"مدينة تجمع التصميم والتجارب",image:image("photo-1512453979798-5ea266f8880c"),tag:"الشرق الأوسط"},
    {title:"سانتوريني، اليونان",subtitle:"قرى بيضاء وإطلالات بحرية",image:image("photo-1533105079780-92b9be482077"),tag:"أوروبا"},
    {title:"كيوتو، اليابان",subtitle:"ثقافة عريقة وحدائق هادئة",image:image("photo-1493976040374-85c8e12f0c0e"),tag:"آسيا"}
  ]},
  experiences: { eyebrow:"THINGS TO DO", title:"عِش المكان،", accent:"ولا تكتفِ بزيارته.", intro:"جولات وأنشطة وتجارب محلية تساعدك على اكتشاف كل وجهة بطريقتك.", cta:"استكشف التجارب", cards:[
    {title:"جولات المدينة",subtitle:"اكتشف القصص والأماكن المحلية",image:image("photo-1519501025264-65ba15a82390"),tag:"جولات"},
    {title:"مغامرات الطبيعة",subtitle:"تجارب في الهواء الطلق",image:image("photo-1470770841072-f978cf4d019e"),tag:"مغامرة"},
    {title:"ثقافة ومتاحف",subtitle:"فن وتاريخ وتجارب أصيلة",image:image("photo-1566139884669-5b1f7b7b5e5f"),tag:"ثقافة"}
  ]},
  transfers: { eyebrow:"AIRPORT & CITY TRANSFERS", title:"تنقّل براحة،", accent:"من أول الطريق.", intro:"اكتشف خيارات النقل من وإلى المطار وبين المدن، وفق الوجهة ومزود الخدمة.", cta:"استكشف التنقلات", cards:[
    {title:"استقبال المطار",subtitle:"ابدأ رحلتك بانتقال مرتب",image:image("photo-1511919884226-fd3cad34687c"),tag:"مطار"},
    {title:"سيارة خاصة",subtitle:"تنقل مريح وخصوصية أكبر",image:image("photo-1449965408869-eaa3f722e40d"),tag:"خاص"},
    {title:"تنقل بين المدن",subtitle:"خطط للانتقال بين وجهاتك",image:image("photo-1500530855697-b586d89ba3ee"),tag:"مدن"}
  ]},
  "car-rentals": { eyebrow:"DRIVE YOUR JOURNEY", title:"الطريق لك،", accent:"والاختيار أوسع.", intro:"قارن خيارات استئجار السيارات حسب الوجهة ونوع الرحلة وشروط المزود.", cta:"استكشف السيارات", cards:[
    {title:"سيارات اقتصادية",subtitle:"حل عملي للتنقل اليومي",image:image("photo-1503376780353-7e6692767b70"),tag:"اقتصادي"},
    {title:"سيارات عائلية",subtitle:"مساحة وراحة للرحلات",image:image("photo-1549317661-bd32c8ce0db2"),tag:"عائلي"},
    {title:"سيارات مميزة",subtitle:"تجربة قيادة مختلفة",image:image("photo-1503736334956-4c8f8e92946d"),tag:"مميز"}
  ]},
  esim: { eyebrow:"STAY CONNECTED", title:"ابقَ متصلاً،", accent:"أينما وصلت.", intro:"تعرّف على خيارات شرائح eSIM للسفر، وتحقق من التغطية والباقات لدى الشريك قبل الشراء.", cta:"قارن شرائح السفر", cards:[
    {title:"eSIM للشرق الأوسط",subtitle:"خيارات اتصال لوجهات المنطقة",image:image("photo-1516321318423-f06f85e504b3"),tag:"منطقة"},
    {title:"eSIM لأوروبا",subtitle:"اتصال أثناء التنقل بين الدول",image:image("photo-1519608487953-e999c86e7455"),tag:"أوروبا"},
    {title:"باقات عالمية",subtitle:"خيارات لرحلات متعددة الوجهات",image:image("photo-1526778548025-fa2f459cd5c1"),tag:"عالمي"}
  ]},
  insurance: { eyebrow:"TRAVEL WITH CONFIDENCE", title:"سافر مطمئناً،", accent:"واستعد لما هو غير متوقع.", intro:"استكشف خيارات تأمين السفر لدى مزودين متخصصين، واقرأ التغطيات والاستثناءات قبل الاختيار.", cta:"استكشف التأمين", cards:[
    {title:"تأمين الرحلات",subtitle:"تعرف على خيارات التغطية",image:image("photo-1488646953014-85cb44e25828"),tag:"رحلات"},
    {title:"تأمين العائلة",subtitle:"خيارات تناسب السفر الجماعي",image:image("photo-1511895426328-dc8714191300"),tag:"عائلة"},
    {title:"مساعدة أثناء السفر",subtitle:"راجع خدمات الدعم المتاحة",image:image("photo-1516321318423-f06f85e504b3"),tag:"دعم"}
  ]},
  storage: { eyebrow:"TRAVEL LIGHT", title:"اترك حقائبك،", accent:"واستمتع بالمدينة.", intro:"ابحث عن خدمات تخزين الأمتعة في وجهتك من خلال شركاء متخصصين، مع مراجعة المواقع وساعات العمل.", cta:"ابحث عن تخزين", cards:[
    {title:"تخزين قرب المحطات",subtitle:"تحرك بسهولة خلال يومك",image:image("photo-1473448912268-2022ce9509d8"),tag:"محطات"},
    {title:"تخزين وسط المدينة",subtitle:"اكتشف نقاط التخزين القريبة",image:image("photo-1519501025264-65ba15a82390"),tag:"مدينة"},
    {title:"تخزين قرب المعالم",subtitle:"استمتع بوقتك دون أمتعة",image:image("photo-1533105079780-92b9be482077"),tag:"معالم"}
  ]},
  partners: { eyebrow:"OUR TRAVEL NETWORK", title:"شركاء الرحلة،", accent:"في مكان واحد.", intro:"تعرّف على مزودي الخدمات وبرامج الشراكة التي نعرض روابطها أو نعمل على تفعيلها. ظهور الشعار لا يعني بالضرورة تفعيل الحجز المباشر.", cta:"تصفح الشركاء", cards:[
    {title:"Booking.com",subtitle:"الإقامة — طلب الانضمام قيد المراجعة",image:image("photo-1566073771259-6a8506099945"),tag:"قيد المراجعة"},
    {title:"Klook",subtitle:"أنشطة وتجارب وخدمات سفر",image:image("photo-1530789253388-582c481c54b0"),tag:"شريك إحالة"},
    {title:"Travelpayouts",subtitle:"روابط وبرامج سفر تابعة",image:image("photo-1436491865332-7a61a109cc05"),tag:"منصة شراكات"}
  ]},
  about: { eyebrow:"THE LOMA POINT OF VIEW", title:"نؤمن أن السفر،", accent:"يبدأ بالاختيار الصحيح.", intro:"Loma Travel منصة لاكتشاف خيارات السفر ومقارنتها عبر شركاء متعددين، بهدف جعل التخطيط أوضح وأسهل.", cta:"اكتشف خدماتنا", cards:[
    {title:"اكتشف",subtitle:"استلهم وجهتك وخيارات رحلتك",image:image("photo-1470770841072-f978cf4d019e"),tag:"01"},
    {title:"قارن",subtitle:"راجع التفاصيل لدى مزودي الخدمة",image:image("photo-1488646953014-85cb44e25828"),tag:"02"},
    {title:"احجز",subtitle:"أكمل الحجز لدى الشريك المختار",image:image("photo-1436491865332-7a61a109cc05"),tag:"03"}
  ]},
  contact: { eyebrow:"WE'RE HERE TO HELP", title:"لديك سؤال؟", accent:"يسعدنا التواصل.", intro:"تواصل معنا للاستفسارات العامة أو الشراكات أو الدعم المتعلق باستخدام Loma Travel.", cta:"راسل فريق Loma", cards:[
    {title:"استفسارات عامة",subtitle:"لأي سؤال حول المنصة",image:image("photo-1488646953014-85cb44e25828"),tag:"عام"},
    {title:"الشراكات",subtitle:"للتعاون وبرامج الإحالة",image:image("photo-1521737711867-e3b97375f902"),tag:"شراكات"},
    {title:"مساعدة",subtitle:"معلومات حول البحث وروابط الحجز",image:image("photo-1556761175-b413da4baf72"),tag:"دعم"}
  ]},
  "my-trips": { eyebrow:"YOUR TRAVEL SPACE", title:"رحلاتك،", accent:"مرتبة في مكان واحد.", intro:"احتفظ بالروابط والخيارات التي تهمك. حجوزات الشركاء تتم إدارتها لدى مزود الحجز نفسه.", cta:"ابدأ الاستكشاف", cards:[
    {title:"قائمة الأمنيات",subtitle:"اجمع الخيارات التي ترغب بمراجعتها",image:image("photo-1470770841072-f978cf4d019e"),tag:"حفظ"},
    {title:"روابط الحجز",subtitle:"ارجع إلى مواقع مزودي الخدمة",image:image("photo-1488646953014-85cb44e25828"),tag:"روابط"},
    {title:"مساعدة في رحلتك",subtitle:"اعرف كيف تستخدم Loma Travel",image:image("photo-1521737711867-e3b97375f902"),tag:"مساعدة"}
  ]}
};

const labels = [
  ["stays","الإقامات"],["flights","الطيران"],["packages","باقات السفر"],["destinations","الوجهات"],
  ["experiences","الأنشطة"],["transfers","التنقلات"],["car-rentals","تأجير السيارات"],["esim","شرائح eSIM"]
];

export default function LomaSectionPage({ slug }: { slug: string }) {
  const data = pages[slug];
  const [query,setQuery] = useState("");
  const [destination,setDestination] = useState("");
  const [date,setDate] = useState("");
  if (!data) return <main className="loma-page"><div className="loma-wrap"><p>LOMA TRAVEL</p><h1>هذه الصفحة غير متاحة حالياً</h1><Link href="/">العودة للرئيسية ←</Link></div></main>;
  return <main className="loma-page" dir="rtl">
    <header className="loma-header"><Link href="/" className="loma-brand"><img src="/loma-travel-logo.svg" alt="Loma Travel"/></Link><nav>{labels.map(([href,label])=><Link key={href} href={`/${href}`}>{label}</Link>)}</nav><div className="loma-head-actions"><Link href="/my-trips">رحلاتي ♡</Link><Link className="loma-home" href="/">الرئيسية</Link></div></header>
    <section className="loma-hero"><div className="loma-hero-photo" style={{backgroundImage:`linear-gradient(90deg,rgba(8,22,37,.88),rgba(8,22,37,.40)),url('${data.cards[0].image}')`}}/><div className="loma-hero-inner"><span className="loma-kicker">{data.eyebrow}</span><h1>{data.title}<br/><i>{data.accent}</i></h1><p>{data.intro}</p><div className="loma-search"><label><small>إلى أين تريد الذهاب؟</small><input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="المدينة أو الوجهة"/></label><label><small>موعد الرحلة</small><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label><small>ابحث عن خيار</small><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="فندق، نشاط، خدمة..."/></label><button onClick={()=>document.getElementById("loma-options")?.scrollIntoView({behavior:"smooth"})}>استكشف الخيارات ↗</button></div><div className="loma-trust"><span>خيارات من شركاء متعددين</span><span>مقارنة واضحة</span><span>إكمال الحجز لدى المزود</span></div></div></section>
    <section className="loma-wrap" id="loma-options"><div className="loma-section-head"><div><span className="loma-kicker dark">EXPLORE LOMA</span><h2>{data.cta}</h2></div><span>اكتشف • قارن • اختر</span></div><div className="loma-grid">{data.cards.filter(c=>(c.title+" "+c.subtitle+" "+c.tag).toLowerCase().includes(query.toLowerCase())).map((card,i)=><article className="loma-card" key={card.title}><div className="loma-card-image" style={{backgroundImage:`url('${card.image}')`}}><span>{card.tag}</span></div><div className="loma-card-copy"><h3>{card.title}</h3><p>{card.subtitle}</p><Link href={`/?category=${slug}&item=${encodeURIComponent(card.title)}`}>استكشف التفاصيل <b>↗</b></Link></div></article>)}</div></section>
    <section className="loma-cta"><span className="loma-kicker">PLAN WITH CLARITY</span><h2>رحلتك القادمة تبدأ <i>من هنا.</i></h2><Link href="/">العودة إلى Loma Travel ↗</Link></section>
    <footer className="loma-footer"><Link href="/" className="loma-brand"><img src="/loma-travel-logo.svg" alt="Loma Travel"/></Link><div>{labels.map(([href,label])=><Link key={href} href={`/${href}`}>{label}</Link>)}</div><p>© {new Date().getFullYear()} Loma Travel. اكتشف أكثر، وسافر أفضل.</p></footer>
    <style jsx global>{`
      .loma-page{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:Arial,'Cairo',sans-serif}
      .loma-header{height:82px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(18px,5vw,80px);gap:24px;border-bottom:1px solid #e2e8f0;position:relative;z-index:2}
      .loma-brand img{width:170px;height:54px;object-fit:contain}
      .loma-header nav{display:flex;gap:clamp(10px,2vw,28px);flex-wrap:wrap}.loma-header nav a,.loma-head-actions a{font-size:12px;text-decoration:none;color:#475569}
      .loma-head-actions{display:flex;align-items:center;gap:15px}.loma-home{background:#0b1120;color:#fff!important;padding:12px 18px;border-radius:4px}
      .loma-hero{min-height:620px;position:relative;background:#0b1120;color:#fff;overflow:hidden}.loma-hero-photo{position:absolute;inset:0;background-position:center;background-size:cover;transform:scale(1.02)}
      .loma-hero-inner{position:relative;max-width:1380px;margin:auto;padding:92px clamp(20px,6vw,90px) 60px}
      .loma-kicker{font-size:10px;letter-spacing:2px;color:#e4c98c;font-weight:700}.loma-kicker.dark{color:#9a7a3d}
      .loma-hero h1{font-size:clamp(42px,6vw,76px);line-height:1.16;letter-spacing:-2px;font-weight:600;margin:22px 0}.loma-hero h1 i,.loma-cta h2 i{font-family:Georgia,serif;color:#e7cc91;font-weight:400}
      .loma-hero-inner>p{font-size:15px;line-height:2;color:#e2e8f0;max-width:620px}
      .loma-search{display:grid;grid-template-columns:1.2fr 1fr 1.2fr auto;background:#fff;color:#0f172a;padding:10px;border-radius:8px;gap:8px;max-width:1050px;margin-top:34px;box-shadow:0 22px 60px #0005}
      .loma-search label{padding:10px 14px;border-left:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;min-width:0}.loma-search small{font-size:10px;color:#64748b;font-weight:700}.loma-search input{border:0;outline:0;font:inherit;font-size:13px;min-width:0;width:100%;color:#0f172a}
      .loma-search button{border:0;border-radius:5px;background:#1d4ed8;color:#fff;padding:0 25px;font-weight:700;cursor:pointer}
      .loma-trust{display:flex;gap:25px;margin-top:22px;color:#e2e8f0;font-size:11px}.loma-trust span:before{content:'✦';color:#e4c98c;margin-left:8px}
      .loma-wrap{max-width:1380px;margin:auto;padding:75px clamp(20px,6vw,90px)}
      .loma-section-head{display:flex;align-items:end;justify-content:space-between;margin-bottom:28px}.loma-section-head h2{font-size:32px;margin:10px 0 0}.loma-section-head>span{font-size:11px;color:#64748b}
      .loma-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
      .loma-card{background:#fff;border:1px solid #e7ebf0;border-radius:8px;overflow:hidden;box-shadow:0 10px 28px #0f172a0a;transition:transform .2s,box-shadow .2s}.loma-card:hover{transform:translateY(-5px);box-shadow:0 18px 36px #0f172a16}
      .loma-card-image{height:245px;background-size:cover;background-position:center;position:relative}.loma-card-image span{position:absolute;top:16px;right:16px;background:#fff;color:#0f172a;padding:8px 12px;border-radius:30px;font-size:10px;font-weight:700}
      .loma-card-copy{padding:22px}.loma-card-copy h3{font-size:19px;margin:0 0 8px}.loma-card-copy p{font-size:12px;color:#64748b;min-height:24px}.loma-card-copy a{display:inline-flex;gap:12px;color:#1d4ed8;text-decoration:none;font-size:12px;font-weight:700;margin-top:12px}
      .loma-cta{background:#0b1120;color:#fff;text-align:center;padding:70px 20px}.loma-cta h2{font-size:clamp(28px,4vw,44px);margin:14px 0 25px}.loma-cta a{display:inline-block;color:#0b1120;background:#e7cc91;text-decoration:none;padding:14px 22px;border-radius:4px;font-size:12px;font-weight:700}
      .loma-footer{background:#fff;padding:30px clamp(20px,5vw,80px);display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;border-top:1px solid #e2e8f0}.loma-footer>div{display:flex;gap:18px;flex-wrap:wrap}.loma-footer>div a{font-size:11px;color:#64748b;text-decoration:none}.loma-footer p{font-size:10px;color:#94a3b8}
      @media(max-width:900px){.loma-header nav{display:none}.loma-search{grid-template-columns:1fr 1fr}.loma-search button{min-height:48px}.loma-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:600px){.loma-header{height:70px}.loma-brand img{width:135px}.loma-head-actions{gap:8px}.loma-head-actions a{font-size:10px}.loma-hero{min-height:680px}.loma-hero-inner{padding-top:78px}.loma-search{grid-template-columns:1fr}.loma-search label{border-left:0;border-bottom:1px solid #e2e8f0}.loma-search button{min-height:50px}.loma-trust{flex-direction:column;gap:10px}.loma-grid{grid-template-columns:1fr}.loma-card-image{height:220px}.loma-section-head{align-items:start;gap:15px;flex-direction:column}.loma-footer{align-items:start;flex-direction:column}}
    `}</style>
  </main>;
}
