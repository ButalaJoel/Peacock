import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { S, msgStyle } from "./ui.js";
import { when } from "./csv.js";
import { useAction } from "./useAction.js";
import { ROLE_LABEL } from "./roles.js";

const MISSING = "Forwarding is not switched on yet: ask the administrator to run 14-forwarding.sql in Supabase.";
const isMissing = e => e && /does not exist|schema cache|could not find|not found/i.test(e.message || "") && !/was not found/i.test(e.message || "");

// "Forward" under a case: pick a colleague, say what you need, send. They get a copy of the case in their own
// "Forwarded to me" list and answer there. Works for every role, including the view-only general manager, because it changes nothing on the case itself.
export default function ForwardCase({ table, id, refText, onSent }) {
  const [open, setOpen] = useState(false);
  const [targets, setTargets] = useState(null);
  const [history, setHistory] = useState([]);
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState(null);
  const { pending, act } = useAction(setMsg);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    let off = false;
    supabase.rpc("forward_targets").then(({ data, error }) => { if (off) return; if (error) setMsg({ ok: false, text: isMissing(error) ? MISSING : "Could not load the team: " + error.message }); else setTargets(data); });
    supabase.from("case_forwards").select("*").eq("case_table", table).eq("case_id", id).order("created_at", { ascending: false }).limit(20)
      .then(({ data }) => { if (!off && data) setHistory(data); });
    return () => { off = true; };
  }, [open, table, id, tick]);

  const send = e => {
    e.preventDefault();
    if (!to) return setMsg({ ok: false, text: "Choose who to forward it to." });
    if (note.trim().length < 3) return setMsg({ ok: false, text: "Write a short note saying what you need from them." });
    const who = (targets || []).find(t => t.user_id === to);
    act("send", async () => {
      const { error } = await supabase.rpc("forward_case", { p_table: table, p_id: id, p_to: to, p_note: note.trim() });
      if (error) return isMissing(error) ? MISSING : error.message;
      setNote(""); setTo(""); setTick(t => t + 1); if (onSent) onSent();
    }, "Forwarded to " + (who ? who.full_name : "your colleague") + ". They will see it in Forwarded to me" + (refText ? " (" + refText + ")" : "") + ".");
  };

  return (
    <div style={{ marginTop: 12 }}>
      <button type="button" style={S.btnGhost} onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? "Close forward" : "Forward to a colleague"}</button>
      {open && (
        <form onSubmit={send} style={{ ...S.card, marginTop: 10, background: "#faf9f6" }}>
          {msg && <div role={msg.ok ? "status" : "alert"} style={{ ...msgStyle(msg.ok), position: "static", boxShadow: "none" }}>{msg.text}</div>}
          <label style={{ ...S.label, marginTop: 0 }} htmlFor={"fw-to-" + id}>Forward to</label>
          <select id={"fw-to-" + id} style={S.input} value={to} onChange={e => setTo(e.target.value)} disabled={!!pending}>
            <option value="">{targets ? "Choose a colleague" : "Loading..."}</option>
            {(targets || []).map(t => <option key={t.user_id} value={t.user_id}>{t.full_name} ({ROLE_LABEL[t.role] || t.role})</option>)}
          </select>
          <label style={S.label} htmlFor={"fw-note-" + id}>What do you need from them?</label>
          <textarea id={"fw-note-" + id} style={{ ...S.input, minHeight: 80 }} value={note} onChange={e => setNote(e.target.value)} maxLength={2000} disabled={!!pending}
            placeholder="For example: customer says the paint peeled after one week. Please advise on surface preparation." />
          <button type="submit" style={{ ...S.btn, marginTop: 12, opacity: pending ? .6 : 1 }} disabled={!!pending}>{pending ? "Sending..." : "Send"}</button>
          {history.length > 0 && (
            <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid #eee", fontSize: 13, color: "#555", lineHeight: 1.6 }}>
              <strong>Already forwarded</strong>
              {history.map(h => (
                <div key={h.id} style={{ marginTop: 8 }}>
                  {h.from_name} to <strong>{h.to_name}</strong> · {when(h.created_at)} · {h.status === "done" ? "Done" : "Waiting for an answer"}
                  <div style={{ whiteSpace: "pre-wrap" }}>"{h.note}"</div>
                  {h.reply && <div style={{ whiteSpace: "pre-wrap", color: "#1d6b3a" }}>Answer from {h.to_name}: {h.reply}</div>}
                </div>
              ))}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
