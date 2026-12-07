// What the site search can find besides products, colours and news: the tools, the pages and the advice.
// "words" are hidden keywords: the ways people actually ask for something ("calculator", "how much paint").
import { NAV } from "./navData.js";
import { GUIDE } from "./startGuide.js";
import { PRODUCTS } from "./products.js";
import { COLOUR_CATEGORIES } from "./colours.js";

// The main tools first: they are what the search box suggests when it is empty.
export const TOOLS = [
  { id: "estimator", title: "Paint estimator", desc: "Work out how much paint your room or project needs", page: "estimator",
    words: "calculator calculate calculation how much paint litres quantity amount coverage area measure room size wall square metres coats" },
  { id: "visualiser", title: "Colour visualiser", desc: "Try a colour on a photo of your own room", page: "visualiser",
    words: "visualizer visualise try colour on wall room photo upload preview see before you paint virtual" },
  { id: "colour-picker", title: "Colour picker", desc: "Upload a photo and find the closest Peacock colours", page: "colour-picker",
    words: "match colour from photo picture find shade eyedropper identify" },
  { id: "all-colours", title: "All colours", desc: "Browse the Peacock colour guide and order a sample", page: "all-colours",
    words: "browse shades palette swatch colour guide chart sample pot" },
  { id: "start-here", title: "Where do I start?", desc: "Pick your surface and see which paint to use", page: "start-here",
    words: "advice help choose which paint recommend what paint should I use surface guide beginner" },
  { id: "quote", title: "Request a quote", desc: "Tell us what you need and our sales desk replies", action: "quote",
    words: "price cost how much does it cost order buy purchase enquiry quotation whatsapp" },
  { id: "news", title: "News and updates", desc: "Product news, colour tips and company updates", page: "news",
    words: "latest announcements newsletter articles blog tips" },
  { id: "contact", title: "Contact and ask an expert", desc: "Phone, email and address of Peacock Paints, Industrial Area, Kampala", page: "contact",
    words: "call phone number email address location map where find us visit ask technical help advice support whatsapp" },
];

const MORE = [
  { title: "Colour systems", desc: "NCS, RAL, BS 4800 and NOVA matching", page: "colour-systems", words: "ncs ral bs 4800 nova match convert" },
  { title: "Our projects", desc: "Places painted with Peacock Paints", page: "projects", words: "portfolio gallery work done examples case studies" },
  { title: "Professionals", desc: "Support for painters, architects and contractors", page: "professionals", words: "painter contractor architect specifier technical" },
  { title: "Become a distributor", desc: "Apply to sell Peacock Paints", page: "distributor", words: "dealer stockist reseller shop agent partner" },
  { title: "Customer reviews", desc: "What customers say about us", page: "reviews", words: "testimonials rating feedback" },
  { title: "Send us feedback", desc: "Tell us about your experience", page: "feedback", words: "complaint comment suggestion experience" },
  { title: "About Peacock Paints", desc: "Made in Uganda since 1988", page: "about", words: "company history who we are factory" },
  { title: "Why Peacock Paints", desc: "Protect. Preserve. Prolong.", page: "why-peacock", words: "quality benefits" },
  { title: "Vision, mission and values", desc: "What we stand for", page: "vision", words: "values mission" },
];

const toolKey = t => t.page || t.action;

// Everything that is a tool, a page, a colour family or a piece of advice. Products and news are searched separately.
export function buildPageIndex() {
  const items = [...TOOLS.map(t => ({ ...t, kind: "Tool", boost: 3 })), ...MORE.map(t => ({ ...t, kind: "Page" }))];
  const seen = new Set(items.map(toolKey));
  // Every link in the menus, so a page that is in a menu can always be found by its menu name too.
  for (const menu of NAV) for (const g of menu.groups) for (const l of g.links || []) {
    const key = l.page || l.action;
    if (!key || seen.has(key)) continue;
    seen.add(key); items.push({ kind: "Page", title: l.label, page: l.page, action: l.action, group: menu.label });
  }
  // Colour families: "blue", "greens", "creams".
  for (const [name, c] of Object.entries(COLOUR_CATEGORIES)) items.push({ kind: "Colours", title: name + " colours", desc: "Browse the " + name.toLowerCase() + " in the colour guide", page: c.slug, words: name });
  // Advice: one entry per surface in the "Where do I start?" guide, with the names of the paints it recommends.
  for (const g of GUIDE) {
    const names = g.picks.map(id => (PRODUCTS.find(p => p.id === id) || {}).name).filter(Boolean);
    items.push({ kind: "Advice", title: "Paint for " + g.title.toLowerCase(), desc: names.length ? "Suggested: " + names.join(", ") : g.intro, page: "start-here", words: g.intro + " " + names.join(" ") + " " + g.id.replace(/-/g, " ") });
  }
  return items;
}
