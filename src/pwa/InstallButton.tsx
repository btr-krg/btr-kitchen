import { useLanguage } from "../i18n/LanguageContext";
import { useInstallPrompt } from "./useInstallPrompt";

export function InstallButton({ className = "btn btn-secondary btn-sm" }: { className?: string }) {
  const { t } = useLanguage();
  const { canInstall, promptInstall } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <button type="button" className={className} onClick={promptInstall}>
      📲 {t.pwa.installBtn}
    </button>
  );
}
