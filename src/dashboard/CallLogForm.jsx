import { useState } from "react";
import { supabase } from "../lib/supabase.js";
import { PRODUCTS } from "../data/products.catalogue.js";
import { S, msgStyle } from "./ui.js";

const blank = { type: "feedback", name: "", phone: "", invoice_no: "", product: "", message: "", invoice_date: "", quantity: "", batch_no: "", tech_notes: "", place: "", email: "", rating: "" };
const NAMES = [...new Set(PRODUCTS.map(p => p.name))].sort();

// Customer care records what a customer said on an order follow-up call. Only the fields on the invoice are required;
// batch number and technical details are optional. The record carries the staff member's own name.
export default function CallLogForm({ onChange }) {
  const [f, setF] = useState(blank);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = k => e => setF(v => ({ ...v, [k]: e.target.value }));
  const field = (k, label, props = {}) => (
    <>
      <label style={S.label} htmlFor={"cl-" + k}>{label}</label>
      <input id={"cl-" + k} style={S.input} value={f[k]} onChange={set(k)} {...props} />
    </>
  );

  async function submit(e) {
    e.preventDefault();
    setMsg(null); setBusy(true);
    const { data, error } = await supabase.rpc("log_customer_call", {
      p_type: f.type, p_name: f.name, p_phone: f.phone, p_invoice_no: f.invoice_no, p_product: f.product, p_message: f.message,
      p_invoice_date: f.invoice_date || null, p_quantity: f.quantity || null, p_batch_no: f.batch_no || null, p_tech_notes: f.tech_notes || null,
      p_place: f.place || null, p_email: f.email || null, p_rating: f.rating ? Number(f.rating) : null,
    });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setDone({ reference: data, complaint: f.type === "complaint" });
    setF(blank);
    if (onChange) onChange();
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Log a customer call</h2>
      <p style={{ fontSize: 13, color: "#777", marginBottom: 16, lineHeight: 1.6 }}>Record what the customer told you on the follow-up call. Copy the details from the invoice. Batch number and technical notes are optional, so fill them in only if you have them.</p>
      {done && (
        <div role="status" style={msgStyle(true)}>
          Saved as <strong>{done.reference}</strong>.{done.complaint ? " This is a complaint, so it is now in front of QA." : ""} You can log the next call below.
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
        {field("invoice_no", "Invoice number", { required: true, maxLength: 60 })}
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
    </div>
  );
}
