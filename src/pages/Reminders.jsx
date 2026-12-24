import DeleteButton from "../components/DeleteButton";
import { useState } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../services/firebase";
import { setReminder, deleteReminder } from "../services/calendar";

function Item({ note, user, save, run }) {
  const [when, setWhen] = useState(note.remindAt);

  const update = () => run(async () => {
    if (!when || new Date(when) <= new Date()) throw new Error("Choose a time in the future");
    let eventId = note.eventId || "";
    if (user) eventId = await setReminder(await getToken("calendar.events"), eventId, note.title, when);
    await save("notes", { ...note, remindAt: when, eventId });
    alert("Reminder updated");
  });
  const clear = () => run(async () => {
    if (user && note.eventId) await deleteReminder(await getToken("calendar.events"), note.eventId);
    await save("notes", { ...note, remindAt: "", eventId: "" });
  });

  return (
    <article>
      <h3><Link to={`/note/${note.id}`}>{note.title}</Link></h3>
      <p>{new Date(note.remindAt) < new Date() ? "Past: " : "Due: "}{new Date(note.remindAt).toLocaleString()}</p>
      <div className="row">
        <input type="datetime-local" aria-label="Reminder time" value={when} onChange={(e) => setWhen(e.target.value)} />
        <button onClick={update}>Update</button>
        <DeleteButton onDelete={clear} />
      </div>
    </article>
  );
}

export default function Reminders({ user, notes, syncing, save, run }) {
  const list = notes.filter((n) => n.remindAt).sort((a, b) => a.remindAt.localeCompare(b.remindAt));
  return (
    <>
      <h1>Reminders</h1>
      {!user && <p>Without sign-in, alarms only ring while Inklet is open.</p>}
      {syncing && <p>Loading…</p>}
      {!syncing && !list.length && <article><p>Nothing scheduled. Add a time under “Remind me” when writing a note.</p></article>}
      {list.map((n) => <Item key={n.id + n.remindAt} note={n} user={user} save={save} run={run} />)}
    </>
  );
}
