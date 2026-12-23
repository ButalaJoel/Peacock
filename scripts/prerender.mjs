// Runs after `vite build` and `vite build --ssr`. Writes a real HTML file for every public page into dist/, with the
// page text, title, description, canonical URL, share tags and structured data already inside, plus sitemap.xml and
// robots.txt. The staff dashboard is never prerendered. No headless browser is used.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { SUPABASE_URL, SUPABASE_KEY } from "../src/config/supabase.js";

const DIST = "dist";
const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const ssr = await import(pathToFileURL(path.resolve(".ssr/entry-server.js")).href);

// 1. Content that lives in Supabase (published rows only; the public anon key can read nothing else).
async function rows(table, query) {
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/" + table + "?" + query, { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) { console.warn("  ! could not read " + table + " at build time (" + (e.cause?.code || e.message) + "); that page ships without it and fills in in the browser"); return null; }
}
const data = {};
for (const [key, table, q] of [
  ["projects", "projects", "select=*&status=eq.published&order=sort_order.asc,year.desc,created_at.desc"],
  ["news", "news_items", "select=*&status=eq.published&order=news_date.desc"],
  ["reviews", "reviews", "select=id,display_name,rating,body,product,place,created_at&published=eq.true&order=created_at.desc&limit=200"],
  ["awards", "awards", "select=*&published=eq.true&order=sort_order.asc,created_at.asc"],
]) { const r = await rows(table, q); if (Array.isArray(r)) data[key] = r; }
globalThis.__PP_DATA__ = data;
const dataTag = "<script>window.__PP_DATA__=" + JSON.stringify(data).replace(/</g, "\\u003c") + "</script>";

// 2. Build one HTML file per public page.
const page = (meta, body, withData) => template
  .replace(/<title>[\s\S]*?<\/title>/, "")
  .replace("</head>", "    " + ssr.headHtml(meta) + (withData ? "\n    " + dataTag : "") + "\n  </head>")
  .replace('<div id="root"></div>', '<div id="root">' + body + "</div>");

const paths = ssr.publicPaths();
let failed = 0;
for (const p of [...paths, ...ssr.hiddenPaths()]) {
  try {
    const html = page(ssr.getRouteMeta(p), ssr.render(p), true);
    const file = p === "/" ? path.join(DIST, "index.html") : path.join(DIST, p.slice(1), "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  } catch (e) { failed++; console.error("  x " + p + ": " + e.message); }
}
if (failed) { console.error(failed + " page(s) failed to prerender."); process.exit(1); }

// 3. Fallback shell for everything that is not prerendered (the staff dashboard, unknown addresses): empty root, noindex.
const shell = page(ssr.getRouteMeta("/dashboard"), "", false);
fs.writeFileSync(path.join(DIST, "200.html"), shell);
// Written as real files too, so these addresses work even if the host has no catch-all rule.
for (const p of ssr.shellPaths()) { fs.mkdirSync(path.join(DIST, p.slice(1)), { recursive: true }); fs.writeFileSync(path.join(DIST, p.slice(1), "index.html"), shell); }

// 4. Sitemap and robots.
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(p => "  <url><loc>" + ssr.SITE + (p === "/" ? "/" : p) + "</loc><lastmod>" + today + "</lastmod></url>").join("\n") + "\n</urlset>\n");
const bots = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User", "Applebot", "DuckDuckBot"];
fs.writeFileSync(path.join(DIST, "robots.txt"),
  bots.map(b => "User-agent: " + b + "\nAllow: /\nDisallow: /dashboard\n").join("\n") +
  "\nUser-agent: *\nAllow: /\nDisallow: /dashboard\n\nSitemap: " + ssr.SITE + "/sitemap.xml\n");
console.log("Prerendered " + paths.length + " pages, sitemap.xml and robots.txt.");
// 5. llms.txt: a plain-text summary for AI search tools (ChatGPT, Claude, Perplexity, Gemini).
fs.writeFileSync(path.join(DIST, "llms.txt"),
  "# Peacock Paints Ltd\n\n> Paint manufacturer in Kampala, Uganda, making decorative paints, industrial and protective coatings, wood care paints and thinners since 1988. Products are ordered by quotation: customers build a list on the website and Peacock replies with a quote by WhatsApp or email.\n\n" +
  "- Address: Plot 56, Sixth Street, Industrial Area, Kampala, Uganda\n- Phone: +256-414-231721 / +256-700-159368\n- Email: sales@peacock.co.ug\n- Website: " + ssr.SITE + "/\n\n" +
  "## Key pages\n\n- [Decorative paints](" + ssr.SITE + "/decorative-paints), [Industrial coatings](" + ssr.SITE + "/industrial-coatings), [Wood care](" + ssr.SITE + "/wood-care-paints): catalogue with coverage, drying times and pack sizes\n- [Paint estimator](" + ssr.SITE + "/estimator): how many litres a wall or floor needs\n- [Colours](" + ssr.SITE + "/all-colours) and the [colour visualiser](" + ssr.SITE + "/visualiser)\n- [Our projects](" + ssr.SITE + "/projects): buildings painted with Peacock Paints\n- [Become a distributor](" + ssr.SITE + "/distributor)\n- [Contact and quotes](" + ssr.SITE + "/contact)\n\nFull page list: " + ssr.SITE + "/sitemap.xml\n");
console.log("Wrote llms.txt.");
