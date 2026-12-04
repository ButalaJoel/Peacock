// Google Analytics 4 (property "www.peacock.co.ug"). Counts visits to the public website only:
// not on the staff dashboard, not on Vercel review links or a developer's laptop.
// Page changes inside the site are counted by GA's "enhanced measurement" (browser history), no extra code needed.
const GA_ID = "G-9K4DSHF99D";
const LIVE_HOSTS = ["www.peacock.co.ug", "peacock.co.ug"];

export function startAnalytics() {
  if (typeof window === "undefined" || !LIVE_HOSTS.includes(window.location.hostname)) return;
  if (window.location.pathname.startsWith("/dashboard")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);
}
