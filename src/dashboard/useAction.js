import { useRef, useState } from "react";

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Kampala" });

// One save at a time. While an action is running, a second click does nothing (a ref, so even a fast double-click cannot get through),
// every button the screen disables on "pending" shows it is working, and the result always appears in the banner,
// which stays on screen while the person scrolls. The time in the banner shows that a repeated action did run again.
//   act("save:" + id, async () => { const { error } = await ...; if (error) return "Could not save: " + error.message; }, "Saved.")
// The function returns an error text, or nothing when it worked.
export function useAction(setMsg) {
  const lock = useRef(false);
  const [pending, setPending] = useState(null);
  async function act(key, fn, okText) {
    if (lock.current) return false;
    lock.current = true; setPending(key); setMsg(null);
    let ok = false;
    try {
      const err = await fn();
      if (err) setMsg({ ok: false, text: err });
      else { ok = true; if (okText) setMsg({ ok: true, text: okText + " (" + clock() + ")" }); }
    } catch (e) {
      setMsg({ ok: false, text: "Something went wrong: " + (e && e.message ? e.message : e) + ". Please try again." });
    } finally { lock.current = false; setPending(null); }
    return ok;
  }
  return { pending, act };
}
