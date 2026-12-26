import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getToken } from "../services/firebase";
import { askPermission } from "../services/notify";
import { newId } from "../useData";
import { setReminder, deleteReminder } from "../services/calendar";

export default function NoteEditor({ user, notes, categories, save, run }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const go = useNavigate();
  const old = notes.find((n) => n.id === id);
  const [note, setNote] = useState(() => old || {
    id: newId("notes"), type: params.get("type") === "checklist" ? "checklist" : "note",
    title: "", body: "", items: [], categoryId: "", remindAt: "", eventId: "",
  });
  const set = (changes) => setNote((n) => ({ ...n, ...changes }));
  const setItem = (key, changes) =>
    set({ items: note.items.map((i) => (i.id === key ? { ...i, ...changes } : i)) });

  const [saving, setSaving] = useState(false);
  const submit = () => run(async () => {
    setSaving(true);
    try {
      await store();
    } finally {
      setSaving(false);
    }
  });
  const store = async () => {
    const next = { ...note, title: note.title.trim() || "Untitled", updatedAt: Date.now() };
    const changed = user && (next.remindAt !== (old?.remindAt || "") ||
      (next.remindAt && next.title !== old?.title));
    let reminderError;
    try {
      const token = changed && await getToken("calendar.events");
      if (changed && next.remindAt)
        next.eventId = await setReminder(token, next.eventId, next.title, next.remindAt);
      else if (changed && next.eventId) {
        await deleteReminder(token, next.eventId);
        next.eventId = "";
      }
    } catch (e) {
      reminderError = e;
      next.remindAt = old?.remindAt || "";
    }
    await save("notes", next);
    go("/");
    if (reminderError) throw new Error(`Note saved, but the reminder failed: ${reminderError.message}`);
  };

  return (
    <div className="stack form">
      <h2>{old ? "Edit" : "New"} {note.type === "note" ? "note" : "checklist"}</h2>
      <input placeholder="Title" value={note.title} onChange={(e) => set({ title: e.target.value })} />
      <select aria-label="Category" value={note.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
        <option value="">No category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      {note.type === "note" ? (
        <textarea rows="12" placeholder="Write here" value={note.body || ""}
          onChange={(e) => set({ body: e.target.value })} />
      ) : (
        <>
          {note.items.map((i) => (
            <div className="row" key={i.id}>
              <input type="checkbox" aria-label="Done" checked={i.done} onChange={(e) => setItem(i.id, { done: e.target.checked })} />
              <input aria-label="Item" value={i.text} onChange={(e) => setItem(i.id, { text: e.target.value })} />
              <button onClick={() => set({ items: note.items.filter((x) => x.id !== i.id) })}>Remove</button>
            </div>
          ))}
          <button onClick={() => set({ items: [...note.items, { id: crypto.randomUUID(), text: "", done: false }] })}>Add item</button>
        </>
      )}
      <label>Remind me <input type="datetime-local" value={note.remindAt || ""} onChange={(e) => { set({ remindAt: e.target.value }); askPermission(); }} /></label>
      {!user && <p>Without sign-in, the alarm only rings while Inklet is open.</p>}
      <button onClick={submit} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
    </div>
  );
}
