import { useEffect, useState } from "react";
import { useApp } from "../../context/useApp.js";
import { PRODUCTS } from "../../data/products.js";
import { Arr, ArrL } from "../icons/Icons.jsx";

// Big homepage banner for what we want to push right now. Edit SLIDES to change it.
// product = a product id (opens its page); page = a category page instead.
const SLIDES = [
  { badge: "Back in stock", title: "RD Enamel dries in under 15 minutes.", copy: "Tough, non-yellowing and abrasion resistant on steel. The enamel for jobs that cannot wait.", cta: "See RD Enamel", product: "rd-enamel", bg: "linear-gradient(120deg,#8a2f14,#c0512f)", imgs: ["/products/rd-enamel.png"] },
  { badge: "New", title: "Turn any wall into a chalkboard.", copy: "Chalkboard Paint: writeable, erasable and easy to clean, for classrooms, kids' rooms and shop menus.", cta: "See Chalkboard Paint", product: "chalkboard-paint", bg: "linear-gradient(120deg,#171717,#3a3835)", imgs: ["/products/chalkboard-paint.png"] },
  { badge: "Recommended", title: "Epoxy peeling off your floor? Start with the primer.", copy: "Floxy ST Primer gives epoxy something solid to grip, even on damp concrete.", cta: "See ST Primer", product: "floxy-st-primer", bg: "linear-gradient(120deg,#12304d,#1f4f7c)", imgs: ["/products/floxy-st-primer.png"] },
  { badge: "Our recommended choice", title: "Protect concrete, steel and timber from the sun.", copy: "Floxy Multipurpose Sealer: UV resistant, one sealer for many surfaces.", cta: "See the sealer", product: "floxy-multipurpose-sealer", bg: "linear-gradient(120deg,#1a3a5c,#2b5d8f)", imgs: ["/products/floxy-multipurpose-sealer.png"] },
  { badge: "Built for the weather", title: "Rain one hour, sun the next? Your walls can take it.", copy: "WeatherShield Plus: higher coverage and excellent water repellence for exterior walls.", cta: "See WeatherShield Plus", product: "weathershield-plus", bg: "linear-gradient(120deg,#1f3d33,#2d6a55)", imgs: ["/products/weathershield-plus.png"] },
  { badge: "New range", title: "Pro Clean for home, school and office.", copy: "Bleach, multipurpose liquid soap and multi surface industrial cleaner, in 5 litre containers.", cta: "See the cleaners", page: "thinners-solvents", bg: "linear-gradient(120deg,#0f4d4a,#14786f)", imgs: ["/products/pro-clean-bleach.png", "/products/pro-clean-liquid-soap.png", "/products/multi-surface-industrial-cleaner.png"] },
];

const CSS = `
.na{max-width:1240px;margin:28px auto 8px;padding:0 20px}
.na-slide{display:grid;grid-template-columns:1.1fr .9fr;min-height:400px;border-radius:24px;overflow:hidden;color:#fff;box-shadow:0 18px 40px -18px rgba(0,0,0,.45);cursor:pointer;text-decoration:none}
.na-copy{padding:48px 48px 40px;display:flex;flex-direction:column;justify-content:center;gap:16px}
.na-badge{align-self:flex-start;background:#E8B830;color:#1a1a1a;font-weight:800;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;padding:7px 14px;border-radius:30px}
.na-title{font-size:clamp(28px,4vw,46px);line-height:1.1;margin:0;font-weight:800}
.na-text{font-size:17px;line-height:1.6;opacity:.92;margin:0;max-width:520px}
.na-cta{align-self:flex-start;margin-top:6px;background:#fff;color:#1a1a1a;font-weight:700;font-size:15px;padding:14px 24px;border-radius:40px;display:inline-flex;align-items:center;gap:8px}
.na-art{background:#fff;display:flex;align-items:center;justify-content:center;gap:6px;padding:20px}
.na-art img{max-height:340px;object-fit:contain}
.na-ctl{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px}
.na-arrow{width:40px;height:40px;border-radius:50%;border:1px solid #ddd;background:#fff;cursor:pointer;display:grid;place-items:center}
.na-dot{width:10px;height:10px;border-radius:50%;border:0;background:#cfcac3;cursor:pointer;padding:0}
.na-dot.on{width:30px;border-radius:6px;background:#E8603C}
@media(max-width:760px){.na-slide{grid-template-columns:1fr;min-height:0}.na-copy{padding:28px 22px 24px}.na-art{order:-1;padding:14px}.na-art img{max-height:200px}.na-text{font-size:15px}}
`;

export default function NewArrivals() {
  const { openProduct, nav, makeHref } = useApp();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setI(n => (n + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, [paused]);
  const s = SLIDES[i];
  const product = s.product ? PRODUCTS.find(p => p.id === s.product) : null;
  const go = e => { e.preventDefault(); if (product) openProduct(product); else nav(s.page); };
  const href = product ? makeHref("decorative-paints") : makeHref(s.page);
  return (
    <section className="na" aria-label="New and recommended at Peacock" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <style>{CSS}</style>
      <a key={i} className="na-slide" href={href} onClick={go} style={{ background: s.bg }}>
        <div className="na-copy">
          <span className="na-badge">{s.badge}</span>
          <h2 className="na-title">{s.title}</h2>
          <p className="na-text">{s.copy}</p>
          <span className="na-cta">{s.cta} <Arr /></span>
        </div>
        <div className="na-art">{s.imgs.map(src => <img key={src} src={src} alt="" style={{ maxWidth: s.imgs.length > 1 ? "32%" : "90%" }} />)}</div>
      </a>
      <div className="na-ctl">
        <button className="na-arrow" aria-label="Previous" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)}><ArrL /></button>
        {SLIDES.map((x, n) => <button key={x.title} className={"na-dot" + (n === i ? " on" : "")} aria-label={"Show " + x.badge + ": " + x.title} onClick={() => setI(n)} />)}
        <button className="na-arrow" aria-label="Next" onClick={() => setI((i + 1) % SLIDES.length)}><Arr /></button>
      </div>
    </section>
  );
}
