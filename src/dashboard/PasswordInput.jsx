import { useState } from "react";
import { S } from "./ui.js";

// A password box with an eye button to show or hide what is typed. Same props as an <input>.
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <div style={{ position: "relative" }}>
      <input {...props} type={show ? "text" : "password"} style={{ ...S.input, paddingRight: 46 }} />
      <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
        style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, border: 0, background: "transparent", color: "#666", cursor: "pointer", display: "grid", placeItems: "center" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
          {show && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}
