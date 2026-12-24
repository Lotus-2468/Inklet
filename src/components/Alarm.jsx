import { useEffect, useState } from "react";
import { getSettings, play, stop, unlock } from "../services/sound";

// Rings for due notes while the app is open
export default function Alarm({ notes }) {
  const [due, setDue] = useState(null);

  useEffect(() => {
    document.addEventListener("pointerdown", unlock);
    return () => document.removeEventListener("pointerdown", unlock);
  }, []);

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
      navigator.vibrate?.([500, 200, 500, 200, 500]);
    }, 3000);
    return () => clearInterval(timer);
  }, [notes]);

  if (!due) return null;
  return (
    <div className="alarm" role="alertdialog" aria-label="Reminder">
      <h2>⏰ {due.title}</h2>
      <button onClick={() => { stop(); setDue(null); }}>Stop</button>
    </div>
  );
}
