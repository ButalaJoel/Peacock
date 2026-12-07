import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../../context/useApp.js";
import { PRODUCTS, CATEGORIES } from "../../data/products.js";
import { GUIDE } from "../../data/startGuide.js";
import { trendingColours } from "../../data/colours.js";
import { TOOLS, buildPageIndex } from "../../data/searchIndex.js";
import { useUpdates } from "../../lib/useUpdates.js";
import { searchItems } from "../../utils/search.js";
import { CloseIcon } from "../icons/Icons.jsx";

const POPULAR = ["How much paint", "Try a colour on my wall", "Roof", "Floor", "Waterproof", "Wood", "Bathroom", "Price"];

// Products get the surfaces from the "Where do I start?" guide as hidden keywords, so "floor" or "bathroom" finds the right paints.
function productItems() {
  return PRODUCTS.map(p => {
    const surfaces = GUIDE.filter(g => g.picks.includes(p.id)).map(g => g.title + " " + g.intro).join(" ");
    const cat = CATEGORIES[p.category];
    const text = [p.subtitle, p.desc, p.longDesc].filter(Boolean).join(" ");
    const roof = /\b(tiles?|iron sheets?|asbestos|roof\w*)\b/i.test(text) ? "roof roofing" : ""; // the catalogue says these coat roof tiles and iron sheets
    return { kind: "Product", title: p.name, desc: cat ? cat.label : "", words: [text, surfaces, roof].filter(Boolean).join(" "), product: p };
  });
}

// Opens on / or Ctrl+K from anywhere. The panel itself (and its news lookup) only exists while the search is open.
export default function SearchModal() {
  const { searchOpen, setSearchOpen } = useApp();
  // "/" or Ctrl+K opens the search from anywhere, unless the visitor is typing in a form.
  useEffect(() => {
    const onKey = e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  return searchOpen ? <SearchPanel /> : null;
}

function SearchPanel() {
  const { setSearchOpen, openProduct, handleColourClick, nav, setQuoteOpen } = useApp();
  const { items: news } = useUpdates();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  const pageItems = useMemo(() => buildPageIndex(), []);
  const prodItems = useMemo(() => productItems(), []);
  const colourItems = useMemo(() => trendingColours.map(c => ({ kind: "Colour", title: c.name, desc: c.desc, colour: c })), []);
  const newsItems = useMemo(() => (news || []).map(n => ({ kind: "News", title: n.title, desc: n.summary, words: n.cat, news: n })), [news]);

  const q = query.trim();
  const groups = useMemo(() => {
    if (!q) return [];
    const g = [
      ["Tools and pages", searchItems(pageItems.filter(i => i.kind === "Tool" || i.kind === "Page"), q, 6)],
      ["Advice", searchItems(pageItems.filter(i => i.kind === "Advice"), q, 3)],
      ["Products", searchItems(prodItems, q, 6)],
      ["Colours", [...searchItems(pageItems.filter(i => i.kind === "Colours"), q, 3), ...searchItems(colourItems, q, 6)]],
      ["News and updates", searchItems(newsItems, q, 3)],
    ];
    return g.filter(([, list]) => list.length);
  }, [q, pageItems, prodItems, colourItems, newsItems]);
  const flat = useMemo(() => groups.flatMap(([, list]) => list), [groups]);

  const close = () => { setSearchOpen(false); setQuery(""); setActive(0); };
  const choose = it => {
    close();
    if (it.product) openProduct(it.product);
    else if (it.colour) handleColourClick(it.colour);
    else if (it.news) nav("news");
    else if (it.action === "quote") setQuoteOpen(true);
    else if (it.page) nav(it.page);
  };
  const type = v => { setQuery(v); setActive(0); };
  const onKeyDown = e => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown" && flat.length) { e.preventDefault(); setActive(a => (a + 1) % flat.length); }
    else if (e.key === "ArrowUp" && flat.length) { e.preventDefault(); setActive(a => (a - 1 + flat.length) % flat.length); }
    else if (e.key === "Enter" && flat[active]) { e.preventDefault(); choose(flat[active]); }
  };

  const heading = { fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: "#777", margin: "18px 0 6px" };
  const row = on => ({ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "10px 12px", border: "none", background: on ? "#f6f4f0" : "transparent", borderRadius: 8, cursor: "pointer", textAlign: "left", fontFamily: "inherit" });
  const thumb = it => {
    if (it.colour) return <div style={{ width: 44, height: 44, borderRadius: "50%", background: it.colour.color, border: "2px solid rgba(0,0,0,.08)", flexShrink: 0 }} />;
    if (it.product) return <div style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{it.product.img ? <img src={it.product.img} alt="" style={{ maxWidth: 44, maxHeight: 44, objectFit: "contain" }} /> : null}</div>;
    return <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 10, background: "#fbeee8", color: "#E8603C", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{it.kind === "Tool" ? "TOOL" : it.kind === "News" ? "NEWS" : it.kind === "Advice" ? "TIP" : "GO"}</div>;
  };

  let n = -1;
  return (
    <div className="so" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label="Search" style={{ background: "#fff", borderRadius: 8, padding: 28, width: 640, maxWidth: "92vw", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.2)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600 }}>Search</h3>
          <button onClick={close} aria-label="Close search" style={{ background: "none", border: "none", cursor: "pointer" }}><CloseIcon /></button>
        </div>
        <input className="si" placeholder="Search tools, paints, colours..." aria-label="Search the site" autoFocus value={query}
          onChange={e => type(e.target.value)} onKeyDown={onKeyDown} />

        {!q && (
          <>
            <div style={heading}>Quick tools</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 6 }}>
              {TOOLS.map(t => (
                <button key={t.id} style={{ ...row(false), border: "1px solid #eee" }} onClick={() => choose(t)}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div>
                    <div style={{ fontSize: 12, color: "#777" }}>{t.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            <div style={heading}>Popular searches</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {POPULAR.map(s => (
                <button key={s} onClick={() => type(s)} style={{ border: "1px solid #ddd", background: "#fff", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>{s}</button>
              ))}
            </div>
            <p style={{ fontSize: 12, color: "#777", marginTop: 16 }}>Tip: press / or Ctrl+K on any page to search.</p>
          </>
        )}

        {q && flat.length === 0 && (
          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: 14, color: "#555" }}>No matches for "{query}". Try one of these instead:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              {TOOLS.slice(0, 5).map(t => <button key={t.id} onClick={() => choose(t)} style={{ border: "1px solid #ddd", background: "#fff", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>{t.title}</button>)}
            </div>
          </div>
        )}

        <div ref={listRef} role="listbox" aria-label="Results">
          {groups.map(([label, list]) => (
            <div key={label}>
              <div style={heading}>{label}</div>
              {list.map(it => { n += 1; const idx = n; return (
                <button key={label + it.title + idx} role="option" aria-selected={idx === active} style={row(idx === active)} onClick={() => choose(it)} onMouseEnter={() => setActive(idx)}>
                  {thumb(it)}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{it.title}</div>
                    {it.desc ? <div style={{ fontSize: 12, color: "#777" }}>{it.desc}</div> : null}
                  </div>
                </button>
              ); })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
