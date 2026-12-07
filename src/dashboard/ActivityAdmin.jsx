import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { S, msgStyle } from "./ui.js";
import { when } from "./csv.js";
import { ROLE_LABEL } from "./roles.js";
import ExportButton from "./ExportButton.jsx";

const TABLE = { quote_requests: "Quote request", enquiries: "Enquiry", dealer_applications: "Distributor application", feedback: "Feedback", professional_requests: "Professional request" };
const FIELD = { status: "Status", internal_note: "Note", assigned_to: "Assigned", qa_flag: "Sent to QA", resolution: "What we did", staff_notes: "Notes", resolved_at: "Resolved at", forwarded_to: "Forwarded to", note: "Note", reply: "Answer", forward_status: "Forward" };
const show = v => (v === null || v === undefined || v === "" ? "empty" : String(v));

// A record of who did what, newest first. Nobody can edit or delete these lines, not even an administrator.
export default function ActivityAdmin({ team }) {
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [who, setWho] = useState("all");
  useEffect(() => {
    let off = false;
    supabase.from("case_log").select("*").order("created_at", { ascending: false }).limit(500)
      .then(({ data, error }) => { if (off) return; if (error) setMsg({ ok: false, text: "Could not load the activity: " + error.message }); else setRows(data); });
    return () => { off = true; };
  }, []);
  const names = [...new Set((rows || []).map(r => r.staff_name))].sort();
  const shown = (rows || []).filter(r => who === "all" || r.staff_name === who);
  const nameOf = id => ((team || []).find(t => t.user_id === id) || {}).full_name || "a team member";
  const sentence = r => r.action === "forward" ? "forwarded" : r.action === "forward_reply" ? "answered a forwarded" : "changed";
  const line = (k, c) => (FIELD[k] || k) + ": " + (k === "assigned_to" ? show(c.from && nameOf(c.from)) + " → " + show(c.to && nameOf(c.to)) : show(c.from) + " → " + show(c.to));
  return (
    <div>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Activity</h2>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Every change to a request, enquiry, application or feedback item, with the person who made it. This record cannot be edited or deleted.</p>
      <div style={{ marginBottom: 14 }}><ExportButton name="activity" rows={shown} columns={[[r => when(r.created_at), "When"], ["staff_name", "Person"], [r => ROLE_LABEL[r.staff_role] || r.staff_role, "Role"], [r => r.action === "forward" ? "Forwarded" : r.action === "forward_reply" ? "Answered forward" : "Changed", "Action"], [r => TABLE[r.table_name] || r.table_name, "Type"], ["record_ref", "Reference"], [r => Object.entries(r.changes || {}).map(([k, c]) => line(k, c)).join(" | "), "Details"]]} /></div>
      {msg && <div role="alert" style={msgStyle(msg.ok)}>{msg.text}</div>}
      {rows && names.length > 1 && (
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="act-who" style={{ ...S.label, display: "inline", marginRight: 8 }}>Person</label>
          <select id="act-who" style={{ ...S.input, width: "auto" }} value={who} onChange={e => setWho(e.target.value)}>
            <option value="all">Everyone</option>{names.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      )}
      {rows === null && !msg && <p style={{ color: "#777" }}>Loading...</p>}
      {rows && shown.length === 0 && <div style={S.card}><p style={{ fontSize: 15, color: "#555" }}>Nothing recorded yet.</p></div>}
      <div style={{ display: "grid", gap: 8 }}>
        {shown.map(r => (
          <div key={r.id} style={{ ...S.card, padding: "12px 16px" }}>
            <div style={{ fontSize: 14 }}><strong>{r.staff_name}</strong> <span style={{ color: "#888", fontSize: 12 }}>({ROLE_LABEL[r.staff_role] || r.staff_role})</span> {sentence(r)} {TABLE[r.table_name] || r.table_name} <strong>{r.record_ref || ""}</strong></div>
            <div style={{ fontSize: 13, color: "#555", marginTop: 3 }}>{Object.entries(r.changes || {}).map(([k, c]) => line(k, c)).join(" · ")}</div>
            <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>{when(r.created_at)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
