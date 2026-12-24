import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { col, save as cloudSave, remove as cloudRemove } from "./services/firebase";

export const newId = () => crypto.randomUUID();
const KEY = "inklet-guest";
const empty = { notes: [], categories: [] };
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || empty; } catch { return empty; }
};

// Guests save to this device. Signed-in users save to Firestore.
export default function useData(user, onError) {
  const [local, setLocal] = useState(read);
  const [cloud, setCloud] = useState({});

  useEffect(() => {
    setCloud({});
    if (!user) return;
    const stops = ["notes", "categories"].map((name) => onSnapshot(col(name),
      (s) => setCloud((c) => ({ ...c, [name]: s.docs.map((d) => ({ ...d.data(), id: d.id })) })),
      (e) => {
        setCloud((c) => ({ ...c, [name]: [] }));
        onError(`Could not load your ${name}: ${e.message}. Check that the Firestore database exists and its rules are deployed.`);
      }));
    return () => stops.forEach((stop) => stop());
  }, [user, onError]);

  const write = (change) => {
    const next = change(read());
    localStorage.setItem(KEY, JSON.stringify(next));
    setLocal(next);
  };
  // Firestore waits silently if it cannot reach the database, so give up after 8 seconds
  const confirmed = (name, item) => Promise.race([
    cloudSave(name, item),
    new Promise((_, reject) => setTimeout(() => reject(new Error(
      "Not saved to the cloud yet. Check your connection and that your Firestore database exists.")), 8000)),
  ]);
  const save = user ? confirmed : async (name, item) =>
    write((d) => ({ ...d, [name]: [...d[name].filter((x) => x.id !== item.id), item] }));
  const remove = user ? cloudRemove : async (name, id) =>
    write((d) => ({ ...d, [name]: d[name].filter((x) => x.id !== id) }));

  const move = async () => {
    for (const name of ["categories", "notes"])
      for (const item of local[name]) await cloudSave(name, item);
    write(() => empty);
  };

  const data = user ? cloud : local;
  return {
    notes: data.notes || [], categories: data.categories || [],
    syncing: !data.notes || !data.categories, save, remove, move,
    guestCount: user ? local.notes.length : 0,
  };
}
