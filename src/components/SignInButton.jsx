import { useState } from "react";
import { configured, login } from "../services/firebase";

export default function SignInButton({ run }) {
  const [busy, setBusy] = useState(false);
  const click = async () => {
    setBusy(true);
    await run(login);
    setBusy(false);
  };
  return (
    <button disabled={!configured || busy} onClick={click}>
      {busy ? "Opening Google…" : "Sign in with Google"}
    </button>
  );
}
