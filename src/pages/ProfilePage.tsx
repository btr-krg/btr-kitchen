import { useLanguage } from "../i18n/LanguageContext";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { InstallButton } from "../pwa/InstallButton";
import { useInstallPrompt } from "../pwa/useInstallPrompt";
import { formatMoney } from "../lib/format";
import type { SurveyAnswers } from "../planner/types";
import { APP_VERSION, BUILD_TIME } from "../version";

export interface ProfilePageProps {
  answers: SurveyAnswers;
  hasCompletedSurvey: boolean;
  onEditAnswers: () => void;
  onStartSurvey: () => void;
  onViewSavings: () => void;
  onOpenNutrition: () => void;
  onOpenFavorites: () => void;
}

export function ProfilePage({
  answers,
  hasCompletedSurvey,
  onEditAnswers,
  onStartSurvey,
  onViewSavings,
  onOpenNutrition,
  onOpenFavorites,
}: ProfilePageProps) {
  const { t } = useLanguage();
  const { canInstall, installed } = useInstallPrompt();

  return (
    <main className="container">
      <h2>{t.profile.title}</h2>

      {hasCompletedSurvey ? (
        <div className="card" style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 6px" }}>
            <strong>{t.profile.family}:</strong>{" "}
            {t.profile.adultsAndChildren(answers.adults, answers.children.length)}
          </p>
          <p style={{ margin: "0 0 6px" }}>{t.profile.period(answers.days)}</p>
          <p style={{ margin: 0 }}>
            <strong>{t.profile.budget}:</strong> {formatMoney(answers.budgetKzt)}
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onEditAnswers}>
              ✏️ {t.profile.editAnswers}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onViewSavings}>
              💰 {t.result.tabSavings}
            </button>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 14 }}>
          <p>{t.profile.noAnswersYet}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onStartSurvey}>
            {t.profile.startSurvey}
          </button>
        </div>
      )}

      <div className="card" style={{ marginBottom: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <button type="button" className="btn btn-secondary" onClick={onOpenNutrition}>
          🔥 {t.nutrition.title}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onOpenFavorites}>
          ❤️ {t.recipeLibrary.favorites}
        </button>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0 }}>{t.profile.language}</h3>
        <LanguageSwitcher />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>{t.profile.install}</h3>
        {installed ? (
          <p className="muted" style={{ margin: 0 }}>✅ {t.pwa.installBtn}</p>
        ) : canInstall ? (
          <InstallButton className="btn btn-primary btn-block" />
        ) : (
          <p className="muted" style={{ margin: 0 }}>🍲 {t.pwa.iosHintText}</p>
        )}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3 style={{ marginTop: 0 }}>{t.profile.appInfo}</h3>
        <p className="muted" style={{ margin: "0 0 4px" }}>
          {t.profile.version(APP_VERSION)}
        </p>
        <p className="muted" style={{ margin: 0 }}>
          {t.profile.lastUpdated(BUILD_TIME.slice(0, 16).replace("T", " "))}
        </p>
      </div>
    </main>
  );
}
