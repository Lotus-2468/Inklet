export const supported = "Notification" in window && "serviceWorker" in navigator;
export const askPermission = () =>
  supported ? Notification.requestPermission() : Promise.resolve("unsupported");

export async function notify(note) {
  if (!supported || Notification.permission !== "granted") return;
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(`⏰ ${note.title}`, {
    body: "Reminder from Inklet",
    icon: "/inklet-logo-dark.png",
    tag: note.id,
    data: note.id,
    renotify: true,
    requireInteraction: true,
    vibrate: [500, 200, 500, 200, 500],
    actions: [{ action: "stop", title: "Stop" }, { action: "snooze", title: "Snooze 5 min" }],
  });
}

export async function dismiss(id) {
  if (!supported) return;
  const registration = await navigator.serviceWorker.getRegistration();
  (await registration?.getNotifications({ tag: id }))?.forEach((n) => n.close());
}
