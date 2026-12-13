import { SITE_NAME } from "../config";
import { useLanguage } from "../i18n/LanguageContext";
import { DownloadButton } from "../pwa/DownloadButton";

export interface LandingPageProps {
  onStart: () => void;
  hasSavedAnswers: boolean;
  onContinue: () => void;
}

export function LandingPage({ onStart, hasSavedAnswers, onContinue }: LandingPageProps) {
  const { t } = useLanguage();
  const benefits = [
    { emoji: "💰", title: t.landing.benefit1Title, text: t.landing.benefit1Text },
    { emoji: "🧊", title: t.landing.benefit2Title, text: t.landing.benefit2Text },
    { emoji: "🧾", title: t.landing.benefit3Title, text: t.landing.benefit3Text },
  ];

  return (
    <main className="container" style={{ justifyContent: "center", textAlign: "center" }}>
      <div style={{ fontSize: "3rem", marginBottom: 8 }}>🍲</div>
      <h1>{t.landing.tagline}</h1>
      <p style={{ marginBottom: 24 }}>
        {SITE_NAME} — {t.landing.intro}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28, textAlign: "left" }}>
        {benefits.map((b) => (
          <div key={b.title} className="card" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span style={{ fontSize: "1.6rem" }}>{b.emoji}</span>
            <div>
              <strong>{b.title}</strong>
              <p style={{ margin: "2px 0 0" }}>{b.text}</p>
            </div>
          </div>
        ))}
      </div>

      <DownloadButton className="btn btn-secondary btn-block" />

      <button type="button" className="btn btn-primary btn-block" style={{ marginTop: 10 }} onClick={onStart}>
        {t.landing.start}
      </button>
      {hasSavedAnswers && (
        <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={onContinue}>
          {t.landing.continuePrevious}
        </button>
      )}
    </main>
  );
}
