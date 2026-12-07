import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { S, msgStyle } from "./ui.js";
import { when } from "./csv.js";
import { useAction } from "./useAction.js";
import ExportButton from "./ExportButton.jsx";

const KIND = { feedback: "Feedback", enquiries: "Enquiry", quote_requests: "Quote request", dealer_applications: "Distributor application", professional_requests: "Professional request" };
const LABEL = { reference: "Reference", name: "Name", business_name: "Business", contact_person: "Contact person", phone: "Phone", email: "Email", type: "Type", product: "Product", invoice_no: "Invoice", invoice_date: "Invoice date", quantity: "Quantity", batch_no: "Batch", tech_notes: "Technical notes", place: "Bought at", rating: "Rating", message: "Message", resolution: "What we did", note: "Note", internal_note: "Internal note", staff_notes: "Staff notes", kind: "Kind", status: "Status", created_at: "Received", shop_town: "Town", topic: "Topic" };
const HIDE = new Set(["id", "assigned_to", "handled_by", "handled_by_name", "handled_at", "qa_flag", "updated_at", "resolved_at", "publish_ok", "source", "logged_by_name", "photos", "consent"]);

// A readable copy of the case as it was when it was forwarded: the known fields in a fixed order, then anything else that has a value.
function lines(s) {
  const out = [];
  const add = (k, v) => { if (v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length)) return; out.push([LABEL[k] || k.replace(/_/g, " "), v]); };
  const keys = Object.keys(LABEL).filter(k => k in s).concat(Object.keys(s).filter(k => !(k in LABEL)));
  for (const k of keys) {
    const v = s[k];
    if (HIDE.has(k)) continue;
    if (k === "created_at") add(k, when(v));
    else if (k === "customer" && v) add("Customer", [v.name, v.phone, v.email, v.location].filter(Boolean).join(" · "));
    else if (k === "items" && Array.isArray(v)) add("Products", v.map(i => i.name + " " + (i.size || "") + " x " + (i.qty || 1) + (i.colour ? " (" + i.colour + ")" : "")).join("; "));
    else if (k === "details" && v && typeof v === "object") add("Details", Object.entries(v).filter(([, x]) => typeof x !== "object").map(([a, x]) => a + ": " + x).join("; "));
    else if (typeof v === "object") continue;
    else add(k, String(v));
  }
  return out;
}

