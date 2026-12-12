import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useLanguage } from "../i18n/LanguageContext";

// How often to poll for a new version while the app stays open (ms).
const PERIODIC_CHECK_INTERVAL_MS = 30 * 60 * 1000;

export function UpdateBanner() {
  const { t } = useLanguage();
  const [registrationError, setRegistrationError] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.error("Service worker registration failed", error);
      setRegistrationError(true);
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      // Scenario A: the app stays open for a long time — poll periodically
      // instead of only checking once at the initial page load.
      const interval = setInterval(() => {
        registration.update().catch(() => {
          // A failed background check isn't user-facing; the next poll or
          // the next real page load will pick the update up.
        });
      }, PERIODIC_CHECK_INTERVAL_MS);

      // Also re-check whenever the user comes back to the installed app
      // (e.g. switches back from another app on their phone).
      const onVisible = () => {
        if (document.visibilityState === "visible") {
          registration.update().catch(() => {});
        }
      };
      document.addEventListener("visibilitychange", onVisible);

      // vite-plugin-pwa doesn't give us a teardown hook here, but the app
      // shell never unmounts this component for the lifetime of the tab, so
      // leaking one interval/listener per session is a non-issue in practice.
      window.addEventListener("beforeunload", () => {
        clearInterval(interval);
        document.removeEventListener("visibilitychange", onVisible);
      });
    },
  });

  // Scenario B (reopening the app): useRegisterSW already checks for an
  // update on every fresh registration, so a plain reload/relaunch is covered
  // without any extra code here.

  // vite-plugin-pwa only auto-reloads when workbox-window's internal
  // `isUpdate` flag is true, which it snapshots once at registration time
  // from `navigator.serviceWorker.controller`. On a tab that has been open
  // since before the very first SW ever activated (controller was null at
  // registration), that flag stays false forever, so its own reload-on-
  // controllerchange listener never fires even though the new SW really did
  // take over. Handling the reload here with the raw browser event sidesteps
  // that stale-flag edge case.
  const handleUpdateClick = () => {
    let reloaded = false;
    const reloadOnce = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", reloadOnce, { once: true });
    // Safety net in case the new service worker never ends up taking control.
    setTimeout(reloadOnce, 8000);
    updateServiceWorker(true);
  };

  if (registrationError) {
    return (
      <div
        className="no-print"
        role="alert"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "8px 14px",
          background: "var(--bad)",
          color: "#2b0b0b",
          fontSize: "0.85rem",
          fontWeight: 600,
        }}
      >
        ⚠️ {t.pwa.updateError}
      </div>
    );
  }

  if (!needRefresh) return null;

  return (
    <div
      className="no-print"
      role="status"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        padding: "10px 14px",
        background: "var(--ink)",
        color: "#fff",
      }}
    >
      <span>{t.pwa.updateAvailable}</span>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: "var(--accent)", color: "#fff" }}
          onClick={handleUpdateClick}
        >
          {t.pwa.updateBtn}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ color: "#fff" }}
          onClick={() => setNeedRefresh(false)}
        >
          {t.pwa.updateDismiss}
        </button>
      </div>
    </div>
  );
}
