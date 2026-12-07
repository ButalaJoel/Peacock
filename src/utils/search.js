// Site search: plain functions with no React or image imports, so they can be tested in Node.
// An item is { kind, title, desc?, words?, ... }. Every word the visitor types must match somewhere in the item
// (title, hidden keywords or description), and matches in the title count for the most.

const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
// Very small stemmer so "colours", "floors" and "walls" match "colour", "floor" and "wall".
const stem = w => (w.length > 3 ? w.replace(/ies$/, "y").replace(/(es|s)$/, "") : w);
export const tokens = s => norm(s).split(" ").filter(Boolean).map(stem);

function scoreToken(t, title, rest) {
  if (title.includes(t)) return 14;
  if (title.some(w => w.startsWith(t))) return 10;
  if (t.length >= 5 && title.some(w => w.includes(t))) return 6;
  if (rest.some(w => w === t || w.startsWith(t))) return 4;
  if (t.length >= 5 && rest.some(w => w.includes(t))) return 2;
  return 0;
}

export function scoreItem(item, qTokens) {
  const title = tokens(item.title);
  const rest = tokens([item.words, item.desc, item.group].filter(Boolean).join(" "));
  let total = 0;
  for (const t of qTokens) {
    const s = scoreToken(t, title, rest);
    if (!s) return 0;
    total += s;
  }
  return total + (item.boost || 0);
}

// Returns the best matches, best first. Equal scores keep the order the items were given in.
export function searchItems(items, query, limit = 8) {
  const q = tokens(query).filter(t => t.length >= 2); // one letter would match almost everything
  if (!q.length) return [];
  return items
    .map((item, i) => ({ item, i, s: scoreItem(item, q) }))
    .filter(r => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(r => r.item);
}
