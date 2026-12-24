import DeleteButton from "../components/DeleteButton";
import { useState } from "react";
import { Link } from "react-router-dom";
import { newId } from "../useData";

export default function Categories({ notes, categories, save, remove, run }) {
  const [name, setName] = useState("");
  const add = () => name.trim() && run(async () => {
    await save("categories", { id: newId(), name: name.trim() });
    setName("");
  });

  return (
    <>
      <h1>Categories</h1>
      <div className="row">
        <input placeholder="New category" value={name} onChange={(e) => setName(e.target.value)} />
        <button onClick={add}>Add</button>
      </div>
      {!categories.length && <p>No categories yet.</p>}
      {categories.map((c) => (
        <article key={c.id}>
          <h3><Link to={`/?category=${c.id}`}>{c.name}</Link></h3>
          <p>{notes.filter((n) => n.categoryId === c.id).length} saved</p>
          <div className="row">
            <DeleteButton onDelete={() => run(() => remove("categories", c.id))} />
          </div>
        </article>
      ))}
    </>
  );
}
