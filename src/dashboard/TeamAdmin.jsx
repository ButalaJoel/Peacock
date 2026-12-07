import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { S, msgStyle } from "./ui.js";
import { ROLE_LABEL } from "./roles.js";
import { useAction } from "./useAction.js";
import ExportButton from "./ExportButton.jsx";

const ROLES = ["admin", "editor", "sales", "care", "qa", "gm", "agent"];
const WHAT = {
  admin: "Everything, including this Team page.", editor: "Projects, news, awards, media, reviews, newsletter subscribers.", sales: "Quotes, enquiries, applications, feedback, reviews, professionals, alerts. Can assign cases.",
  care: "Feedback and reviews. Can send feedback to QA.", qa: "Only feedback that was sent to QA.", gm: "Read-only view of quotes, enquiries, applications, feedback, reviews, professionals and activity.", agent: "Only their own quote requests and enquiries.",
};

// Administrators add people and set their role here. Each person needs their own login first
// (Supabase > Authentication > Users > Add user), so every action is recorded against a named account.
export default function TeamAdmin({ me }) {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState({ email: "", name: "", role: "agent" });
  const { pending, act } = useAction(setMsg);
  const load = useCallback(() => {
    supabase.rpc("team_directory").then(({ data, error }) => { if (error) setMsg({ ok: false, text: "Could not load the team: " + error.message }); else setList(data); });
  }, []);
  useEffect(() => { load(); }, [load]);
  const save = (email, name, role) => act("save:" + email, async () => {
    const { error } = await supabase.rpc("add_staff", { p_email: email, p_role: role, p_name: name });
    if (error) return error.message;
    load();
  }, "Saved " + (name || email) + " as " + (ROLE_LABEL[role] || role) + ".");
  async function add(e) {
    e.preventDefault();
    if (!form.email.trim()) return;
    if (await save(form.email, form.name, form.role)) setForm({ email: "", name: "", role: "agent" });
  }
  const remove = (p) => {
    if (!window.confirm("Remove " + p.full_name + " from the dashboard? Their login stays, but they can no longer see anything. Their past activity stays on record.")) return;
    return act("rm:" + p.user_id, async () => {
      const { error } = await supabase.rpc("remove_staff", { p_user: p.user_id });
      if (error) return error.message;
      load();
    }, "Removed " + p.full_name + ".");
  };
  return (
    <div>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Team</h2>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Everyone gets their own login so each response is recorded against a named person. Never share a login.</p>
      <div style={{ marginBottom: 14 }}><ExportButton name="team" rows={list} columns={[["full_name", "Name"], ["email", "Email"], [p => ROLE_LABEL[p.role] || p.role, "Role"]]} /></div>
      {msg && <div role="alert" style={msgStyle(msg.ok)}>{msg.text}</div>}
      {list === null && !msg && <p style={{ color: "#777" }}>Loading...</p>}
      <div style={{ display: "grid", gap: 8, marginBottom: 28 }}>
        {(list || []).map(p => (
          <div key={p.user_id} style={{ ...S.card, padding: "12px 16px", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 220px" }}><strong>{p.full_name}</strong><div style={{ fontSize: 13, color: "#777" }}>{p.email}</div></div>
            <select aria-label={"Role for " + p.full_name} style={{ ...S.input, width: "auto", padding: "7px 10px", fontSize: 13 }} value={p.role} disabled={p.user_id === me.uid || !!pending} onChange={e => save(p.email, p.full_name, e.target.value)}>
              {(ROLES.includes(p.role) ? ROLES : [p.role, ...ROLES]).map(r => <option key={r} value={r}>{ROLE_LABEL[r] || r}</option>)}
            </select>
            {p.user_id !== me.uid && <button style={{ ...S.small, color: "#a12b1f" }} disabled={!!pending} onClick={() => remove(p)}>{pending === "rm:" + p.user_id ? "Removing..." : "Remove"}</button>}
          </div>
        ))}
      </div>
      <div style={S.card}>
        <h3 style={{ fontSize: 17, marginBottom: 4 }}>Add a person</h3>
        <p style={{ fontSize: 13, color: "#777", lineHeight: 1.6 }}>First create their login in Supabase (Authentication, Users, Add user, tick Auto confirm) and give them the password; they can change it under Change password. Then add them here with the same email.</p>
        <form onSubmit={add}>
          <label style={S.label} htmlFor="tm-name">Full name</label>
          <input id="tm-name" style={S.input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <label style={S.label} htmlFor="tm-email">Login email</label>
          <input id="tm-email" type="email" required style={S.input} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <label style={S.label} htmlFor="tm-role">Role</label>
          <select id="tm-role" style={S.input} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>{ROLES.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
          <p style={S.hint}>{WHAT[form.role]}</p>
          <button style={{ ...S.btn, marginTop: 14 }} type="submit" disabled={!!pending}>{pending && pending.startsWith("save:") ? "Saving..." : "Save person"}</button>
        </form>
      </div>
    </div>
  );
}
