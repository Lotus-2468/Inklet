import { useEffect, useState } from "react";
import { signOut, updateProfile } from "firebase/auth";
import { auth, configured, login, getToken } from "../services/firebase";
import { backup, restore } from "../services/drive";
import SoundSettings from "../components/SoundSettings";
import { accents } from "../theme";

export default function Profile({ user, notes, categories, save, run, look, setLook, name, setName }) {
  const [draft, setDraft] = useState(name);
  useEffect(() => setDraft(name), [name]);
  const saveName = () => run(async () => {
    const value = draft.trim();
    if (user) await updateProfile(user, { displayName: value });
    else localStorage.setItem("guestName", value);
    setName(value);
    alert("Name saved");
  });
  const load = async (data) => {
    if (!Array.isArray(data.notes) || !Array.isArray(data.categories))
      throw new Error("This is not an Inklet backup");
    for (const c of data.categories) await save("categories", c);
    for (const n of data.notes) await save("notes", n);
    alert("Restored");
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ notes, categories })], { type: "application/json" }));
    a.download = "inklet-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (file && confirm("Restore? Matching notes will be replaced."))
      run(async () => load(JSON.parse(await file.text())));
  };

  return (
    <>
      <h1>Profile</h1>
      <article className="who form">
        {user?.photoURL
          ? <img className="avatar" src={user.photoURL} alt="Your Google account" referrerPolicy="no-referrer" />
          : <div className="avatar" aria-hidden="true">{(name || "I")[0].toUpperCase()}</div>}
        <div className="row">
          <input aria-label="Your name" placeholder="Your name" maxLength="40" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button onClick={saveName}>Save name</button>
        </div>
      </article>
      <article>
        <h3>Account (optional)</h3>
        {user ? (
          <>
            <p>Signed in as {user.email}</p>
            <div className="row"><button onClick={() => signOut(auth)}>Sign out</button></div>
          </>
        ) : (
          <>
            <p>Sign in only if you want online backup, sync and reminders. Everything else works without it.</p>
            <div className="row"><button disabled={!configured} onClick={() => run(login)}>Sign in with Google</button></div>
            {!configured && <p>Sign-in is off until .env.local is filled in.</p>}
          </>
        )}
      </article>
      <article>
        <h3>Appearance</h3>
        <div className="row">
          {[["dark", "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"],
            ["light", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"]].map(([t, path]) => (
            <button key={t} className="icon outline" aria-label={`${t} theme`} title={`${t} theme`}
              aria-pressed={look.theme === t} onClick={() => setLook({ ...look, theme: t })}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>
            </button>
          ))}
        </div>
        <div className="row">
          {Object.keys(accents).map((name) => (
            <button key={name} className="icon" aria-label={`${name} colour`} title={name}
              aria-pressed={look.accent === name} onClick={() => setLook({ ...look, accent: name })}
              style={{ background: `linear-gradient(135deg, ${accents[name][look.theme].join(", ")})` }}>
              {look.accent === name ? "✓" : ""}
            </button>
          ))}
        </div>
      </article>
      <SoundSettings />
      <article>
        <h3>Backup and restore</h3>
        <div className="row">
          <button onClick={download}>Download backup</button>
          <label className="button">Restore from file<input type="file" accept=".json" hidden onChange={upload} /></label>
        </div>
        {user && (
          <div className="row">
            <button onClick={() => run(async () => {
              await backup(await getToken("drive.file"), { notes, categories });
              alert("Backed up to Google Drive");
            })}>Back up to Drive</button>
            <button onClick={() => confirm("Restore from Drive? Matching notes will be replaced.") &&
              run(async () => load(await restore(await getToken("drive.file"))))}>Restore from Drive</button>
          </div>
        )}
      </article>
    </>
  );
}
