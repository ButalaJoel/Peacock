import { useEffect, useState } from "react";
import { useApp } from "../../context/useApp.js";
import { PRODUCTS } from "../../data/products.js";
import { Arr, ArrL } from "../icons/Icons.jsx";

// Big homepage banner for what we want to push right now. Edit SLIDES to change it.
// product = a product id (opens its page); page = a category page instead.
// xmas: shows twinkling lights. ny: shows small fireworks. until: the slide drops off by itself after this date (YYYY-MM-DD).
// ms: how long the slide stays (default 6500).
const SLIDES = [
  { ny: true, until: "2027-01-31", ms: 9000, badge: "Happy New Year", title: "Here's to a colourful 2027.", copy: "Wishing you and your loved ones a happy, healthy and prosperous new year. Thank you for choosing Peacock Paints.", cta: "Read our message", page: "news", bg: "linear-gradient(120deg,#071a2b,#0d3b36)", full: true, imgs: ["/news/new-year-2027.jpg"], pos: "50% 70%" },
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
.na-copy{position:relative;padding:48px 48px 40px;display:flex;flex-direction:column;justify-content:center;gap:16px}
.na-slide{position:relative}
.na-xm .na-copy{padding-top:92px}
.na-lights{position:absolute;left:0;right:0;top:0;height:80px;pointer-events:none;z-index:2}
.na-lights svg{position:absolute;left:0;top:0}
.na-bulb{position:absolute;width:12px;height:18px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;transform:translate(-50%,0);box-shadow:0 0 14px 5px currentColor;animation:na-twinkle 1.8s ease-in-out infinite}
@keyframes na-twinkle{0%,100%{opacity:1}50%{opacity:.35}}
@media(prefers-reduced-motion:reduce){.na-bulb{animation:none}}
.na-ny .na-copy{padding-top:92px}
.na-fw{position:absolute;left:0;right:0;top:0;height:90px;pointer-events:none;z-index:2}
.na-burst{position:absolute;width:0;height:0}
.na-burst i{position:absolute;left:0;top:0;width:2px;height:22px;margin-left:-1px;border-radius:2px;background:linear-gradient(to top,transparent,currentColor);transform-origin:50% 0;opacity:0;animation:na-pop 2.4s ease-out infinite}
@keyframes na-pop{0%{opacity:0;transform:rotate(var(--r)) translateY(0) scaleY(.2)}12%{opacity:1}55%{opacity:.9;transform:rotate(var(--r)) translateY(14px) scaleY(1)}100%{opacity:0;transform:rotate(var(--r)) translateY(20px) scaleY(.6)}}
@media(prefers-reduced-motion:reduce){.na-burst i{animation:none;opacity:.8;transform:rotate(var(--r)) translateY(12px)}}
.na-badge{align-self:flex-start;background:#E8B830;color:#1a1a1a;font-weight:800;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;padding:7px 14px;border-radius:30px}
.na-title{font-size:clamp(28px,4vw,46px);line-height:1.1;margin:0;font-weight:800}
.na-text{font-size:17px;line-height:1.6;opacity:.92;margin:0;max-width:520px}
.na-cta{align-self:flex-start;margin-top:6px;background:#fff;color:#1a1a1a;font-weight:700;font-size:15px;padding:14px 24px;border-radius:40px;display:inline-flex;align-items:center;gap:8px}
.na-art{background:#fff;display:flex;align-items:center;justify-content:center;gap:6px;padding:20px}
.na-art img{max-height:340px;object-fit:contain}
.na-art.na-full{padding:0;background:#14524c}
.na-art.na-full img{width:100%;height:100%;max-height:none;max-width:none!important;object-fit:cover;object-position:68% center}
.na-ctl{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px}
.na-arrow{width:40px;height:40px;border-radius:50%;border:1px solid #ddd;background:#fff;cursor:pointer;display:grid;place-items:center}
.na-dot{width:10px;height:10px;border-radius:50%;border:0;background:#cfcac3;cursor:pointer;padding:0}
.na-dot.on{width:30px;border-radius:6px;background:#E8603C}
@media(max-width:760px){.na-slide{grid-template-columns:1fr;min-height:0}.na-copy{padding:28px 22px 24px}.na-art{order:-1;padding:14px}.na-art img{max-height:200px}.na-art.na-full img{max-height:none;height:220px}.na-text{font-size:15px}}
`;

const FW = [["12%", 38, "#F2C66D", 0], ["30%", 20, "#ff5a6e", .8], ["52%", 44, "#3ddcd2", 1.5], ["74%", 24, "#b48cff", .4], ["90%", 46, "#F2C66D", 1.2]];
function Fireworks() {
  return (
    <div className="na-fw" aria-hidden="true">
      {FW.map(([x, y, c, d]) => (
        <span key={x} className="na-burst" style={{ left: x, top: y, color: c }}>
          {Array.from({ length: 12 }, (_, k) => <i key={k} style={{ "--r": k * 30 + "deg", animationDelay: d + "s" }} />)}
        </span>
      ))}
    </div>
  );
}

const BULBS = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4db8ff", "#ff7ad9"];
function Lights() {
  const n = 16;
  return (
    <div className="na-lights" aria-hidden="true">
      <svg viewBox="0 0 1000 80" preserveAspectRatio="none" width="100%" height="80">
        <path d="M-10 20 Q 125 70 250 22 T 500 22 T 750 22 T 1010 22" fill="none" stroke="#06201e" strokeWidth="3" />
      </svg>
      {Array.from({ length: n }, (_, k) => {
        const x = (k + .5) * (100 / n), y = 12 + 22 * Math.abs(Math.sin((x / 100) * Math.PI * 4));
        return <span key={k} className="na-bulb" style={{ left: x + "%", top: y + "px", background: BULBS[k % 5], color: BULBS[k % 5], animationDelay: (k % 5) * .35 + "s" }} />;
      })}
    </div>
  );
}

export default function NewArrivals() {
  const { openProduct, nav, makeHref } = useApp();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const SL = SLIDES.filter(x => !x.until || today <= x.until);
  const idx = i % SL.length;
  const s = SL[idx];
  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => setI(n => (n + 1) % SL.length), s.ms || 6500);
    return () => clearTimeout(t);
  }, [paused, i, SL.length, s.ms]);
  const product = s.product ? PRODUCTS.find(p => p.id === s.product) : null;
  const go = e => { e.preventDefault(); if (product) openProduct(product); else nav(s.page); };
  const href = product ? makeHref("decorative-paints") : makeHref(s.page);
  return (
    <section className="na" aria-label="New and recommended at Peacock" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <style>{CSS}</style>
      <a key={idx} className={"na-slide" + (s.xmas ? " na-xm" : "") + (s.ny ? " na-ny" : "")} href={href} onClick={go} style={{ background: s.bg }}>
        <div className="na-copy">
          {s.xmas && <Lights />}
          {s.ny && <Fireworks />}
          <span className="na-badge" style={s.xmas ? { background: "#e0203d", color: "#fff" } : undefined}>{s.badge}</span>
          <h2 className="na-title">{s.title}</h2>
          <p className="na-text">{s.copy}</p>
          <span className="na-cta">{s.cta} <Arr /></span>
        </div>
        <div className={"na-art" + (s.full ? " na-full" : "")}>{s.imgs.map(src => <img key={src} src={src} alt="" style={{ maxWidth: s.imgs.length > 1 ? "32%" : "90%", objectPosition: s.pos }} />)}</div>
      </a>
      <div className="na-ctl">
        <button className="na-arrow" aria-label="Previous" onClick={() => setI((idx + SL.length - 1) % SL.length)}><ArrL /></button>
        {SL.map((x, n) => <button key={x.title} className={"na-dot" + (n === idx ? " on" : "")} aria-label={"Show " + x.badge + ": " + x.title} onClick={() => setI(n)} />)}
        <button className="na-arrow" aria-label="Next" onClick={() => setI((idx + 1) % SL.length)}><Arr /></button>
      </div>
    </section>
  );
}
