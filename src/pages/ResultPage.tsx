import { useMemo, useState } from "react";
import dishesData from "../data/dishes.json";
import productsData from "../data/products.json";
import type { Dish, MealType, Product } from "../data/types";
import { useLanguage } from "../i18n/LanguageContext";
import { getDishName } from "../i18n/localizeData";
import { formatMoney } from "../lib/format";
import { buildShoppingListText, copyToClipboard, shareToWhatsApp } from "../lib/share";
import type { PlanResult } from "../planner";
import { portionUnits } from "../planner/cost";
import type { MealSlot, SurveyAnswers } from "../planner/types";
import { useExtraShoppingItems } from "../hooks/useExtraShoppingItems";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { InstallButton } from "../pwa/InstallButton";
import { RecipeModal } from "./RecipeModal";
import { ShoppingListView } from "./ShoppingListView";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));
const dishesById = new Map(dishes.map((d) => [d.id, d]));

const MEAL_EMOJI: Record<MealType, string> = {
  завтрак: "🍳",
  обед: "🍲",
  полдник: "🧃",
  ужин: "🍛",
  перекус: "🍎",
};

export type Tab = "menu" | "shopping" | "savings";

export interface ResultPageProps {
  answers: SurveyAnswers;
  plan: PlanResult;
  onRegenerate: () => void;
  onReplaceDish: (day: number, mealType: MealType) => void;
  onAdjust: (patch: Partial<SurveyAnswers>) => void;
  onRestartWizard: () => void;
  /** Controlled tab — pass together with onTabChange when an outer nav (e.g. the standalone bottom nav) drives it. */
  tab?: Tab;
  onTabChange?: (tab: Tab) => void;
  /** Hides the built-in Menu/Shopping/Savings pill row, e.g. when an outer bottom nav already covers Menu/Shopping. */
  hideTabBar?: boolean;
}

