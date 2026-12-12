import { useLanguage } from "../../i18n/LanguageContext";
import type { StepProps } from "../types";

export function Step2Duration({ answers, update }: StepProps) {
  const { t } = useLanguage();
  const presets = [
    { days: 7, label: t.step2.presets.week },
    { days: 14, label: t.step2.presets.twoWeeks },
    { days: 21, label: t.step2.presets.threeWeeks },
    { days: 30, label: t.step2.presets.month },
  ];
  const isCustom = !presets.some((p) => p.days === answers.days);

  return (
    <div className="step-enter">
      <h2>{t.step2.title}</h2>
      <p>{t.step2.subtitle}</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        {presets.map((preset) => (
          <button
            key={preset.days}
            type="button"
            className={`pill ${answers.days === preset.days ? "selected" : ""}`}
            style={{ justifyContent: "center", padding: "16px 10px", fontSize: "1rem" }}
            onClick={() => update({ days: preset.days })}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="card">
        <label className="field-label" htmlFor="custom-days">
          {t.step2.customLabel}
        </label>
        <input
          id="custom-days"
          type="number"
          min={1}
          max={60}
          value={isCustom ? answers.days : ""}
          placeholder={t.step2.customPlaceholder}
          onChange={(e) => {
            const value = Math.max(1, Math.min(60, Number(e.target.value) || 1));
            update({ days: value });
          }}
        />
      </div>
    </div>
  );
}
