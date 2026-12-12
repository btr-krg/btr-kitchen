import type { MealType } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import type { StepProps } from "../types";

const MEAL_VALUES: { value: MealType; emoji: string }[] = [
  { value: "завтрак", emoji: "🍳" },
  { value: "обед", emoji: "🍲" },
  { value: "полдник", emoji: "🧃" },
  { value: "ужин", emoji: "🍛" },
  { value: "перекус", emoji: "🍎" },
];

export function Step3Meals({ answers, update }: StepProps) {
  const { t } = useLanguage();
  const toggle = (meal: MealType) => {
    const has = answers.mealTypes.includes(meal);
    const next = has ? answers.mealTypes.filter((m) => m !== meal) : [...answers.mealTypes, meal];
    update({ mealTypes: next });
  };

  return (
    <div className="step-enter">
      <h2>{t.step3.title}</h2>
      <p>{t.step3.subtitle}</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {MEAL_VALUES.map((meal) => {
          const checked = answers.mealTypes.includes(meal.value);
          return (
            <label
              key={meal.value}
              className="card"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                borderColor: checked ? "var(--accent)" : undefined,
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(meal.value)}
                style={{ width: 22, height: 22 }}
              />
              <span style={{ fontSize: "1.4rem" }}>{meal.emoji}</span>
              <span style={{ fontWeight: 600 }}>{t.mealType[meal.value]}</span>
            </label>
          );
        })}
      </div>

      {answers.mealTypes.length === 0 && (
        <p className="muted" style={{ color: "var(--bad)", marginTop: 10 }}>
          {t.step3.warning}
        </p>
      )}
    </div>
  );
}
