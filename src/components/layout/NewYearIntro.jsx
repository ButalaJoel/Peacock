import { useEffect, useRef, useState } from "react";

// New Year welcome: fireworks, then the message, when someone opens the site.
// Shows once per visit (browser tab session), on any page, until END. Add ?fireworks to any URL to see it again.
// Click anywhere, press Esc or "Enter the site" to close. It also closes by itself.
const END = "2027-01-15"; // last day it shows (YYYY-MM-DD)
const KEY = "pp-newyear-2027";
const COLOURS = ["#F2C66D", "#ff5a6e", "#3ddcd2", "#b48cff", "#ffffff", "#E8603C"];

const CSS = `
.ny{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(11,42,58,.94),rgba(5,13,31,.97));cursor:pointer;animation:ny-in .35s ease-out}
.ny.out{animation:ny-out .5s ease-in forwards}
.ny canvas{position:absolute;inset:0;width:100%;height:100%}
.ny-card{position:relative;text-align:center;color:#fff;padding:24px;max-width:620px;opacity:0;transform:translateY(14px) scale(.97);transition:opacity .8s ease,transform .8s ease}
.ny-card.on{opacity:1;transform:none}
.ny-card img{height:84px;margin-bottom:12px}
.ny-kicker{font-weight:700;letter-spacing:4px;text-transform:uppercase;font-size:13px;color:#F2C66D}
.ny-title{font-size:clamp(40px,8vw,76px);line-height:1.02;font-weight:800;margin:10px 0 14px}
.ny-title span{color:#F2C66D}
.ny-text{font-size:clamp(15px,2.2vw,18px);line-height:1.6;opacity:.9;margin:0 auto 22px;max-width:520px}
.ny-btn{background:#F2C66D;color:#1a1a1a;border:0;border-radius:40px;font:inherit;font-weight:700;font-size:15px;padding:13px 26px;cursor:pointer}
.ny-x{position:absolute;top:16px;right:18px;background:rgba(255,255,255,.12);color:#fff;border:0;width:40px;height:40px;border-radius:50%;font-size:22px;cursor:pointer}
@keyframes ny-in{from{opacity:0}to{opacity:1}}
@keyframes ny-out{to{opacity:0;visibility:hidden}}
`;

function shouldShow() {
  try {
    if (/[?&]fireworks\b/.test(window.location.search)) return true;
    if (new Date().toISOString().slice(0, 10) > END) return false;
    if (sessionStorage.getItem(KEY)) return false;
    return true;
  } catch { return false; }
}

function runFireworks(canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  window.addEventListener("resize", size);
  const rockets = [], sparks = [];
  let launched = 0, raf = 0, last = performance.now(), t0 = last;
  const launch = () => {
    rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vx: (Math.random() - 0.5) * 60, vy: -(H * (0.75 + Math.random() * 0.35)), top: H * (0.15 + Math.random() * 0.3), c: COLOURS[launched % COLOURS.length] });
    launched++;
  };
  const burst = r => {
    const n = 70 + Math.random() * 40, speed = Math.min(W, H) * (0.28 + Math.random() * 0.14);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, s = speed * (0.6 + Math.random() * 0.4);
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: Math.random() < 0.15 ? "#fff" : r.c });
    }
  };
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const el = now - t0;
    if (el < 4200 && launched < Math.floor(el / 420) + 2) launch();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy += H * 0.5 * dt;
      ctx.fillStyle = r.c; ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, 7); ctx.fill();
      if (r.y <= r.top || r.vy >= 0) { burst(r); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= 0.985; s.vy = s.vy * 0.985 + H * 0.12 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.55;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life; ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (el < 9000) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
}

export default function NewYearIntro() {
  const [stage, setStage] = useState("off"); // off | on | out
  const [card, setCard] = useState(false);
  const canvas = useRef(null);

  useEffect(() => {
    if (!shouldShow()) return undefined;
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    // Wait until the page has finished loading (and React has attached to it) before covering it.
    let t = 0;
    const go = () => { t = setTimeout(() => setStage("on"), 300); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", go); };
  }, []);

  useEffect(() => {
    if (stage !== "on") return undefined;
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stop = !calm && canvas.current ? runFireworks(canvas.current) : () => {};
    const a = setTimeout(() => setCard(true), calm ? 50 : 1300);
    const b = setTimeout(() => setStage("out"), calm ? 5000 : 9000);
    const key = e => { if (e.key === "Escape") setStage("out"); };
    window.addEventListener("keydown", key);
    return () => { stop(); clearTimeout(a); clearTimeout(b); window.removeEventListener("keydown", key); };
  }, [stage]);

  useEffect(() => {
    if (stage !== "out") return undefined;
    const t = setTimeout(() => setStage("off"), 500);
    return () => clearTimeout(t);
  }, [stage]);

  if (stage === "off") return null;
  const close = () => setStage("out");
  return (
    <div className={"ny" + (stage === "out" ? " out" : "")} role="dialog" aria-modal="true" aria-label="Happy New Year from Peacock Paints" onClick={close}>
      <style>{CSS}</style>
      <canvas ref={canvas} aria-hidden="true" />
      <button className="ny-x" aria-label="Close" onClick={close}>×</button>
      <div className={"ny-card" + (card ? " on" : "")}>
        <img src="/logo.png" alt="Peacock Paints" />
        <div className="ny-kicker">From all of us at Peacock Paints</div>
        <h2 className="ny-title">Happy New Year <span>2027</span></h2>
        <p className="ny-text">Wishing you and your loved ones a happy, healthy and prosperous new year. Thank you for choosing Peacock Paints.</p>
        <button className="ny-btn" onClick={close}>Enter the site</button>
      </div>
    </div>
  );
}
