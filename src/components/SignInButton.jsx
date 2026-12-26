import { useState } from "react";
import { configured, login } from "../services/firebase";

export default function SignInButton({ run }) {
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(() => localStorage.getItem("agreed") === "yes");
  const agree = (e) => {
    setAgreed(e.target.checked);
    localStorage.setItem("agreed", e.target.checked ? "yes" : "no");
  };
  const click = async () => {
    setBusy(true);
    await run(login);
    setBusy(false);
  };
  return (
    <div>
      <label className="agree">
        <input type="checkbox" checked={agreed} onChange={agree} />
        <span>I agree to the <a href="/terms.html" target="_blank">Terms</a> and <a href="/privacy.html" target="_blank">Privacy Policy</a></span>
      </label>
      <button disabled={!configured || !agreed || busy} onClick={click}>
      {busy ? "Opening Google…" : "Sign in with Google"}
      </button>
    </div>
  );
}
