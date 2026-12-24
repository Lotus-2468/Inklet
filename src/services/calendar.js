import { google } from "./firebase";
const BASE = "calendar/v3/calendars/primary/events";
const gone = (e) => e.status === 404 || e.status === 410;

export async function deleteReminder(token, id) {
  try { await google(token, `${BASE}/${id}`, { method: "DELETE" }); }
  catch (e) { if (!gone(e)) throw e; }
}

export async function setReminder(token, id, title, when) {
  const start = new Date(when);
  const options = {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      summary: title,
      start: { dateTime: start.toISOString() },
      end: { dateTime: new Date(+start + 15 * 60000).toISOString() },
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 0 }] },
    }),
  };
  if (id) {
    try { return (await google(token, `${BASE}/${id}`, { ...options, method: "PATCH" })).id; }
    catch (e) { if (!gone(e)) throw e; }
  }
  return (await google(token, BASE, { ...options, method: "POST" })).id;
}
