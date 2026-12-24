import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  const pick = (path) => { setOpen(false); go(path); };
  return (
    <>
      <header>
        <Link className="brand" to="/">
          <img src="/inklet-logo-dark.svg" alt="" width="32" height="32" />
          <span>Inklet</span>
        </Link>
      </header>
      {open && (
        <>
          <div className="backdrop" onClick={() => setOpen(false)} />
          <div className="chooser">
            {[["/note/new", "📝", "Note", "Write your thoughts"],
              ["/note/new?type=checklist", "✅", "Checklist", "Tick things off"]].map(([path, icon, title, hint]) => (
              <button key={title} onClick={() => pick(path)}>
                <span>{icon}</span>
                <strong>{title}</strong>
                <small>{hint}</small>
              </button>
            ))}
          </div>
        </>
      )}
      <nav onClick={(e) => e.target.closest("a") && setOpen(false)}>
        <NavLink to="/" end><Icon d="M3 11l9-8 9 8M5 10v10h14V10" />Home</NavLink>
        <NavLink to="/categories"><Icon d="M3 6h7l2 3h9v10H3z" />Categories</NavLink>
        <button className="addbtn" aria-expanded={open} onClick={() => setOpen(!open)}><span className="add"><Icon d="M12 5v14M5 12h14" /></span>Add note</button>
        <NavLink to="/reminders"><Icon d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />Reminders</NavLink>
        <NavLink to="/profile"><Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />Profile</NavLink>
      </nav>
    </>
  );
}
