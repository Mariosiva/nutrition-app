export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) return;

  const isLocalDev =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (isLocalDev) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) registration.unregister();
    });

    if ("caches" in window) {
      caches.keys().then((keys) => {
        for (const key of keys) caches.delete(key);
      });
    }

    return;
  }

  window.addEventListener("load", () => {
    const swUrl = new URL("service-worker.js", window.location.href);

    navigator.serviceWorker.register(swUrl, { scope: "./" }).catch((error) => {
      console.warn("No se pudo registrar service worker:", error);
    });
  });
}
