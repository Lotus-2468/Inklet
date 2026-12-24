import { useEffect, useState } from "react";

// First tap arms the button, second tap deletes
export default function DeleteButton({ onDelete }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button className={armed ? "danger" : "ghost"}
      onClick={() => { if (armed) onDelete(); setArmed(!armed); }}>
      {armed ? "Tap again to delete" : "Delete"}
    </button>
  );
}
