import { useLanguage } from "../../i18n/LanguageContext";
import type { ChildAgeGroup } from "../../planner/types";
import type { StepProps } from "../types";

const AGE_GROUP_VALUES: ChildAgeGroup[] = ["1-3", "4-10", "11+"];

export function Step1Family({ answers, update }: StepProps) {
  const { t } = useLanguage();
  const setAdults = (delta: number) => {
    update({ adults: Math.max(1, Math.min(10, answers.adults + delta)) });
  };

  const addChild = () => {
    update({ children: [...answers.children, { ageGroup: "4-10" }] });
  };

  const removeChild = (index: number) => {
    update({ children: answers.children.filter((_, i) => i !== index) });
  };

  const setChildAge = (index: number, ageGroup: ChildAgeGroup) => {
    update({
      children: answers.children.map((c, i) => (i === index ? { ageGroup } : c)),
    });
  };

  return (
    <div className="step-enter">
      <h2>{t.step1.title}</h2>
      <p>{t.step1.subtitle}</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <span className="field-label">{t.step1.adults}</span>
        <div className="stepper">
          <button type="button" onClick={() => setAdults(-1)} disabled={answers.adults <= 1} aria-label="−">
            −
          </button>
          <span className="stepper-value">{answers.adults}</span>
          <button type="button" onClick={() => setAdults(1)} aria-label="+">
            +
          </button>
        </div>
      </div>

      <div className="card">
        <span className="field-label">{t.step1.children}</span>
        {answers.children.length === 0 && <p className="muted">{t.step1.noChildren}</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {answers.children.map((child, index) => (
            <div
              key={index}
              style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
            >
              <span className="muted" style={{ minWidth: 72 }}>
                {t.step1.childN(index + 1)}
              </span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {AGE_GROUP_VALUES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`pill ${child.ageGroup === value ? "selected" : ""}`}
                    onClick={() => setChildAge(index, value)}
                  >
                    {t.step1.ageGroups[value]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => removeChild(index)}
                aria-label={t.step1.removeChild}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={addChild}>
          {t.step1.addChild}
        </button>
      </div>
    </div>
  );
}
