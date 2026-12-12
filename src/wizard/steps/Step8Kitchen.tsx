import type { Appliance } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { ALL_APPLIANCES, APPLIANCE_EMOJI } from "../applianceLabels";
import { KitchenScene } from "../KitchenScene";
import type { StepProps } from "../types";

export function Step8Kitchen({ answers, update }: StepProps) {
  const { t } = useLanguage();
  const toggle = (appliance: Appliance) => {
    const has = answers.appliances.includes(appliance);
    update({
      appliances: has ? answers.appliances.filter((a) => a !== appliance) : [...answers.appliances, appliance],
    });
  };

  return (
    <div className="step-enter">
      <h2>{t.step8.title}</h2>
      <p>{t.step8.subtitle}</p>

      <div className="card" style={{ padding: 10, marginBottom: 16 }}>
        <KitchenScene selected={answers.appliances} onToggle={toggle} />
      </div>

      <div className="card">
        <span className="field-label">{t.step8.orChecklist}</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {ALL_APPLIANCES.map((appliance) => {
            const checked = answers.appliances.includes(appliance);
            return (
              <label
                key={appliance}
                style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.92rem" }}
              >
                <input type="checkbox" checked={checked} onChange={() => toggle(appliance)} style={{ width: 20, height: 20 }} />
                <span>{APPLIANCE_EMOJI[appliance]}</span>
                <span>{t.appliance[appliance]}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
