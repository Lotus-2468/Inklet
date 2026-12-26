import Checklist from "../components/Checklist";
import Viewer from "../components/Viewer";
import ShareMenu from "../components/ShareMenu";
import { useState } from "react";
import DeleteButton from "../components/DeleteButton";
import { Link, useSearchParams } from "react-router-dom";
import { getToken } from "../services/firebase";
import { newId } from "../useData";
import { deleteReminder } from "../services/calendar";

const asText = (n) => n.type === "checklist"
  ? n.items.map((i) => `${i.done ? "[x]" : "[ ]"} ${i.text}`).join("\n") : n.body;

// Phones and narrow screens open a card with one tap
const isMobile = () => window.matchMedia("(pointer: coarse), (max-width: 600px)").matches;

export default function Home({ user, notes, categories, save, remove, move, guestCount, syncing, run, name, all }) {
  const [type, setType] = useState("");
  const [shared, setShared] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [params] = useSearchParams();
  const category = categories.find((c) => c.id === params.get("category"));
  const filter = category?.id || "";
  const shown = notes.filter((n) => !filter || n.categoryId === filter)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const importFile = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    run(async () => {
      if (!/\.(txt|md)$/i.test(file.name) || file.size > 500000)
        throw new Error("Choose a .txt or .md file under 500 KB");
      await save("notes", { id: newId("notes"), type: "note", title: file.name,
        body: await file.text(), items: [], categoryId: filter, updatedAt: Date.now() });
    });
  };

  const tick = (n, itemId) => run(() => save("notes", {
    ...n, items: n.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
  }));
  const open = (e, id) => !e.target.closest("button, a, label, input") && setViewId(id);
  const viewing = notes.find((n) => n.id === viewId);

  const del = (n) => run(async () => {
    if (user && n.eventId) await deleteReminder(await getToken("calendar.events"), n.eventId);
    await remove("notes", n.id);
  });

  const first = name.split(" ")[0];

  return (
    <>
      {all ? (
        <>
          <h1>All notes</h1>
          <div className="row">
            {[["", "All"], ["note", "Notes"], ["checklist", "Checklists"]].map(([value, label]) => (
              <button key={label} className={type === value ? "" : "ghost"} aria-pressed={type === value}
                onClick={() => setType(value)}>{label}</button>
            ))}
          </div>
        </>
      ) : category ? (
        <>
          <h1>{category.name}</h1>
          <p><Link to="/">Show all notes</Link></p>
        </>
      ) : (
        <section className="hero">
          <h1>Welcome{first ? `, ${first}` : " to Inklet"} ✨</h1>
          <p>Big ideas start as small notes. Catch yours before it drifts away.</p>
        </section>
      )}
      {!all && (
        <>
      <div className="tiles">
        <Link className="tile" to="/note/new"><span>📝</span>Note</Link>
        <Link className="tile" to="/note/new?type=checklist"><span>✅</span>Checklist</Link>
        <label className="tile"><span>📥</span>Import<input type="file" accept=".txt,.md" hidden onChange={importFile} /></label>
      </div>
      {guestCount > 0 && <button onClick={() => run(move)}>Move {guestCount} notes on this device into your account</button>}
        </>
      )}
      {!all && !category && (
        <div className="heading">
          <h2>Recent</h2>
          <Link className="small" to="/all">View all ({shown.length}) →</Link>
        </div>
      )}
      {syncing && <p>Syncing your account… If this stays, check that your Firestore database has been created.</p>}
      {!syncing && !shown.length && <article className="empty"><p>🖋️ Your page is blank. Tap a tile above to begin.</p></article>}
      <div className="grid">
        {shown.filter((n) => !type || n.type === type)
          .slice(0, all || category ? undefined : 4)
          .map((n) => (
          <article key={n.id} className="card" onClick={(e) => isMobile() && open(e, n.id)} onDoubleClick={(e) => open(e, n.id)}>
            <h3>{n.type === "checklist" ? "✅" : "📝"} {n.title}</h3>
            {n.type === "checklist"
              ? <Checklist note={n} limit={4} onTick={tick} />
              : <pre>{(n.body || "").slice(0, 120)}</pre>}
            <div className="row">
              <Link className="button" to={`/note/${n.id}`}>Edit</Link>
              <button onClick={() => setShared({ title: n.title, text: `${n.title}\n\n${asText(n)}` })}>Share</button>
              <DeleteButton onDelete={() => del(n)} />
            </div>
          </article>
        ))}
      </div>
      <p className="legal"><a href="/privacy.html">Privacy Policy</a> · <a href="/terms.html">Terms</a></p>
      {viewing && <Viewer note={viewing} onTick={tick} onClose={() => setViewId(null)} />}
      {shared && <ShareMenu data={shared} onClose={() => setShared(null)} />}
    </>
  );
}
