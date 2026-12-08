import { useApp } from "../../context/useApp.js";
import { PRODUCTS } from "../../data/products.js";
import { Arr } from "../icons/Icons.jsx";

// Homepage banner for the newest products. Edit ITEMS to change what it promotes.
const ITEMS = [
  {
    id: "chalkboard-paint", tag: "New paint", title: "Chalkboard Paint",
    copy: "A writeable, erasable surface for classroom boards, walls, doors and furniture. Hard wearing, dead matt, low odour.",
    cta: "See the paint", bg: "linear-gradient(135deg,#1c1c1c,#34322f)", ink: "#fff", accent: "#E8B830",
    imgs: ["/products/chalkboard-paint.png"],
  },
  {
    id: "pro-clean-bleach", tag: "New range", title: "Pro Clean",
    copy: "Bleach, multipurpose liquid soap and multi surface industrial cleaner, in 5 litre containers.",
    cta: "See the cleaners", bg: "linear-gradient(135deg,#0f4d4a,#14625f)", ink: "#fff", accent: "#E8B830",
    imgs: ["/products/pro-clean-bleach.png", "/products/pro-clean-liquid-soap.png", "/products/multi-surface-industrial-cleaner.png"],
  },
];

export default function NewArrivals() {
  const { openProduct, nav, makeHref } = useApp();
  return (
    <section aria-label="New at Peacock" style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 8px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        {ITEMS.map(it => {
          const go = e => {
            e.preventDefault();
            if (it.id === "pro-clean-bleach") { nav("thinners-solvents"); return; }
            const p = PRODUCTS.find(x => x.id === it.id);
            if (p) openProduct(p);
          };
          return (
            <a key={it.id} href={makeHref(it.id === "pro-clean-bleach" ? "thinners-solvents" : "decorative-paints")} onClick={go}
              style={{ display: "flex", background: it.bg, color: it.ink, borderRadius: 18, overflow: "hidden", textDecoration: "none", minHeight: 250, border: "1px solid #eee" }}>
              <div style={{ flex: "1 1 55%", padding: "28px 26px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: it.accent }}>{it.tag}</span>
                <h2 style={{ fontSize: 28, lineHeight: 1.15, margin: 0 }}>{it.title}</h2>
                <p style={{ fontSize: 14.5, lineHeight: 1.6, opacity: .88, margin: 0 }}>{it.copy}</p>
                <span style={{ marginTop: 6, fontWeight: 700, fontSize: 14, color: it.accent, display: "inline-flex", alignItems: "center", gap: 6 }}>{it.cta} <Arr /></span>
              </div>
              <div style={{ flex: "1 1 45%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, padding: 12 }}>
                {it.imgs.map(src => <img key={src} src={src} alt="" loading="lazy" style={{ maxWidth: it.imgs.length > 1 ? "33%" : "100%", maxHeight: 230, objectFit: "contain", flex: "0 1 auto" }} />)}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
