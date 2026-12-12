import { useMemo } from "react";
import dishesData from "../../data/dishes.json";
import productsData from "../../data/products.json";
import type { Dish, Product } from "../../data/types";
import { useLanguage } from "../../i18n/LanguageContext";
import { formatMoney } from "../../lib/format";
import { estimateBudget } from "../../planner";
import type { StepProps } from "../types";

const dishes = dishesData as Dish[];
const products = productsData as Product[];

export function Step9Budget({ answers, update }: StepProps) {
  const { t } = useLanguage();
  const recommendedMin = useMemo(() => {
    try {
      return estimateBudget(dishes, products, answers).minCostForRequestedDays;
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    answers.adults,
    JSON.stringify(answers.children),
    answers.days,
    JSON.stringify(answers.mealTypes),
    JSON.stringify(answers.allergies),
    JSON.stringify(answers.dislikedProductIds),
    JSON.stringify(answers.dishRatings),
    JSON.stringify(answers.pantry),
    JSON.stringify(answers.appliances),
  ]);

  return (
    <div className="step-enter">
      <h2>{t.step9.title}</h2>
      <p>{t.step9.subtitle(answers.days)}</p>

      <div className="card">
        <label className="field-label" htmlFor="budget">
          {t.step9.budgetLabel}
        </label>
        <input
          id="budget"
          type="number"
          min={0}
          step={500}
          value={answers.budgetKzt || ""}
          placeholder={t.step9.budgetPlaceholder}
          onChange={(e) => update({ budgetKzt: Math.max(0, Number(e.target.value) || 0) })}
        />
        {recommendedMin !== null && (
          <p className="muted" style={{ marginTop: 10 }}>
            {t.step9.recommendedMin(answers.days, formatMoney(recommendedMin))}
          </p>
        )}
      </div>
    </div>
  );
}
