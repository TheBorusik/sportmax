/* eslint-disable no-restricted-globals */
// Service Worker для Push-уведомлений

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data = { title: "Sportmax", body: "У вас новое уведомление" };
  try {
    data = event.data.json();
  } catch {
    data.body = event.data.text();
  }

  const options = {
    body: data.body,
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    tag: data.tag || "sportmax-notification",
    requireInteraction: false,
    data: {
      url: data.url || "/cabinet/dashboard",
      ...data,
    },
  };

  event.waitUntil(self.registration.showNotification(data.title || "Sportmax", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url || "/cabinet/dashboard";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
