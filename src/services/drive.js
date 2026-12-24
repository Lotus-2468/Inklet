import { google } from "./firebase";
const NAME = "inklet-backup.json";

async function findId(token) {
  const q = encodeURIComponent(`name='${NAME}' and trashed=false`);
  return (await google(token, `drive/v3/files?q=${q}`)).files[0]?.id;
}

export async function backup(token, data) {
  let id = await findId(token);
  if (!id) {
    id = (await google(token, "drive/v3/files", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: NAME, mimeType: "application/json" }),
    })).id;
  }
  await google(token, `upload/drive/v3/files/${id}?uploadType=media`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
}

export async function restore(token) {
  const id = await findId(token);
  if (!id) throw new Error("No backup found");
  return google(token, `drive/v3/files/${id}?alt=media`);
}
