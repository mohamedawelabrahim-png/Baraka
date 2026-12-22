/* Baraka SW v3 */
/* Baraka service worker — bilbilli Baraka cufamee jiraatus haa ga'u.
   GitHub irratti file kun "sw.js" jedhamee index.html bira (root)
   olkaa'ama. Push yeroo dhufu notification "Baraka — [maqaa] siif
   bilbilaa jira" mul'ata; tuqnaan Baraka banamee fuulli simannaa
   bilbilaa dhufa. */
self.addEventListener("install", function (event) {
  self.skipWaiting();
});
self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});
function barakaIcon() {
  var scope = self.registration.scope || "";
  return scope.endsWith("/assets/")
    ? scope + "baraka-icon-192.png"
    : scope + "icon-192.png";
}
function barakaOpenUrl() {
  var scope = self.registration.scope || "./";
  return scope.endsWith("/assets/")
    ? scope + "../?call=1"
    : scope + "?call=1";
}
self.addEventListener("push", function (event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  var title = data.title || "Baraka — Namni siif bilbilaa jira";
  var options = {
    body: data.body || "📞 Bilbila Baraka keessaa simi",
    icon: barakaIcon(),
    badge: barakaIcon(),
    tag: data.tag || "baraka-call",
    renotify: true,
    requireInteraction: true,
    vibrate: [500, 200, 500, 200, 500, 200, 500], silent: false,
    timestamp: Date.now(),
    actions: [{ action: "answer", title: "📞 Simi" }],
    data: { url: data.url || barakaOpenUrl() }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) ||
    barakaOpenUrl();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(function (clients) {
        for (var i = 0; i < clients.length; i++) {
          var client = clients[i];
          if ("focus" in client) {
            try {
              client.postMessage({ type: "baraka-call-open" });
            } catch (e) {}
            return client.focus();
          }
        }
        if (self.clients.openWindow) return self.clients.openWindow(url);
      })
  );
});
self.addEventListener("pushsubscriptionchange", function (event) {
  var options = event.oldSubscription && event.oldSubscription.options;
  if (!options) return;
  event.waitUntil(
    self.registration.pushManager.subscribe(options).catch(function () {})
  );
});
