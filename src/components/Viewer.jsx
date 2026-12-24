import { Link } from "react-router-dom";
import Checklist from "./Checklist";

export default function Viewer({ note, onTick, onClose }) {
  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="viewer" role="dialog" aria-label={note.title}>
        <h2>{note.title}</h2>
        {note.type === "checklist"
          ? <Checklist note={note} onTick={onTick} />
          : <pre>{note.body || "This note is empty."}</pre>}
        <div className="row">
          <Link className="button" to={`/note/${note.id}`}>Edit</Link>
          <button className="ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </>
  );
}
