import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { PRODUCTS } from "../data/products.catalogue.js";
import { S, msgStyle } from "./ui.js";
import { when } from "./csv.js";
import { useAction } from "./useAction.js";
import ExportButton from "./ExportButton.jsx";

// Peacock has no distributors, so every sale is from the head office unless the customer says otherwise.
const HEAD_OFFICE = "Peacock Head Office";
// Invoices read INV/2026/06196: the staff member types only the last number, the rest is added for them.
const invoiceNo = (year, n) => { const d = String(n).replace(/\D/g, ""); return d ? "INV/" + year + "/" + d.padStart(5, "0") : ""; };
const blank = { type: "feedback", name: "", phone: "", invoice_no: "", product: "", message: "", invoice_date: "", quantity: "", batch_no: "", tech_notes: "", place: HEAD_OFFICE, email: "", rating: "" };
const NAMES = [...new Set(PRODUCTS.map(p => p.name))].sort();

// Customer care records what a customer said on an order follow-up call. Only the fields on the invoice are required;
// batch number and technical details are optional. The record carries the staff member's own name.
export default function CallLogForm({ onChange }) {
  const [f, setF] = useState(blank);
  const [msg, setMsg] = useState(null);
  const { pending, act } = useAction(setMsg);
  const busy = !!pending;
  const [done, setDone] = useState(null);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [calls, setCalls] = useState(null);
  const [tick, setTick] = useState(0);
  const top = useRef(null);
  const last = useRef({ sig: "", ref: "", at: 0 });
  useEffect(() => {
    let off = false;
    supabase.from("feedback").select("reference, type, name, phone, invoice_no, product, message, status, created_at, logged_by_name").eq("source", "call").order("created_at", { ascending: false }).limit(300)
      .then(({ data }) => { if (!off) setCalls(data || []); });
    return () => { off = true; };
  }, [tick]);
  const set = k => e => setF(v => ({ ...v, [k]: e.target.value }));
  const field = (k, label, props = {}) => (
    <>
      <label style={S.label} htmlFor={"cl-" + k}>{label}</label>
      <input id={"cl-" + k} style={S.input} value={f[k]} onChange={set(k)} {...props} />
    </>
  );

  function submit(e) {
    e.preventDefault();
    // The same call sent twice within 15 minutes (a double click, or a second tap when the page looked idle) is not saved again.
    const inv = invoiceNo(year, f.invoice_no);
    if (year.length !== 4) { setMsg({ ok: false, text: "Type the invoice year with four digits, for example 2026." }); return; }
    const sig = [f.type, f.name, f.phone, inv, f.message].map(x => String(x).trim().toLowerCase()).join("|");
    if (last.current.sig === sig && Date.now() - last.current.at < 15 * 60 * 1000) {
      setDone({ reference: last.current.ref, complaint: f.type === "complaint", again: true });
      setF(blank);
      if (top.current) top.current.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setDone(null);
    return act("call", async () => {
      const { data, error } = await supabase.rpc("log_customer_call", {
        p_type: f.type, p_name: f.name, p_phone: f.phone, p_invoice_no: inv, p_product: f.product, p_message: f.message,
        p_invoice_date: f.invoice_date || null, p_quantity: f.quantity || null, p_batch_no: f.batch_no || null, p_tech_notes: f.tech_notes || null,
        p_place: f.place || null, p_email: f.email || null, p_rating: f.rating ? Number(f.rating) : null,
      });
      if (error) return error.message;
      last.current = { sig, ref: data, at: Date.now() };
      setDone({ reference: data, complaint: f.type === "complaint" });
      setF(blank); setTick(t => t + 1);
      if (onChange) onChange();
      if (top.current) top.current.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <div style={{ maxWidth: 720 }} ref={top}>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Log a customer call</h2>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Record what the customer told you on the follow-up call. Copy the details from the invoice. Batch number and technical notes are optional, so fill them in only if you have them.</p>
      {done && (
        <div role="status" style={msgStyle(true)}>
          {done.again ? "This call was already saved a moment ago as " : "Saved as "}<strong>{done.reference}</strong>.{done.again ? " It was not saved a second time." : ""}{done.complaint ? " This is a complaint, so it is now in front of QA." : ""} You can log the next call below.
        </div>
      )}
      {msg && <div role="alert" style={msgStyle(false)}>{msg.text}</div>}
      <form onSubmit={submit} style={S.card}>
        <label style={S.label} htmlFor="cl-type">What did the customer say?</label>
        <select id="cl-type" style={S.input} value={f.type} onChange={set("type")}>
          <option value="feedback">General feedback</option>
          <option value="complaint">A complaint (goes to QA)</option>
          <option value="compliment">A compliment</option>
        </select>

        <h3 style={{ fontSize: 15, margin: "22px 0 0" }}>Customer and invoice (required)</h3>
        {field("name", "Customer name", { required: true, maxLength: 120 })}
        {field("phone", "Customer phone", { required: true, maxLength: 40, inputMode: "tel" })}
        <label style={S.label} htmlFor="cl-invoice_no">Invoice number</label>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontWeight: 600 }}>INV /</span>
          <input aria-label="Invoice year" style={{ ...S.input, width: 76, marginTop: 0 }} inputMode="numeric" maxLength={4} value={year} onChange={e => setYear(e.target.value.replace(/\D/g, ""))} />
          <span style={{ fontWeight: 600 }}>/</span>
          <input id="cl-invoice_no" style={{ ...S.input, flex: 1, marginTop: 0 }} inputMode="numeric" required maxLength={8} placeholder="6196" value={f.invoice_no} onChange={e => setF(v => ({ ...v, invoice_no: e.target.value.replace(/\D/g, "") }))} />
        </div>
        <p style={S.hint}>{f.invoice_no && year.length === 4 ? "Will be saved as " + invoiceNo(year, f.invoice_no) + "." : "Type only the last number from the invoice, for example 6196. The INV and the year are added for you."}</p>
        <label style={S.label} htmlFor="cl-product">Product</label>
        <input id="cl-product" list="cl-products" style={S.input} value={f.product} onChange={set("product")} required maxLength={160} />
        <datalist id="cl-products">{NAMES.map(n => <option key={n} value={n} />)}</datalist>
        <p style={S.hint}>Start typing to pick from our products, or type what the invoice says.</p>
        <label style={S.label} htmlFor="cl-message">What the customer said</label>
        <textarea id="cl-message" style={{ ...S.input, minHeight: 110 }} value={f.message} onChange={set("message")} required minLength={5} maxLength={4000} />

        <h3 style={{ fontSize: 15, margin: "24px 0 0" }}>If you have them (optional)</h3>
        {field("invoice_date", "Invoice date", { type: "date" })}
        {field("quantity", "Quantity and pack size", { maxLength: 60, placeholder: "for example 4 x 4L" })}
        {field("batch_no", "Batch number", { maxLength: 60 })}
        <label style={S.label} htmlFor="cl-tech_notes">Technical details</label>
        <textarea id="cl-tech_notes" style={{ ...S.input, minHeight: 80 }} value={f.tech_notes} onChange={set("tech_notes")} maxLength={2000} />
        <p style={S.hint}>Surface painted, colour, how it was applied, how long after painting the problem appeared, and so on.</p>
        {field("place", "Where the customer bought it", { maxLength: 160 })}
        {field("email", "Customer email", { type: "email", maxLength: 254 })}
        <label style={S.label} htmlFor="cl-rating">Rating out of 5</label>
        <select id="cl-rating" style={{ ...S.input, maxWidth: 160 }} value={f.rating} onChange={set("rating")}><option value="">Not given</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}</option>)}</select>

        <button type="submit" disabled={busy} style={{ ...S.btn, marginTop: 24, opacity: busy ? .6 : 1 }}>{busy ? "Saving..." : "Save this call"}</button>
      </form>

      <div style={{ ...S.card, marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
          <h3 style={{ fontSize: 17 }}>Calls logged{calls ? " (" + calls.length + ")" : ""}</h3>
          <ExportButton name="calls-logged" rows={calls} columns={[["reference", "Reference"], [r => when(r.created_at), "Logged"], ["type", "Type"], ["name", "Customer"], ["phone", "Phone"], ["invoice_no", "Invoice"], ["product", "Product"], ["message", "What the customer said"], ["status", "Status"], ["logged_by_name", "Logged by"]]} />
        </div>
        {calls === null && <p style={{ color: "#777", fontSize: 14 }}>Loading...</p>}
        {calls && calls.length === 0 && <p style={{ color: "#777", fontSize: 14 }}>No calls logged yet.</p>}
        {(calls || []).slice(0, 15).map(c => (
          <div key={c.reference} style={{ borderTop: "1px solid #eee", padding: "8px 0", fontSize: 14 }}>
            <strong>{c.reference}</strong> · {c.name} · {c.product} <span style={{ color: "#888", fontSize: 12 }}>· {c.type} · {when(c.created_at)}{c.logged_by_name ? " · " + c.logged_by_name : ""}</span>
          </div>
        ))}
        {calls && calls.length > 15 && <p style={{ fontSize: 12, color: "#888", marginTop: 8 }}>Showing the latest 15. The spreadsheet has all {calls.length}.</p>}
      </div>
    </div>
  );
}
