import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth, configured } from "./services/firebase";
import useData from "./useData";
import { accents } from "./theme";
import SignInButton from "./components/SignInButton";
import Alarm from "./components/Alarm";
import Navbar from "./components/Navbar";
import ThemeButton from "./components/ThemeButton";
import Home from "./pages/Home";
import NoteEditor from "./pages/NoteEditor";
import Profile from "./pages/Profile";
import Categories from "./pages/Categories";
import Reminders from "./pages/Reminders";

function Editor(props) {
  const { id } = useParams();
  const { search } = useLocation();
  const [skipped, setSkipped] = useState(() => localStorage.getItem("skipLogin") === "yes");
  if (id !== "new" && props.syncing) return <p>Loading…</p>;
  if (id !== "new" && !props.notes.some((n) => n.id === id)) return <Navigate to="/" />;
  if (!props.user && configured && !skipped) return (
    <article>
      <h3>Back up your notes?</h3>
      <p>Signing in is only for backup, sync and reminders. It’s optional, and you can do it later in Profile.</p>
      <div className="row">
        <SignInButton run={props.run} />
        <button onClick={() => { localStorage.setItem("skipLogin", "yes"); setSkipped(true); }}>Skip</button>
      </div>
    </article>
  );
  return <NoteEditor key={id + search} {...props} />;
}

export default function App() {
  const [user, setUser] = useState(configured ? undefined : null);
  const [error, setError] = useState("");
  const [look, setLook] = useState(() => ({
    theme: localStorage.getItem("theme") || "dark",
    accent: localStorage.getItem("accent") || "blue",
  }));

  useEffect(() => (configured ? onAuthStateChanged(auth, setUser) : undefined), []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = look.theme;
    const accent = accents[look.accent] || accents.blue;
    const [from, to] = accent[look.theme];
    root.style.setProperty("--accent", look.theme === "dark" ? from : accent.link);
    root.style.setProperty("--grad", `linear-gradient(135deg, ${from}, ${to})`);
    localStorage.setItem("theme", look.theme);
    localStorage.setItem("accent", look.accent);
  }, [look]);

  const [name, setName] = useState("");
  useEffect(() => {
    setName(user ? user.displayName || "" : localStorage.getItem("guestName") || "");
  }, [user]);

  const onError = useCallback((m) => setError(m), []);
  const data = useData(user, onError);
  const run = async (task) => {
    setError("");
    try { await task(); } catch (e) { setError(e.message); }
  };
  const props = { ...data, user, run, look, setLook, name, setName };

  return (
    <BrowserRouter>
      <Navbar />
      <Alarm notes={data.notes} save={data.save} />
      <main>
        {error && <p role="alert" className="toast" onClick={() => setError("")}>{error} (tap to close)</p>}
        {user === undefined ? <p>Loading…</p> : (
          <Routes>
            <Route path="/" element={<Home {...props} />} />
            <Route path="/note/:id" element={<Editor {...props} />} />
            <Route path="/all" element={<Home key="all" all {...props} />} />
            <Route path="/reminders" element={<Reminders {...props} />} />
            <Route path="/categories" element={<Categories {...props} />} />
            <Route path="/profile" element={<Profile {...props} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
      </main>
      <ThemeButton theme={look.theme} onClick={() => setLook({ ...look, theme: look.theme === "dark" ? "light" : "dark" })} />
    </BrowserRouter>
  );
}
