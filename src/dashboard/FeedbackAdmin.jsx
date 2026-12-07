import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { toCsv, downloadCsv, when } from "./csv.js";
import { S, msgStyle } from "./ui.js";
import { useAction } from "./useAction.js";
import ForwardCase from "./ForwardCase.jsx";

const STATUSES = [["new", "New"], ["investigating", "Investigating"], ["resolved", "Resolved"], ["closed", "Closed"]];
const TONE = { new: ["#fff1e6", "#a4510f"], investigating: ["#eef3fb", "#1f4f94"], resolved: ["#e9f6ee", "#1d6b3a"], closed: ["#f2f2f2", "#666"] };

export default function FeedbackAdmin({ ro, isAdmin, onChange, me }) {
  const [rows, setRows] = useState(null);
  const [tick, setTick] = useState(0);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(null);
  const [notes, setNotes] = useState({});
  const { pending, act } = useAction(setMsg);

  useEffect(() => {
    let off = false;
    supabase.from("feedback").select("*").order("created_at", { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (off) return; if (error) setMsg({ ok: false, text: "Could not load feedback: " + error.message + " (has 03-peacock-forms.sql been run?)" }); else setRows(data); });
    return () => { off = true; };
  }, [tick]);
  const refresh = () => { setTick(t => t + 1); if (onChange) onChange(); };

  const changeStatus = (r, next) => act("status:" + r.id, async () => {
    const patch = { status: next, resolved_at: next === "resolved" || next === "closed" ? (r.resolved_at || new Date().toISOString()) : null };
    const { error } = await supabase.from("feedback").update(patch).eq("id", r.id);
    if (error) return "Could not update " + r.reference + ": " + error.message;
    refresh();
  }, r.reference + " is now " + (STATUSES.find(x => x[0] === next) || [0, next])[1] + ".");
  const sendToQa = r => {
    if (!window.confirm("Send this feedback to QA? They will see it in their own list.")) return;
    act("qa:" + r.id, async () => {
      const { error } = await supabase.from("feedback").update({ qa_flag: true }).eq("id", r.id);
      if (error) return "Could not send to QA: " + error.message;
      refresh();
    }, r.reference + " was sent to QA.");
  };
  // Saves the written answer. The status is saved the moment it is chosen, and each of the two shows its own confirmation.
  const saveResolution = r => act("save:" + r.id, async () => {
    const text = (notes[r.id] != null ? notes[r.id] : r.resolution || "").trim();
    const { error } = await supabase.from("feedback").update({ resolution: text || null }).eq("id", r.id);
    if (error) return "Could not save the message for " + r.reference + ": " + error.message;
    refresh();
  }, "Saved what we did for " + r.reference + ".");
  const makeReview = r => act("review:" + r.id, async () => {
    const first = (r.name || "Customer").trim().split(/\s+/)[0];
    const { error } = await supabase.from("reviews").insert({ feedback_id: r.id, display_name: first.slice(0, 60), rating: r.rating, body: r.message.slice(0, 600), product: r.product || null, place: r.place || null, published: false });
    if (error) return "Could not create the review: " + error.message + " (has 07-peacock-reviews.sql been run?)";
  }, "Added to the Reviews tab as a draft. Check the wording there, then publish it.");
  const remove = r => {
    if (!window.confirm("Delete this message from " + r.name + " for good?")) return;
    act("delete:" + r.id, async () => {
      const { error } = await supabase.from("feedback").delete().eq("id", r.id);
      if (error) return "Could not delete: " + error.message;
      refresh();
    }, "Deleted " + r.reference + ".");
  };

  const shown = (rows || []).filter(r => (status === "all" || r.status === status));
  const exportCsv = () => downloadCsv("peacock-feedback.csv", toCsv(shown, [
    ["reference", "Reference"], [r => when(r.created_at), "Received"], ["status", "Status"], ["name", "Name"], ["phone", "Phone"], ["email", "Email"],
    ["product", "Product"], ["invoice_no", "Invoice"], ["quantity", "Quantity"], ["batch_no", "Batch"], ["tech_notes", "Technical notes"], ["logged_by_name", "Logged by"], ["place", "Bought at"], ["rating", "Rating"], ["message", "Message"], ["resolution", "What we did"], [r => when(r.resolved_at), "Resolved"],
  ]));
  const chip = on => ({ padding: "7px 16px", borderRadius: 30, border: "1px solid " + (on ? "#222" : "#ccc"), background: on ? "#222" : "#fff", color: on ? "#fff" : "#333", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ fontSize: 22 }}>Feedback</h2>
        <button style={S.btnGhost} disabled={!shown.length} onClick={exportCsv}>Download as spreadsheet (CSV)</button>
      </div>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Messages from the Feedback page. Contact the customer yourself, write what was done under "What we did", then set the status to Resolved. Changing the status from New marks the alert as handled.</p>
      {msg && <div role="alert" style={msgStyle(msg.ok)}>{msg.text}</div>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button style={chip(status === "all")} onClick={() => setStatus("all")}>Any status</button>
        {STATUSES.map(([v, l]) => <button key={v} style={chip(status === v)} onClick={() => setStatus(v)}>{l} ({(rows || []).filter(r => r.status === v).length})</button>)}
      </div>
      {rows === null && !msg && <p style={{ color: "#777" }}>Loading...</p>}
      {rows && shown.length === 0 && <div style={S.card}><p style={{ fontSize: 15, color: "#555" }}>Nothing here.</p></div>}
      {shown.map(r => {
        const [bg, fg] = TONE[r.status] || TONE.new;
        const isOpen = open === r.id;
        return (
          <div key={r.id} style={{ ...S.card, marginBottom: 12, borderColor: (r.type === "complaint" || (r.rating && r.rating <= 2)) && r.status === "new" ? "#e8a39b" : "#e8e8e8" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <strong style={{ fontSize: 16 }}>Feedback</strong> <span style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: bg, color: fg, fontWeight: 700 }}>{STATUSES.find(s => s[0] === r.status)[1]}</span>
                {r.rating ? <span style={{ marginLeft: 8, color: "#c9772b" }}>{"★".repeat(r.rating)}</span> : null}
                {r.rating >= 4 && r.publish_ok ? <span style={{ marginLeft: 8, fontSize: 12, color: "#1d6b3a" }}>OK to publish</span> : null}
                <div style={{ fontSize: 13, color: "#777", marginTop: 4 }}>{r.reference} · {when(r.created_at)}</div>
                <div style={{ fontSize: 13, color: "#555", marginTop: 4 }}>{r.name}{r.phone ? " · " + r.phone : ""}{r.email ? " · " + r.email : ""}</div>
                <p style={{ fontSize: 14, color: "#333", margin: "8px 0 0", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{isOpen ? r.message : r.message.length > 160 ? r.message.slice(0, 160) + "..." : r.message}</p>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <select aria-label="Status" disabled={ro || !!pending} style={{ ...S.input, width: "auto", padding: "7px 10px", fontSize: 13 }} value={r.status} onChange={e => changeStatus(r, e.target.value)}>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                <button style={S.small} onClick={() => setOpen(isOpen ? null : r.id)}>{isOpen ? "Hide" : "Details"}</button>
              </div>
            </div>
            {isOpen && (
              <fieldset disabled={!!ro || !!pending} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #eee" }}>
                <div style={{ fontSize: 13, color: "#555", marginBottom: 8 }}>{r.handled_by_name ? <span>Last handled by <strong>{r.handled_by_name}</strong> on {when(r.handled_at)}</span> : "Not handled yet"}{r.qa_flag ? <strong style={{ color: "#a4510f" }}> · Sent to QA</strong> : null}</div>
                {(r.invoice_no || r.quantity || r.batch_no || r.tech_notes || r.source === "call") && (
                  <div style={{ fontSize: 14, color: "#444", marginBottom: 8, lineHeight: 1.7 }}>
                    {r.source === "call" && <div>Logged from a call by <strong>{r.logged_by_name || "staff"}</strong></div>}
                    {r.invoice_no && <div>Invoice: <strong>{r.invoice_no}</strong>{r.invoice_date ? " (" + r.invoice_date + ")" : ""}{r.quantity ? " · Quantity: " + r.quantity : ""}</div>}
                    {r.batch_no && <div>Batch number: <strong>{r.batch_no}</strong></div>}
                    {r.tech_notes && <div style={{ whiteSpace: "pre-wrap" }}>Technical notes: {r.tech_notes}</div>}
                  </div>
                )}
                {(r.product || r.place) && <div style={{ fontSize: 14, color: "#444", marginBottom: 8 }}>{r.product ? "Product: " + r.product : ""}{r.product && r.place ? " · " : ""}{r.place ? "Bought at: " + r.place : ""}</div>}
                <label style={S.label}>What we did (private)</label>
                <textarea style={{ ...S.input, minHeight: 70 }} defaultValue={r.resolution || ""} onChange={e => setNotes(n => ({ ...n, [r.id]: e.target.value }))} />
                <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                  <button style={S.btn} onClick={() => saveResolution(r)}>{pending === "save:" + r.id ? "Saving..." : "Save"}</button>
                  {r.rating >= 4 && r.publish_ok && <button style={S.btnGhost} onClick={() => makeReview(r)}>Make a review</button>}
                  {!r.qa_flag && me && ["admin", "sales", "care"].includes(me.role) && <button style={S.btnGhost} onClick={() => sendToQa(r)}>Send to QA</button>}
                  {isAdmin && <button style={S.btnGhost} onClick={() => remove(r)}>Delete</button>}
                </div>
              </div>
              </fieldset>
            )}
            {isOpen && <ForwardCase table="feedback" id={r.id} refText={r.reference} />}
          </div>
        );
      })}
    </div>
  );
}
