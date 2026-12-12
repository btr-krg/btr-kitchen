import { useLocalStorage } from "../hooks/useLocalStorage";
import { useLanguage } from "../i18n/LanguageContext";
import { isStandalone } from "./useInstallPrompt";

function isIosSafari(): boolean {
  try {
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
    return isIos && isSafari;
  } catch {
    return false;
  }
}

export function IosInstallHint() {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useLocalStorage<boolean>("btr-kitchen-ios-hint-dismissed", false);

  if (dismissed || isStandalone() || !isIosSafari()) return null;

  return (
    <div className="no-print card" style={{ margin: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
      <span style={{ fontSize: "1.6rem" }}>📲</span>
      <div style={{ flex: 1 }}>
        <strong>{t.pwa.iosHintTitle}</strong>
        <p style={{ margin: "4px 0 10px" }}>{t.pwa.iosHintText}</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDismissed(true)}>
          {t.pwa.iosHintDismiss}
        </button>
      </div>
    </div>
  );
}
