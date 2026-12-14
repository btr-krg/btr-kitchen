import { useEffect, useRef, useState } from "react";
import dishesData from "./data/dishes.json";
import productsData from "./data/products.json";
import type { Dish, MealType, Product } from "./data/types";
import { useExtraShoppingItems } from "./hooks/useExtraShoppingItems";
import { useFavorites } from "./hooks/useFavorites";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useReplacementFeedback } from "./hooks/useReplacementFeedback";
import { useViewHistory } from "./hooks/useViewHistory";
import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";
import { LanguageSwitcher } from "./i18n/LanguageSwitcher";
import type { ExploreCategoryKey } from "./lib/exploreCategories";
import { HomePage } from "./pages/HomePage";
import { LandingPage } from "./pages/LandingPage";
import { NutritionPage } from "./pages/NutritionPage";
import { PantryMatchPage } from "./pages/PantryMatchPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";
import { RecipeLibraryPage, type LibraryTab } from "./pages/RecipeLibraryPage";
import { ResultPage, type Tab } from "./pages/ResultPage";
import type { PlanResult } from "./planner";
import { pickReplacementDish, planMenu, portionUnits, rebuildFromSlots } from "./planner";
import { createEmptySurveyAnswers, type SurveyAnswers } from "./planner/types";
import { BottomNav, type AppSection } from "./pwa/BottomNav";
import { OfflineBanner } from "./pwa/OfflineBanner";
import { UpdateBanner } from "./pwa/UpdateBanner";
import { Wizard } from "./wizard/Wizard";

const dishes = dishesData as Dish[];
const products = productsData as Product[];
const productsById = new Map(products.map((p) => [p.id, p]));

type Overlay =
  | { type: "library"; category?: ExploreCategoryKey; query?: string; tab?: LibraryTab }
  | { type: "recipeDetail"; dish: Dish }
  | { type: "nutrition" }
  | null;

function NoMenuYetCta({ onStart }: { onStart: () => void }) {
  const { t } = useLanguage();
  return (
    <main className="container">
      <div className="card" style={{ textAlign: "center" }}>
        <p>{t.profile.noAnswersYet}</p>
        <button type="button" className="btn btn-primary" onClick={onStart}>
          {t.profile.startSurvey}
        </button>
      </div>
    </main>
  );
}

