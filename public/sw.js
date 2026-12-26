// Passes notification button taps back to the open app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const [app] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (!app) return self.clients.openWindow("/");
    app.postMessage({ action: event.action, id: event.notification.data });
    if (!event.action) await app.focus();
  })());
});
