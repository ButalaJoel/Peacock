import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";
import Login from "./Login.jsx";
import SetPassword from "./SetPassword.jsx";
import ProjectsAdmin from "./ProjectsAdmin.jsx";
import NewsAdmin from "./NewsAdmin.jsx";
import QuotesAdmin from "./QuotesAdmin.jsx";
import EnquiriesAdmin from "./EnquiriesAdmin.jsx";
import SubscribersAdmin from "./SubscribersAdmin.jsx";
import AlertsAdmin from "./AlertsAdmin.jsx";
import ApplicationsAdmin from "./ApplicationsAdmin.jsx";
import FeedbackAdmin from "./FeedbackAdmin.jsx";
import AwardsAdmin from "./AwardsAdmin.jsx";
import ReviewsAdmin from "./ReviewsAdmin.jsx";
import ProfessionalsAdmin from "./ProfessionalsAdmin.jsx";
import MediaAdmin from "./MediaAdmin.jsx";
import ActivityAdmin from "./ActivityAdmin.jsx";
import CallLogForm from "./CallLogForm.jsx";
import ScansAdmin from "./ScansAdmin.jsx";
import TeamAdmin from "./TeamAdmin.jsx";
import ForwardsAdmin from "./ForwardsAdmin.jsx";
import { tabsFor, isReadOnly, ROLE_LABEL } from "./roles.js";
import { S } from "./ui.js";

const COMING = [];

