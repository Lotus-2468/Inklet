// Ticks save straight away, without opening the editor
export default function Checklist({ note, limit, onTick }) {
  return (
    <ul className="checks">
      {note.items.slice(0, limit).map((item) => (
        <li key={item.id}>
          <label className={item.done ? "done" : ""}>
            <input type="checkbox" checked={item.done} onChange={() => onTick(note, item.id)} />
            <span>{item.text}</span>
          </label>
        </li>
      ))}
      {note.items.length > limit && <li>+{note.items.length - limit} more (open the note to view)</li>}
    </ul>
  );
}
