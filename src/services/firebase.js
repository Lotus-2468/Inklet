import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, deleteDoc } from "firebase/firestore";

// Without .env.local the app still runs, in guest mode
export const configured = Boolean(import.meta.env.VITE_API_KEY);
const app = configured ? initializeApp({
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  appId: import.meta.env.VITE_APP_ID,
}) : null;
export const auth = app && getAuth(app);
export const db = app && getFirestore(app);
// Only one popup at a time; a second tap reuses the first
let pending;
export const login = () => {
  pending = pending || signInWithPopup(auth, new GoogleAuthProvider())
    .catch((e) => {
      const harmless = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];
      if (!harmless.includes(e.code)) throw e;
    })
    .finally(() => { pending = null; });
  return pending;
};

export const col = (name) => collection(db, "users", auth.currentUser.uid, name);
export const newId = (name) => doc(col(name)).id;
export const save = (name, { id, ...data }) => setDoc(doc(col(name), id), data);
export const remove = (name, id) => deleteDoc(doc(col(name), id));

// Google access tokens are kept in memory only
const tokens = {};
export async function getToken(scope) {
  const cached = tokens[auth.currentUser.uid + scope];
  if (cached && cached.expires > Date.now()) return cached.value;
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/" + scope);
  const result = await reauthenticateWithPopup(auth.currentUser, provider);
  const value = GoogleAuthProvider.credentialFromResult(result).accessToken;
  tokens[auth.currentUser.uid + scope] = { value, expires: Date.now() + 50 * 60000 };
  return value;
}

export async function google(token, url, options = {}) {
  const res = await fetch("https://www.googleapis.com/" + url, {
    ...options, headers: { Authorization: `Bearer ${token}`, ...options.headers },
  });
  if (!res.ok) throw Object.assign(new Error(`Google request failed (${res.status})`), { status: res.status });
  return res.status === 204 ? null : res.json();
}
