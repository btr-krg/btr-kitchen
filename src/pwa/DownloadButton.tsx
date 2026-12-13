import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { isIosSafari, isStandalone, useInstallPrompt } from "./useInstallPrompt";

export function DownloadButton({ className = "btn btn-primary btn-block" }: { className?: string }) {
  const { t } = useLanguage();
  const { canInstall, installed, promptInstall } = useInstallPrompt();
  const [showHint, setShowHint] = useState(false);

  if (installed || isStandalone()) return null;

  if (canInstall) {
    return (
      <button type="button" className={className} onClick={promptInstall}>
        📲 {t.pwa.downloadCta}
      </button>
    );
  }

  const ios = isIosSafari();

  return (
    <div>
      <button type="button" className={className} onClick={() => setShowHint((v) => !v)}>
        📲 {t.pwa.downloadCta}
      </button>
      {showHint && (
        <div className="card" style={{ marginTop: 10, textAlign: "left" }}>
          <strong>{ios ? t.pwa.iosHintTitle : t.pwa.genericHintTitle}</strong>
          <p style={{ margin: "4px 0 0" }}>{ios ? t.pwa.iosHintText : t.pwa.genericHintText}</p>
        </div>
      )}
    </div>
  );
}
