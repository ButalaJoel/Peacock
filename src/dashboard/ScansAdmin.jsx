import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { S, msgStyle } from "./ui.js";
import ExportButton from "./ExportButton.jsx";

const DAY = 86400000;

// QR scans, counted anonymously. Website visits in general are in Vercel > Analytics.
export default function ScansAdmin() {
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [now] = useState(() => Date.now());
  useEffect(() => {
    let off = false;
    supabase.from("scans").select("path, created_at").order("created_at", { ascending: false }).limit(20000)
      .then(({ data, error }) => { if (off) return; if (error) setMsg({ ok: false, text: "Could not load scans: " + error.message + " (has 12-analytics.sql been run?)" }); else setRows(data); });
    return () => { off = true; };
  }, []);
  const by = {};
  (rows || []).forEach(r => {
    const t = by[r.path] || (by[r.path] = { path: r.path, d1: 0, d7: 0, d30: 0, all: 0 });
    const age = now - new Date(r.created_at).getTime();
    t.all++; if (age < DAY) t.d1++; if (age < 7 * DAY) t.d7++; if (age < 30 * DAY) t.d30++;
  });
  const list = Object.values(by).sort((a, b) => b.all - a.all);
  const total = k => list.reduce((n, t) => n + t[k], 0);
  const cell = { padding: "8px 12px", textAlign: "right" };
  return (
    <div>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>QR scans</h2>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Each time someone opens a page from one of our printed QR codes it is counted once per visit, with no personal details. Overall website visitors, countries and devices are in Vercel, under your project, Analytics.</p>
      <div style={{ marginBottom: 14 }}><ExportButton name="qr-scans" rows={list} columns={[["path", "Page"], ["d1", "Today"], ["d7", "7 days"], ["d30", "30 days"], ["all", "All time"]]} /></div>
      {msg && <div role="alert" style={msgStyle(msg.ok)}>{msg.text}</div>}
      {rows === null && !msg && <p style={{ color: "#777" }}>Loading...</p>}
      {rows && list.length === 0 && <div style={S.card}><p style={{ fontSize: 15, color: "#555" }}>No scans yet.</p></div>}
      {list.length > 0 && (
        <div style={{ ...S.card, overflowX: "auto", padding: 0 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ background: "#f7f7f5" }}><th style={{ ...cell, textAlign: "left" }}>Page</th><th style={cell}>Today</th><th style={cell}>7 days</th><th style={cell}>30 days</th><th style={cell}>All time</th></tr></thead>
            <tbody>
              {list.map(t => <tr key={t.path} style={{ borderTop: "1px solid #eee" }}><td style={{ ...cell, textAlign: "left" }}>{t.path}</td><td style={cell}>{t.d1}</td><td style={cell}>{t.d7}</td><td style={cell}>{t.d30}</td><td style={{ ...cell, fontWeight: 700 }}>{t.all}</td></tr>)}
              <tr style={{ borderTop: "2px solid #ddd", fontWeight: 700 }}><td style={{ ...cell, textAlign: "left" }}>Total</td><td style={cell}>{total("d1")}</td><td style={cell}>{total("d7")}</td><td style={cell}>{total("d30")}</td><td style={cell}>{total("all")}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
