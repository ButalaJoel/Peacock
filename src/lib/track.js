import { supabase } from "./supabase.js";

// Counts a QR-code scan. The printed QR codes open the page with ?src=qr, so when that is present
// we add one anonymous row (which page, when). No name, phone, IP address or cookie is stored.
// Once per page per browser session, so refreshing does not inflate the count.
export function trackScan() {
  try {
    const q = new URLSearchParams(window.location.search);
    const src = (q.get("src") || "").toLowerCase();
    if (!supabase || src !== "qr") return;
    const path = window.location.pathname.slice(0, 160);
    const key = "pp-scan:" + path;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    supabase.from("scans").insert({ source: "qr", path }).then(() => {}, () => {});
  } catch { /* counting must never break the page */ }
}