// Cases other people forwarded to me (to answer), and ones I forwarded (to follow up). Administrators and the general manager can see all of them.
export default function ForwardsAdmin({ me, onChange }) {
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [view, setView] = useState("mine");
  const [open, setOpen] = useState(null);
  const [replies, setReplies] = useState({});
  const [tick, setTick] = useState(0);
  const { pending, act } = useAction(setMsg);
  const oversight = ["admin", "gm"].includes(me.role);

  useEffect(() => {
    let off = false;
    supabase.from("case_forwards").select("*").order("created_at", { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (off) return; if (error) setMsg({ ok: false, text: "Could not load forwarded cases: " + error.message + " (has 14-forwarding.sql been run?)" }); else setRows(data); });
    return () => { off = true; };
  }, [tick]);

  const mine = (rows || []).filter(r => r.to_user === me.uid);
  const sent = (rows || []).filter(r => r.from_user === me.uid);
  const shown = view === "mine" ? mine : view === "sent" ? sent : rows || [];
  const waiting = mine.filter(r => r.status === "open").length;
  const chip = on => ({ padding: "7px 16px", borderRadius: 30, border: "1px solid " + (on ? "#222" : "#ccc"), background: on ? "#222" : "#fff", color: on ? "#fff" : "#333", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" });

  const reply = (r, done) => {
    const text = (replies[r.id] || "").trim();
    if (text.length < 3) return setMsg({ ok: false, text: "Write your answer first." });
    act((done ? "done:" : "reply:") + r.id, async () => {
      const { error } = await supabase.rpc("reply_forward", { p_id: r.id, p_reply: text, p_done: done });
      if (error) return error.message;
      setReplies(x => ({ ...x, [r.id]: "" })); setTick(t => t + 1); if (onChange) onChange();
    }, done ? "Answer sent and marked done. " + r.from_name + " can see it." : "Answer sent to " + r.from_name + ".");
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ fontSize: 22 }}>Forwarded to me</h2>
        <ExportButton name="forwarded-cases" rows={shown} columns={[
          [r => when(r.created_at), "Forwarded"], [r => KIND[r.case_table] || r.case_table, "Kind"], ["case_ref", "Reference"], ["from_name", "From"], ["to_name", "To"],
          ["note", "What was asked"], ["status", "Status"], ["reply", "Answer"], [r => when(r.replied_at), "Answered"],
        ]} />
      </div>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>When a colleague needs your help on a case they forward it here with a note. Write your answer and mark it done, so the person who asked can see that it was followed up.</p>
      {msg && <div role={msg.ok ? "status" : "alert"} style={msgStyle(msg.ok)}>{msg.text}</div>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button style={chip(view === "mine")} onClick={() => setView("mine")}>For me ({waiting} waiting)</button>
        <button style={chip(view === "sent")} onClick={() => setView("sent")}>Sent by me ({sent.length})</button>
        {oversight && <button style={chip(view === "all")} onClick={() => setView("all")}>Everyone ({(rows || []).length})</button>}
      </div>
      {rows === null && !msg && <p style={{ color: "#777" }}>Loading...</p>}
      {rows && shown.length === 0 && <div style={S.card}><p style={{ fontSize: 15, color: "#555" }}>{view === "mine" ? "Nothing has been forwarded to you." : "Nothing here yet."}</p></div>}
      {shown.map(r => {
        const isOpen = open === r.id;
        const forMe = r.to_user === me.uid;
        return (
          <div key={r.id} style={{ ...S.card, marginBottom: 12, borderColor: forMe && r.status === "open" ? "#e8a39b" : "#e8e8e8" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <strong style={{ fontSize: 16 }}>{KIND[r.case_table] || r.case_table}</strong> <span style={{ fontSize: 13, color: "#777" }}>{r.case_ref}</span>{" "}
                <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, fontWeight: 700, background: r.status === "done" ? "#e9f6ee" : "#fff1e6", color: r.status === "done" ? "#1d6b3a" : "#a4510f" }}>{r.status === "done" ? "Done" : "Waiting for an answer"}</span>
                <div style={{ fontSize: 13, color: "#777", marginTop: 4 }}>From <strong>{r.from_name}</strong> to <strong>{r.to_name}</strong> · {when(r.created_at)}</div>
                <p style={{ fontSize: 14, color: "#333", margin: "8px 0 0", lineHeight: 1.6, whiteSpace: "pre-wrap" }}><strong>Asked:</strong> {r.note}</p>
                {r.reply && <p style={{ fontSize: 14, color: "#1d6b3a", margin: "8px 0 0", lineHeight: 1.6, whiteSpace: "pre-wrap" }}><strong>Answer ({when(r.replied_at)}):</strong> {r.reply}</p>}
              </div>
              <button style={S.small} onClick={() => setOpen(isOpen ? null : r.id)}>{isOpen ? "Hide case" : "See the case"}</button>
            </div>
            {isOpen && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #eee", fontSize: 14, color: "#444", lineHeight: 1.7 }}>
                {lines(r.snapshot || {}).map(([k, v]) => <div key={k}><span style={{ color: "#777" }}>{k}:</span> <span style={{ whiteSpace: "pre-wrap" }}>{String(v)}</span></div>)}
                <p style={{ fontSize: 12, color: "#999", marginTop: 8 }}>This is the case as it was when it was forwarded.</p>
              </div>
            )}
            {forMe && r.status === "open" && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #eee" }}>
                <label style={{ ...S.label, marginTop: 0 }} htmlFor={"fa-" + r.id}>Your answer</label>
                <textarea id={"fa-" + r.id} style={{ ...S.input, minHeight: 80 }} value={replies[r.id] || ""} onChange={e => setReplies(x => ({ ...x, [r.id]: e.target.value }))} maxLength={2000} disabled={!!pending} />
                <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                  <button style={{ ...S.btn, opacity: pending ? .6 : 1 }} disabled={!!pending} onClick={() => reply(r, true)}>{pending === "done:" + r.id ? "Sending..." : "Send answer and mark done"}</button>
                  <button style={S.btnGhost} disabled={!!pending} onClick={() => reply(r, false)}>{pending === "reply:" + r.id ? "Sending..." : "Send answer, keep open"}</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
