import { useCallback, useEffect, useRef, useState } from "react";
import { getSettings, play, stop, unlock } from "../services/sound";
import { notify, dismiss } from "../services/notify";

// Local time in the format the date and time input uses
const localTime = (date) =>
  new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function Alarm({ notes, save }) {
  const [due, setDue] = useState(null);
  const latest = useRef({ notes, save });
  latest.current = { notes, save };

  const finish = useCallback((id) => {
    stop();
    dismiss(id);
    setDue(null);
  }, []);

  const snooze = useCallback((id) => {
    finish(id);
    const note = latest.current.notes.find((n) => n.id === id);
    if (!note) return;
    const remindAt = localTime(new Date(Date.now() + 5 * 60000));
    latest.current.save("notes", { ...note, remindAt }).catch((e) => alert(e.message));
  }, [finish]);

  useEffect(() => {
    document.addEventListener("pointerdown", unlock);
    const onMessage = ({ data }) => {
      if (data.action === "stop") finish(data.id);
      if (data.action === "snooze") snooze(data.id);
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    navigator.serviceWorker?.startMessages();
    return () => {
      document.removeEventListener("pointerdown", unlock);
      navigator.serviceWorker?.removeEventListener("message", onMessage);
    };
  }, [finish, snooze]);

  useEffect(() => {
    const timer = setInterval(() => {
      const note = notes.find((n) => {
        const late = Date.now() - new Date(n.remindAt).getTime();
        return n.remindAt && late >= 0 && late < 600000 && !localStorage.getItem(`rang-${n.id}-${n.remindAt}`);
      });
      if (!note) return;
      localStorage.setItem(`rang-${note.id}-${note.remindAt}`, "yes");
      setDue(note);
      play(getSettings());
      notify(note).catch(console.error);
    }, 3000);
    return () => clearInterval(timer);
  }, [notes]);

  if (!due) return null;
  return (
    <div className="alarm" role="alertdialog" aria-label="Reminder">
      <h2>⏰ {due.title}</h2>
      <div className="row" style={{ justifyContent: "center" }}>
        <button onClick={() => finish(due.id)}>Stop</button>
        <button className="ghost" onClick={() => snooze(due.id)}>Snooze 5 min</button>
      </div>
    </div>
  );
}
