import { supabase } from "../lib/supabase.js";
import { S } from "./ui.js";
import { when } from "./csv.js";

// Under every case: who last handled it, and who it is assigned to. The database stamps the name itself,
// so it cannot be typed in or faked. Sales and admin assign cases to field agents; an agent can take an unassigned one.
export default function CaseMeta({ r, table, me, team, onChange, onError }) {
  const agents = (team || []).filter(t => t.role === "agent");
  const mine = me && r.assigned_to === me.uid;
  async function assign(value) {
    const { error } = await supabase.from(table).update({ assigned_to: value || null }).eq("id", r.id);
    if (error) { if (onError) onError("Could not assign: " + error.message); } else if (onChange) onChange();
  }
  const assignedName = r.assigned_to ? ((team || []).find(t => t.user_id === r.assigned_to) || {}).full_name || (mine ? "you" : "a team member") : null;
  const canAssign = me && ["admin", "sales"].includes(me.role) && agents.length > 0 && r.assigned_to !== undefined;
  return (
    <div style={{ margin: "10px 0", padding: "10px 12px", background: "#f7f7f5", borderRadius: 9, fontSize: 13, color: "#555", lineHeight: 1.7 }}>
      {r.handled_by_name ? <div>Last handled by <strong>{r.handled_by_name}</strong> on {when(r.handled_at)}</div> : <div>Not handled yet</div>}
      {r.assigned_to !== undefined && (
        canAssign ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
            <label htmlFor={"as-" + r.id} style={{ fontWeight: 700 }}>Assigned to</label>
            <select id={"as-" + r.id} style={{ ...S.input, width: "auto", padding: "6px 10px", fontSize: 13 }} value={r.assigned_to || ""} onChange={e => assign(e.target.value)}>
              <option value="">Nobody (unassigned)</option>
              {agents.map(a => <option key={a.user_id} value={a.user_id}>{a.full_name}</option>)}
            </select>
          </div>
        ) : me && me.role === "agent" && !r.assigned_to ? (
          <div style={{ marginTop: 6 }}><button style={S.small} onClick={() => assign(me.uid)}>Take this request</button> <span>so it is recorded against your account</span></div>
        ) : (
          <div>Assigned to: <strong>{assignedName || "nobody yet"}</strong></div>
        )
      )}
    </div>
  );
}
