import { useState } from "react";

function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  // Fallback for pages opened without HTTPS
  const box = document.createElement("textarea");
  box.value = text;
  document.body.append(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  return ok ? Promise.resolve() : Promise.reject(new Error("Copy failed"));
}

export default function ShareMenu({ data, onClose }) {
  const [message, setMessage] = useState("");
  const text = encodeURIComponent(data.text);
  const subject = encodeURIComponent(data.title);
  const phone = /Android|iPhone|iPad/i.test(navigator.userAgent);
  const links = {
    WhatsApp: `https://wa.me/?text=${text}`,
    // Telegram needs a real web address in "url"
    Telegram: `https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${text}`,
    Gmail: `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${text}`,
    Email: `mailto:?subject=${subject}&body=${text}`,
    ...(phone && { SMS: `sms:?body=${text}` }),
  };
  const copy = () => copyText(data.text)
    .then(() => setMessage("Copied. Paste it into any app."))
    .catch((e) => setMessage(e.message));
  const more = async () => {
    try { await navigator.share(data); onClose(); }
    catch (e) {
      if (e.name !== "AbortError") setMessage("Your device’s share window didn’t open. Use another option.");
    }
  };

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label="Share note">
        <h3>Share “{data.title}”</h3>
        <div className="row">
          {Object.entries(links).map(([name, href]) => (
            <a className="button" key={name} href={href} rel="noreferrer"
              target={href.startsWith("https:") ? "_blank" : undefined}>{name}</a>
          ))}
          <button onClick={copy}>Copy</button>
          {navigator.share && <button onClick={more}>More apps</button>}
          <button className="ghost" onClick={onClose}>Close</button>
        </div>
        {message && <p>{message}</p>}
      </div>
    </>
  );
}