export default function DashboardPage() {
  const [session, setSession] = useState(undefined);
  const [staff, setStaff] = useState({ uid: null, role: undefined, name: "" });
  const [team, setTeam] = useState([]);
  const [tab, setTab] = useState("projects");
  // "recovery" = arrived from a password-reset email link; "change" = signed-in person chose Change password.
  const [pwMode, setPwMode] = useState(null);
  const [fresh, setFresh] = useState({ quotes: 0, enquiries: 0, alerts: 0, applications: 0, feedback: 0, professionals: 0, forwards: 0 });
  const uid = session ? session.user.id : null;

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setPwMode("recovery");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !uid) return undefined;
    let off = false;
    // full_name only exists once 11-roles.sql has been run; fall back so the dashboard still opens before that.
    supabase.from("staff").select("role, full_name").eq("user_id", uid).maybeSingle()
      .then(({ data, error }) => {
        if (off) return;
        if (!error) { setStaff({ uid, role: data ? data.role : false, name: data && data.full_name ? data.full_name : "" }); return; }
        supabase.from("staff").select("role").eq("user_id", uid).maybeSingle()
          .then(({ data: d2 }) => { if (!off) setStaff({ uid, role: d2 ? d2.role : false, name: "" }); });
      });
    return () => { off = true; };
  }, [uid]);

  const role = staff.uid === uid ? staff.role : undefined;
  const isStaff = !!role;
  const allowed = useMemo(() => (role ? tabsFor(role) : []), [role]);
  const shownTab = allowed.includes(tab) ? tab : allowed[0];
  const readOnly = isReadOnly(role);
  useEffect(() => {
    if (!supabase || !role || !["admin", "sales", "gm", "care"].includes(role)) return;
    supabase.rpc("team_directory").then(({ data }) => { if (data) setTeam(data); });
  }, [role]);
  const countNew = useCallback(() => {
    const count = table => supabase.from(table).select("id", { count: "exact", head: true }).eq("status", "new").then(({ count: c }) => c || 0);
    const openAlerts = supabase.from("lead_alerts").select("id", { count: "exact", head: true }).eq("status", "open").then(({ count: c }) => c || 0);
    // Cases a colleague forwarded to me that I have not answered yet (0 until 14-forwarding.sql has been run).
    const forwards = supabase.from("case_forwards").select("id", { count: "exact", head: true }).eq("to_user", uid).eq("status", "open").then(({ count: c }) => c || 0);
    Promise.all([count("quote_requests"), count("enquiries"), openAlerts, count("dealer_applications"), count("feedback"), count("professional_requests"), forwards]).then(([quotes, enquiries, alerts, applications, feedback, professionals, fwd]) => setFresh({ quotes, enquiries, alerts, applications, feedback, professionals, forwards: fwd }));
  }, [uid]);
  useEffect(() => { if (supabase && isStaff) countNew(); }, [isStaff, tab, countNew]);

  if (!supabase) return <p style={{ padding: 60, textAlign: "center" }}>The database is not connected yet (src/config/supabase.js is blank).</p>;
  if (session === undefined) return <p style={{ padding: 60, textAlign: "center", color: "#777" }}>Loading...</p>;
  if (!session) return <Login />;
  if (pwMode === "recovery") {
    return <SetPassword title="Choose a new password" intro={"For " + session.user.email} onDone={() => setPwMode(null)} />;
  }
  if (role === undefined) return <p style={{ padding: 60, textAlign: "center", color: "#777" }}>Checking your access...</p>;
  if (role === false) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "70px 24px", textAlign: "center" }}>
        <h1 style={{ fontSize: 24, marginBottom: 10 }}>No access</h1>
        <p style={{ fontSize: 15, color: "#555", lineHeight: 1.7, marginBottom: 20 }}>You are signed in as {session.user.email}, but this account has not been added to the staff list. Ask an administrator to add you.</p>
        <button style={S.btnGhost} onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
    );
  }

  if (pwMode === "change") {
    return <SetPassword title="Change your password" intro={"Signed in as " + session.user.email} onDone={() => setPwMode(null)} onCancel={() => setPwMode(null)} />;
  }

  const badge = n => (n ? " (" + n + " new)" : "");
  const TABS = [["projects", "Projects"], ["news", "News & updates"], ["quotes", "Quote requests" + badge(fresh.quotes)], ["enquiries", "Enquiries" + badge(fresh.enquiries)], ["applications", "Applications" + badge(fresh.applications)], ["calllog", "Log a call"], ["feedback", "Feedback" + badge(fresh.feedback)], ["reviews", "Reviews"], ["professionals", "Professionals" + badge(fresh.professionals)], ["awards", "Awards"], ["media", "Media library"], ["alerts", "Alerts" + (fresh.alerts ? " (" + fresh.alerts + " waiting)" : "")], ["subscribers", "Newsletter subscribers"], ["activity", "Activity"], ["scans", "QR scans"], ["forwards", "Forwarded to me" + (fresh.forwards ? " (" + fresh.forwards + " waiting)" : "")], ["team", "Team"]].filter(([id]) => allowed.includes(id));
  return (
    <div style={S.wrap}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 26 }}>
        <div>
          <h1 style={{ fontSize: 28 }}>{staff.name ? "Welcome, " + staff.name.split(" ")[0] : "Website dashboard"}</h1>
          <p style={{ fontSize: 13, color: "#777", marginTop: 4 }}>Peacock Paints website dashboard · signed in as {session.user.email} ({ROLE_LABEL[role] || role})</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <a href="/" style={{ ...S.btnGhost, textDecoration: "none" }}>View website</a>
          <button style={S.btnGhost} onClick={() => setPwMode("change")}>Change password</button>
          <button style={{ ...S.btnGhost, borderColor: "#222", color: "#222" }} onClick={() => supabase.auth.signOut()}>Log out</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 26 }}>
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} aria-pressed={shownTab === id} style={{ padding: "8px 18px", borderRadius: 30, border: "1px solid " + (shownTab === id ? "#222" : "#ccc"), background: shownTab === id ? "#222" : "#fff", color: shownTab === id ? "#fff" : "#333", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>{label}</button>
        ))}
        {COMING.map(c => <span key={c} title="Coming in a later step" style={{ padding: "8px 18px", borderRadius: 30, border: "1px dashed #ccc", color: "#aaa", fontSize: 13 }}>{c}</span>)}
      </div>
      {readOnly && <div role="status" style={{ background: "#eef3fa", color: "#1f4f8f", padding: "10px 14px", borderRadius: 9, fontSize: 13, marginBottom: 18 }}>You have a view-only account. You can read everything here but cannot change anything.</div>}
      {shownTab === "projects" && <ProjectsAdmin />}
      {shownTab === "news" && <NewsAdmin />}
      {shownTab === "quotes" && <QuotesAdmin ro={readOnly} onChange={countNew} me={{ uid, role }} team={team} />}
      {shownTab === "enquiries" && <EnquiriesAdmin ro={readOnly} onChange={countNew} me={{ uid, role }} team={team} />}
      {shownTab === "applications" && <ApplicationsAdmin ro={readOnly} isAdmin={role === "admin"} onChange={countNew} />}
      {shownTab === "professionals" && <ProfessionalsAdmin ro={readOnly} isAdmin={role === "admin"} onChange={countNew} />}
      {shownTab === "media" && <MediaAdmin />}
      {shownTab === "reviews" && <fieldset disabled={readOnly} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}><ReviewsAdmin /></fieldset>}
      {shownTab === "awards" && <AwardsAdmin />}
      {shownTab === "feedback" && <FeedbackAdmin ro={readOnly} isAdmin={role === "admin"} onChange={countNew} me={{ uid, role }} />}
      {shownTab === "alerts" && <AlertsAdmin isAdmin={role === "admin"} onChange={countNew} />}
      {shownTab === "subscribers" && <SubscribersAdmin />}
      {shownTab === "activity" && <ActivityAdmin team={team} />}
      {shownTab === "calllog" && <CallLogForm onChange={countNew} />}
      {shownTab === "scans" && <ScansAdmin />}
      {shownTab === "forwards" && <ForwardsAdmin me={{ uid, role }} onChange={countNew} />}
      {shownTab === "team" && <TeamAdmin me={{ uid, role }} />}
    </div>
  );
}
