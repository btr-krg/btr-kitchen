import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

export function OfflineBanner() {
  const { t } = useLanguage();
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      className="no-print"
      role="status"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "8px 14px",
        background: "var(--accent-soft)",
        color: "var(--accent-dark)",
        fontSize: "0.88rem",
        fontWeight: 600,
      }}
    >
      📡 {t.pwa.offline}
    </div>
  );
}
