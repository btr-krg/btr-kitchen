/**
 * TODO: push notifications — not implemented yet.
 *
 * Planned: a weekly reminder on Sundays ("Ваше меню на неделю готово") once the
 * user has a saved survey. Needs, in order:
 *   1. A push server (Web Push / FCM) — this app has no backend today, so this
 *      requires adding one (or a third-party push relay) before anything here
 *      can work.
 *   2. Request `Notification.requestPermission()` from a user gesture (e.g. a
 *      toggle in the Profile screen), store the subscription via
 *      `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })`.
 *   3. A `push` event handler in the service worker (vite-plugin-pwa lets you
 *      extend the generated SW via `injectManifest` strategy, or add a
 *      `self.addEventListener('push', ...)` snippet through `workbox.importScripts`).
 *   4. A scheduler on the server side to send the Sunday reminder per
 *      subscription.
 *
 * Intentionally not started — no backend exists to send/schedule pushes yet.
 */
export {};