export function ResultPage({
  answers,
  plan,
  onRegenerate,
  onReplaceDish,
  onAdjust,
  onRestartWizard,
  tab: controlledTab,
  onTabChange,
  hideTabBar,
}: ResultPageProps) {
  const { t, lang } = useLanguage();
  const [internalTab, setInternalTab] = useState<Tab>("menu");
  const tab = controlledTab ?? internalTab;
  const setTab = onTabChange ?? setInternalTab;
  const [activeDay, setActiveDay] = useState(1);
  const [recipeFor, setRecipeFor] = useState<{ dish: Dish; costKzt: number } | null>(null);
  const [bought, setBought] = useLocalStorage<Record<string, boolean>>("btr-kitchen-bought", {});
  const { extraItems, addExtra, setExtraAmount, removeExtra } = useExtraShoppingItems();

  const units = portionUnits(answers);
  const menu = plan.menu ?? plan.fallbackMenu;

  const toggleBought = (productId: string) => {
    setBought({ ...bought, [productId]: !bought[productId] });
  };

  const boughtSet = useMemo(() => new Set(Object.keys(bought).filter((k) => bought[k])), [bought]);

  const slotsByDay = useMemo(() => {
    const map = new Map<number, MealSlot[]>();
    if (!menu) return map;
    for (const slot of menu.slots) {
      const arr = map.get(slot.day) ?? [];
      arr.push(slot);
      map.set(slot.day, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        const order = ["завтрак", "обед", "полдник", "ужин", "перекус"];
        return order.indexOf(a.mealType) - order.indexOf(b.mealType);
      });
    }
    return map;
  }, [menu]);

  if (!menu) {
    return (
      <main className="container">
        <h2>{t.result.noMenuTitle}</h2>
        <p>
          {t.result.noMenuText(
            formatMoney(answers.budgetKzt),
            answers.days,
            formatMoney(plan.budget.minCostForRequestedDays),
            formatMoney(plan.budget.minCostPerDay),
          )}
        </p>
        <p className="muted">{t.result.noMenuHint}</p>
        <button type="button" className="btn btn-primary" onClick={onRestartWizard}>
          {t.result.backToWizard}
        </button>
      </main>
    );
  }

  const days = menu.days;
  const dayNumbers = Array.from({ length: days }, (_, i) => i + 1);
  const perDay = menu.totalKzt / days;
  const peopleCount = answers.adults + answers.children.length;
  const perPerson = menu.totalKzt / Math.max(1, peopleCount);

  const shareText = () => buildShoppingListText(menu.shoppingList, products, lang, t, extraItems);

  return (
    <main className="container">
      {!plan.fits && (
        <div className="card" style={{ marginBottom: 14, borderColor: "var(--bad)" }}>
          <h3 style={{ color: "var(--bad)" }}>{t.result.budgetShortfallTitle}</h3>
          <p>
            {t.result.budgetShortfallText(
              formatMoney(answers.budgetKzt),
              plan.budget.affordableDays,
              answers.days,
              formatMoney(plan.budget.minCostForRequestedDays),
            )}
          </p>
          <p className="muted">{t.result.budgetShortfallHint}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onAdjust({ days: plan.budget.affordableDays })}
            >
              {t.result.shrinkDaysBtn(plan.budget.affordableDays)}
            </button>
            {(answers.mealTypes.includes("перекус") || answers.mealTypes.includes("полдник")) && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  onAdjust({ mealTypes: answers.mealTypes.filter((m) => m !== "перекус" && m !== "полдник") })
                }
              >
                {t.result.removeSnacksBtn}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="no-print" style={{ display: hideTabBar ? "none" : "flex", gap: 8, marginBottom: 14 }}>
        {(
          [
            ["menu", t.result.tabMenu],
            ["shopping", t.result.tabShopping],
            ["savings", t.result.tabSavings],
          ] as [Tab, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`pill ${tab === value ? "selected" : ""}`}
            style={{ flex: 1, justifyContent: "center" }}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "menu" && (
        <div>
          <div
            className="no-print"
            style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 10 }}
          >
            {dayNumbers.map((day) => (
              <button
                key={day}
                type="button"
                className={`pill btn-sm ${activeDay === day ? "selected" : ""}`}
                style={{ flexShrink: 0 }}
                onClick={() => setActiveDay(day)}
              >
                {t.result.day(day)}
              </button>
            ))}
          </div>

          {dayNumbers.map((day) => (
            <div key={day} className="print-day" style={{ display: day === activeDay ? "block" : "none" }}>
              <h3 className="only-print-block" style={{ marginTop: day === 1 ? 0 : 20 }}>
                {t.result.day(day)}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {(slotsByDay.get(day) ?? []).map((slot) => {
                  return (
                    <div key={`${slot.day}-${slot.mealType}`} className="card">
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                        <span className="muted">
                          {MEAL_EMOJI[slot.mealType]} {t.mealType[slot.mealType]}
                        </span>
                        <span style={{ fontWeight: 700 }}>{formatMoney(slot.costKzt)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                        <strong>{getDishName(slot.dish, lang)}</strong>
                        {slot.isLeftover && <span className="tag">{t.result.leftoverBadge}</span>}
                      </div>
                      <div className="muted" style={{ fontSize: "0.85rem", margin: "4px 0 10px" }}>
                        ⏱ {slot.dish.cookTimeMin} {t.common.minutesShort} · {t.difficulty[slot.dish.difficulty]}
                      </div>
                      <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRecipeFor({ dish: slot.dish, costKzt: slot.costKzt - (slot.sideCostKzt ?? 0) })}
                        >
                          {t.result.recipeBtn}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onReplaceDish(slot.day, slot.mealType)}
                        >
                          {t.result.replaceBtn}
                        </button>
                      </div>

                      {slot.sideDish && (
                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed var(--border)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span>
                              + <strong>{getDishName(slot.sideDish, lang)}</strong>
                            </span>
                            <span className="muted">{formatMoney(slot.sideCostKzt ?? 0)}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm no-print"
                            style={{ marginTop: 8 }}
                            onClick={() =>
                              setRecipeFor({ dish: slot.sideDish as Dish, costKzt: slot.sideCostKzt ?? 0 })
                            }
                          >
                            {t.result.sideRecipeBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {menu.batchCookingPlan.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3>{t.result.batchPlanTitle}</h3>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {menu.batchCookingPlan.map((note, i) => {
                  const dish = dishesById.get(note.dishId);
                  return (
                    <li key={i} style={{ marginBottom: 6 }}>
                      {t.result.day(note.day)}:{" "}
                      {t.result.batchPlanNote(dish ? getDishName(dish, lang) : note.dishId, note.day, note.day2)}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === "shopping" && (
        <ShoppingListView
          list={menu.shoppingList}
          productsById={productsById}
          bought={boughtSet}
          onToggleBought={toggleBought}
          extraItems={extraItems}
          onAddExtra={addExtra}
          onSetExtraAmount={setExtraAmount}
          onRemoveExtra={removeExtra}
        />
      )}

      {tab === "savings" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="card">
            <h3>{t.result.pantrySavingsTitle}</h3>
            <p style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--good)" }}>
              {formatMoney(menu.pantrySavingsKzt)}
            </p>
            <p className="muted">{t.result.pantrySavingsNote}</p>
          </div>
          <div className="card">
            <h3>{t.result.batchSavingsTitle}</h3>
            <p style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--good)" }}>
              ≈ {formatMoney(menu.batchCookingSavingsKzt)}
            </p>
            <p className="muted">{t.result.batchSavingsNote(menu.batchCookingPlan.length)}</p>
          </div>
          <div className="card">
            <h3>{t.result.costTitle}</h3>
            <p>
              {t.result.costTotal}: <strong>{formatMoney(menu.totalKzt)}</strong>
            </p>
            <p>
              {t.result.costPerDay}: <strong>{formatMoney(perDay)}</strong>
            </p>
            <p>
              {t.result.costPerPerson}: <strong>{formatMoney(perPerson)}</strong>
            </p>
          </div>
        </div>
      )}

      <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
          {t.result.printBtn}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => shareToWhatsApp(shareText())}>
          {t.result.whatsappBtn}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={async () => {
            await copyToClipboard(shareText());
          }}
        >
          {t.result.copyBtn}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRegenerate}>
          {t.result.regenerateBtn}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRestartWizard}>
          {t.result.editAnswersBtn}
        </button>
        <InstallButton />
      </div>

      <p className="muted" style={{ marginTop: 18 }}>
        {t.result.priceNote(mostRecentUpdateDate())}
      </p>
      <p className="muted">{t.result.allergyNote}</p>

      {recipeFor && (
        <RecipeModal
          dish={recipeFor.dish}
          units={units}
          costKzt={recipeFor.costKzt}
          productsById={productsById}
          onClose={() => setRecipeFor(null)}
        />
      )}
    </main>
  );
}

function mostRecentUpdateDate(): string {
  const dates = products.map((p) => p.updated).sort();
  return dates[dates.length - 1] ?? "";
}
