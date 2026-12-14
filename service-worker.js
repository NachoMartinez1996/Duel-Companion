/*
 * Duel Companion - Service Worker
 * Incrementá CACHE_NAME en la siguiente publicación para renovar la caché offline.
 */
const CACHE_NAME = "duel-companion-v1.0.14";
const APP_BASE = new URL("./", self.registration.scope);
const APP_SHELL = [new URL("pwa-latest.js?v=1", APP_BASE).href,
  APP_BASE.href,
  new URL("index.html", APP_BASE).href,
  new URL("pwa-contact.js?v=1", APP_BASE).href,
  new URL("pwa-update.js?v=4", APP_BASE).href,
  new URL("pwa-dialogs.js?v=1", APP_BASE).href,
  new URL("manifest.webmanifest", APP_BASE).href,
  new URL("icons/icon-192.png", APP_BASE).href,
  new URL("icons/icon-512.png", APP_BASE).href
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map(url => new Request(url, {cache:'reload'}))))
      
  );
});

self.addEventListener("message", (event) => { if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("duel-companion-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {if(new URL(event.request.url).pathname===new URL("pwa-release.json",self.registration.scope).pathname)return;
  const request = event.request;
  if (request.method !== "GET") return;

  const requestURL = new URL(request.url);
  if (requestURL.origin !== APP_BASE.origin || !requestURL.href.startsWith(APP_BASE.href)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const responseCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;
          return caches.match(new URL("index.html", APP_BASE).href);
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const responseCopy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
        }
        return response;
      });
    })
  );
});

// Actualizar estos datos en cada publicación.
self.addEventListener('message',event=>{if(event.data?.type==='PWA_GET_RELEASE_NOTES'&&event.ports[0])event.ports[0].postMessage({"type":"PWA_RELEASE_NOTES","version":"1.0.14","notes":"La búsqueda comprueba la última publicación, permite saltar versiones intermedias y muestra las novedades acumuladas disponibles antes de instalar. Se conservan los datos.","history":[["1.0.13","Agregamos Contacto y sugerencias para enviar ideas, consultas o informes de errores con el nombre y la versión de la aplicación."],["1.0.14","La búsqueda comprueba la última publicación, permite saltar versiones intermedias y muestra las novedades acumuladas disponibles antes de instalar. Se conservan los datos."]]});});