function AppContent() {
  const { t } = useLanguage();
  const [savedAnswers, setSavedAnswers] = useLocalStorage<SurveyAnswers>(
    "btr-kitchen-answers",
    createEmptySurveyAnswers(),
  );
  const hasCompletedSurvey = savedAnswers.budgetKzt > 0;
  const [hasEnteredApp, setHasEnteredApp] = useLocalStorage<boolean>("btr-kitchen-entered-app", false);

  const [section, setSection] = useState<AppSection>("home");
  const [wizardOpen, setWizardOpen] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [seed, setSeed] = useState(0);
  const [plan, setPlan] = useState<PlanResult | null>(null);
  const [resultTab, setResultTab] = useState<Tab>("menu");
  // Dishes already offered as a replacement for a given slot this session, so
  // repeated clicks on "Заменить блюдо" keep surfacing new options instead of
  // cycling through the same handful. Cleared whenever the plan is freshly
  // (re)generated, since a new menu makes the old history irrelevant.
  const replacementHistoryRef = useRef<Map<string, string[]>>(new Map());

  const favorites = useFavorites();
  const viewHistory = useViewHistory();
  const extraShopping = useExtraShoppingItems();
  const replacementFeedback = useReplacementFeedback();

  useEffect(() => {
    if (!hasCompletedSurvey) {
      setPlan(null);
      return;
    }
    replacementHistoryRef.current = new Map();
    setPlan(
      planMenu(dishes, products, savedAnswers, {
        seed,
        rejectionCounts: replacementFeedback.rejectionCounts,
        favoriteIds: favorites.favoriteIds,
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, savedAnswers, hasCompletedSurvey]);

  const update = (patch: Partial<SurveyAnswers>) => {
    setSavedAnswers({ ...savedAnswers, ...patch });
  };

  const handleReplaceDish = (day: number, mealType: MealType, forcedDish?: Dish) => {
    if (!plan?.menu) return;
    const slot = plan.menu.slots.find((s) => s.day === day && s.mealType === mealType);
    if (!slot) return;
    let pick = forcedDish;
    if (!pick) {
      const slotKey = `${day}|${mealType}`;
      const recentlyShownIds = replacementHistoryRef.current.get(slotKey) ?? [];
      const excludeDishIds = plan.menu.slots
        .filter((s) => !(s.day === day && s.mealType === mealType))
        .map((s) => s.dish.id);
      const found = pickReplacementDish(dishes, products, savedAnswers, {
        currentDishId: slot.dish.id,
        mealType,
        isMainMeal: mealType === "обед" || mealType === "ужин",
        excludeDishIds,
        recentlyShownIds,
        rejectionCounts: replacementFeedback.rejectionCounts,
        favoriteIds: favorites.favoriteIds,
      });
      if (!found) return;
      replacementFeedback.recordReplacement(slot.dish.id);
      pick = found;
      replacementHistoryRef.current.set(slotKey, [...recentlyShownIds, found.id]);
    }
    const nextSlots = plan.menu.slots.map((s) =>
      s.day === day && s.mealType === mealType ? { ...s, dish: pick!, isLeftover: false } : s,
    );
    const rebuilt = rebuildFromSlots(nextSlots, products, savedAnswers);
    setPlan({ ...plan, menu: { ...plan.menu, ...rebuilt } });
  };

  const openRecipe = (dish: Dish) => {
    viewHistory.addToHistory(dish.id);
    setOverlay({ type: "recipeDetail", dish });
  };
  const openLibrary = (category?: ExploreCategoryKey, query?: string) => setOverlay({ type: "library", category, query });
  const closeOverlay = () => setOverlay(null);

  const topBanners = (
    <>
      <UpdateBanner />
      <OfflineBanner />
    </>
  );
  const langBar = (
    <div className="lang-bar-top" style={{ padding: "10px 16px 0" }}>
      <LanguageSwitcher compact />
    </div>
  );

  if (!hasEnteredApp) {
    return (
      <div className="app-shell">
        {topBanners}
        {langBar}
        <LandingPage
          onStart={() => setHasEnteredApp(true)}
          hasSavedAnswers={hasCompletedSurvey}
          onContinue={() => setHasEnteredApp(true)}
        />
      </div>
    );
  }

  if (wizardOpen) {
    return (
      <div className="app-shell">
        {topBanners}
        {langBar}
        <Wizard
          answers={savedAnswers}
          update={update}
          onComplete={() => {
            setWizardOpen(false);
            setSection("menu");
            setResultTab("menu");
          }}
          onExit={() => setWizardOpen(false)}
        />
      </div>
    );
  }

  const defaultServings = hasCompletedSurvey ? Math.max(1, Math.round(portionUnits(savedAnswers))) : 2;

  let content: React.ReactNode;
  if (overlay?.type === "recipeDetail") {
    content = (
      <RecipeDetailPage
        dish={overlay.dish}
        productsById={productsById}
        defaultServings={defaultServings}
        isFavorite={favorites.isFavorite(overlay.dish.id)}
        onToggleFavorite={() => favorites.toggleFavorite(overlay.dish.id)}
        onBack={closeOverlay}
        menuSlots={plan?.menu?.slots ?? null}
        onAddToMenuSlot={(day, mealType) => {
          handleReplaceDish(day, mealType, overlay.dish);
          closeOverlay();
        }}
        onAddIngredientsToShopping={(ingredients) => {
          for (const ing of ingredients) extraShopping.addExtra(ing.productId, ing.amount);
          closeOverlay();
        }}
      />
    );
  } else if (overlay?.type === "library") {
    content = (
      <RecipeLibraryPage
        initialCategory={overlay.category}
        initialQuery={overlay.query}
        initialTab={overlay.tab}
        onOpenRecipe={openRecipe}
        onBack={closeOverlay}
      />
    );
  } else if (overlay?.type === "nutrition") {
    content = <NutritionPage onBack={closeOverlay} />;
  } else if (section === "home") {
    content = <HomePage onOpenRecipe={openRecipe} onOpenLibrary={openLibrary} onOpenProfile={() => setSection("profile")} />;
  } else if (section === "menu") {
    content =
      hasCompletedSurvey && plan ? (
        <ResultPage
          answers={savedAnswers}
          plan={plan}
          onRegenerate={() => setSeed((s) => s + 1)}
          onReplaceDish={handleReplaceDish}
          onAdjust={(patch) => update(patch)}
          onRestartWizard={() => setWizardOpen(true)}
          tab={resultTab === "shopping" ? "menu" : resultTab}
          onTabChange={setResultTab}
          hideTabBar
        />
      ) : (
        <NoMenuYetCta onStart={() => setWizardOpen(true)} />
      );
  } else if (section === "pantry") {
    content = <PantryMatchPage onOpenRecipe={openRecipe} />;
  } else if (section === "shopping") {
    content =
      hasCompletedSurvey && plan ? (
        <ResultPage
          answers={savedAnswers}
          plan={plan}
          onRegenerate={() => setSeed((s) => s + 1)}
          onReplaceDish={handleReplaceDish}
          onAdjust={(patch) => update(patch)}
          onRestartWizard={() => setWizardOpen(true)}
          tab="shopping"
          onTabChange={() => {}}
          hideTabBar
        />
      ) : (
        <NoMenuYetCta onStart={() => setWizardOpen(true)} />
      );
  } else {
    content = (
      <ProfilePage
        answers={savedAnswers}
        hasCompletedSurvey={hasCompletedSurvey}
        onEditAnswers={() => setWizardOpen(true)}
        onStartSurvey={() => setWizardOpen(true)}
        onViewSavings={() => {
          setResultTab("savings");
          setSection("menu");
        }}
        onOpenNutrition={() => setOverlay({ type: "nutrition" })}
        onOpenFavorites={() => setOverlay({ type: "library", tab: "favorites" })}
      />
    );
  }

  if (!plan && hasCompletedSurvey) {
    content = <main className="container">{t.common.loading}</main>;
  }

  return (
    <div className="app-shell">
      {topBanners}
      <div className="app-content">{content}</div>
      <BottomNav
        active={section}
        onChange={(value) => {
          setOverlay(null);
          setSection(value);
        }}
      />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
