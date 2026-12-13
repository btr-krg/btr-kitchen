import type { Lang } from "./types";

export interface Strings {
  common: {
    back: string;
    next: string;
    loading: string;
    minutesShort: string;
  };
  landing: {
    tagline: string;
    intro: string;
    benefit1Title: string;
    benefit1Text: string;
    benefit2Title: string;
    benefit2Text: string;
    benefit3Title: string;
    benefit3Text: string;
    start: string;
    continuePrevious: string;
  };
  wizard: {
    stepOf: (current: number, total: number, title: string) => string;
    finish: string;
    stepTitles: string[];
  };
  step1: {
    title: string;
    subtitle: string;
    adults: string;
    children: string;
    noChildren: string;
    addChild: string;
    childN: (n: number) => string;
    removeChild: string;
    ageGroups: { "1-3": string; "4-10": string; "11+": string };
  };
  step2: {
    title: string;
    subtitle: string;
    presets: { week: string; twoWeeks: string; threeWeeks: string; month: string };
    customLabel: string;
    customPlaceholder: string;
  };
  step3: {
    title: string;
    subtitle: string;
    warning: string;
  };
  step4: {
    title: string;
    subtitle: string;
    otherLabel: string;
    otherPlaceholder: string;
    excludedExtra: string;
    footerNote: string;
  };
  step5: {
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    alsoExcluded: string;
    common: { mushrooms: string; lamb: string; fish: string; liver: string; onion: string; milk: string; horse: string; eggs: string };
  };
  step6: {
    title: string;
    subtitle: string;
    ratings: { love: string; ok: string; avoid: string };
  };
  step7: {
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    levels: { little: string; half: string; full: string };
  };
  step8: {
    title: string;
    subtitle: string;
    orChecklist: string;
  };
  step9: {
    title: string;
    subtitle: (days: number) => string;
    budgetLabel: string;
    budgetPlaceholder: string;
    recommendedMin: (days: number, amount: string) => string;
  };
  result: {
    tabMenu: string;
    tabShopping: string;
    tabSavings: string;
    day: (n: number) => string;
    leftoverBadge: string;
    recipeBtn: string;
    replaceBtn: string;
    sideRecipeBtn: string;
    batchPlanTitle: string;
    batchPlanNote: (dishName: string, day1: number, day2: number) => string;
    pantrySavingsTitle: string;
    pantrySavingsNote: string;
    batchSavingsTitle: string;
    batchSavingsNote: (count: number) => string;
    costTitle: string;
    costTotal: string;
    costPerDay: string;
    costPerPerson: string;
    printBtn: string;
    whatsappBtn: string;
    copyBtn: string;
    regenerateBtn: string;
    editAnswersBtn: string;
    priceNote: (date: string) => string;
    allergyNote: string;
    budgetShortfallTitle: string;
    budgetShortfallText: (budget: string, affordableDays: number, requestedDays: number, minCost: string) => string;
    budgetShortfallHint: string;
    shrinkDaysBtn: (days: number) => string;
    removeSnacksBtn: string;
    noMenuTitle: string;
    noMenuText: (budget: string, requestedDays: number, minCost: string, perDay: string) => string;
    noMenuHint: string;
    backToWizard: string;
  };
  shoppingList: {
    alreadyHome: string;
    packagesOf: (count: number, label: string) => string;
    total: string;
    roundingNote: string;
    manualTitle: string;
    addProductBtn: string;
    searchPlaceholder: string;
    removeBtn: string;
    menuTotal: string;
    manualTotal: string;
    grandTotal: string;
  };
  recipe: {
    ingredientsTitle: string;
    stepsTitle: string;
    tipTitle: string;
    forYourFamily: string;
  };
  share: {
    shoppingListHeader: string;
    total: string;
  };
  mealType: { завтрак: string; обед: string; полдник: string; ужин: string; перекус: string };
  category: {
    каша: string;
    суп: string;
    второе: string;
    гарнир: string;
    салат: string;
    выпечка: string;
    напиток: string;
    закуска: string;
    десерт: string;
  };
  difficulty: { легко: string; средне: string; сложно: string };
  appliance: {
    "плита_газ": string;
    "плита_электро": string;
    "духовка": string;
    "микроволновка": string;
    "мультиварка": string;
    "аэрогриль": string;
    "пароварка": string;
    "блендер": string;
    "миксер": string;
    "мясорубка": string;
    "тостер": string;
    "чайник": string;
    "сковорода": string;
    "кастрюля": string;
    "казан": string;
  };
  allergen: { gluten: string; lactose: string; eggs: string; fish: string; nuts: string; honey: string; soy: string };
  department: {
    "Мясо и рыба": string;
    "Молочное и яйца": string;
    Бакалея: string;
    Хлеб: string;
    Овощи: string;
    Фрукты: string;
  };
  tag: { "бюджетное": string; "быстрое": string; "детское": string; "постное": string };
  pwa: {
    updateAvailable: string;
    updateBtn: string;
    updateDismiss: string;
    installBtn: string;
    iosHintTitle: string;
    iosHintText: string;
    iosHintDismiss: string;
    offline: string;
    updateError: string;
    downloadCta: string;
    genericHintTitle: string;
    genericHintText: string;
    alreadyInstalled: string;
  };
  nav: {
    home: string;
    menu: string;
    pantry: string;
    shopping: string;
    recipes: string;
    profile: string;
  };
  profile: {
    title: string;
    family: string;
    adultsAndChildren: (adults: number, children: number) => string;
    period: (days: number) => string;
    budget: string;
    editAnswers: string;
    language: string;
    install: string;
    noAnswersYet: string;
    startSurvey: string;
    appInfo: string;
    version: (v: string) => string;
    lastUpdated: (date: string) => string;
  };
  recipeLibrary: {
    title: string;
    searchPlaceholder: string;
    noResults: string;
    filtersBtn: string;
    sortBy: string;
    favorites: string;
    recent: string;
    popular: string;
    newDishes: string;
    all: string;
    filterPrice: string;
    filterTime: string;
    filterCalories: string;
    filterServings: string;
    filterDifficulty: string;
    filterDiet: string;
    resetFilters: string;
    applyFilters: string;
    resultsCount: (n: number) => string;
  };
  explore: {
    greeting: string;
    title: string;
    searchPlaceholder: string;
    filtersBtn: string;
    seeAll: string;
    popularTitle: string;
    categoriesTitle: string;
  };
  exploreCategory: Record<
    "breakfast" | "lunch" | "dinner" | "salads" | "soups" | "meat" | "fish" | "desserts" | "baking" | "quick",
    string
  >;
  recipeCard: {
    minutes: (n: number) => string;
    kcal: (n: number) => string;
    ingredients: (n: number) => string;
    addFavorite: string;
    removeFavorite: string;
    viewRecipe: string;
  };
  pantryMatch: {
    title: string;
    subtitle: string;
    haveTitle: string;
    searchPlaceholder: string;
    quickAddTitle: string;
    restrictionsTitle: string;
    generateBtn: string;
    emptyHint: string;
    resultsTitle: string;
    noMatches: string;
    noMatchesHint: string;
    disclaimer: string;
    matchScore: (percent: number) => string;
    missingIngredients: (n: number) => string;
  };
  nutrition: {
    title: string;
    todayTitle: string;
    caloriesLabel: string;
    proteinLabel: string;
    fatLabel: string;
    carbsLabel: string;
    consumed: string;
    remaining: string;
    target: string;
    targetsTitle: string;
    diaryTitle: string;
    addFromRecipe: string;
    emptyMeal: string;
    removeEntry: string;
    disclaimer: string;
    setTargets: string;
    targetCaloriesLabel: string;
    targetProteinLabel: string;
    targetFatLabel: string;
    targetCarbsLabel: string;
    saveTargets: string;
    overTarget: string;
  };
  recipeDetail: {
    servings: (n: number) => string;
    addToMenuBtn: string;
    addToShoppingBtn: string;
    addedToShopping: string;
    perServing: string;
    description: (name: string) => string;
  };
}

const STEP_TITLES_RU = ["Семья", "Срок", "Приёмы пищи", "Аллергии", "Не едим", "Блюда", "Холодильник", "Кухня", "Бюджет"];
const STEP_TITLES_KK = ["Отбасы", "Мерзім", "Тамақтану", "Аллергия", "Жемейміз", "Тағамдар", "Тоңазытқыш", "Асхана", "Бюджет"];
const STEP_TITLES_EN = ["Family", "Duration", "Meals", "Allergies", "Dislikes", "Dishes", "Fridge", "Kitchen", "Budget"];

export const STRINGS: Record<Lang, Strings> = {
  ru: {
    common: { back: "Назад", next: "Далее", loading: "Считаем самое экономное меню…", minutesShort: "мин" },
    landing: {
      tagline: "Меню и список покупок на неделю — под ваш бюджет",
      intro: "бесплатный планировщик для Алматы. Пройдите короткий опрос, и мы составим экономное меню, список покупок с ценами и рецепты.",
      benefit1Title: "Экономия, а не просто рецепты",
      benefit1Text: "Подбираем меню под ваш бюджет, а не наоборот.",
      benefit2Title: "Учитывает холодильник",
      benefit2Text: "То, что уже есть дома, используется первым и не попадает в список покупок.",
      benefit3Title: "Готовый список покупок",
      benefit3Text: "По отделам магазина, с ценами в тенге и отметками «куплено».",
      start: "Начать →",
      continuePrevious: "Продолжить с прошлыми ответами",
    },
    wizard: {
      stepOf: (c, t, title) => `Шаг ${c} из ${t} · ${title}`,
      finish: "Составить меню",
      stepTitles: STEP_TITLES_RU,
    },
    step1: {
      title: "Сколько человек в семье?",
      subtitle: "Это нужно, чтобы правильно рассчитать порции и список покупок.",
      adults: "Взрослые",
      children: "Дети",
      noChildren: "Детей нет. Нажмите «Добавить ребёнка», если нужно учесть детскую порцию.",
      addChild: "+ Добавить ребёнка",
      childN: (n) => `Ребёнок ${n}`,
      removeChild: "Убрать ребёнка",
      ageGroups: { "1-3": "1–3 года", "4-10": "4–10 лет", "11+": "11+ лет" },
    },
    step2: {
      title: "На какой срок составить меню?",
      subtitle: "Чем дольше срок, тем выгоднее получится большая закупка круп и заморозки.",
      presets: { week: "1 неделя", twoWeeks: "2 недели", threeWeeks: "3 недели", month: "Месяц" },
      customLabel: "Или свой срок (в днях)",
      customPlaceholder: "например, 10",
    },
    step3: {
      title: "Какие приёмы пищи планировать?",
      subtitle: "Выберите хотя бы один — для него составим меню и список покупок.",
      warning: "Выберите хотя бы один приём пищи, чтобы продолжить.",
    },
    step4: {
      title: "Есть ли аллергии?",
      subtitle: "Блюда с этими аллергенами мы исключим из меню без исключений.",
      otherLabel: "Другое (поиск по продуктам)",
      otherPlaceholder: "например, кунжут",
      excludedExtra: "Дополнительно исключены:",
      footerNote: "Проверяйте состав продуктов при покупке — мы исключаем блюда по известным аллергенам, но не заменяем этикетку.",
    },
    step5: {
      title: "Что не едите?",
      subtitle: "Эти продукты не попадут ни в одно блюдо меню.",
      searchLabel: "Поиск по продуктам",
      searchPlaceholder: "например, кабачки",
      alsoExcluded: "Также исключены:",
      common: { mushrooms: "Грибы", lamb: "Баранина", fish: "Рыба", liver: "Печень", onion: "Лук", milk: "Молоко", horse: "Конина", eggs: "Яйца" },
    },
    step6: {
      title: "Быстрый опрос блюд",
      subtitle: "Отметьте, что вам нравится — такие блюда будут чаще попадать в меню. «Не ем» убирает блюдо совсем.",
      ratings: { love: "Люблю", ok: "Нормально", avoid: "Не ем" },
    },
    step7: {
      title: "Что уже есть дома?",
      subtitle: "Эти продукты пойдут в меню первыми и не попадут в список покупок (или только недостающее количество).",
      searchLabel: "Поиск продукта",
      searchPlaceholder: "например, картофель",
      levels: { little: "Мало", half: "Половина", full: "Полная упаковка" },
    },
    step8: {
      title: "Какая техника у вас есть?",
      subtitle: "Нажимайте на предметы на кухне — мы подберём только те блюда, которые можно приготовить.",
      orChecklist: "Или отметьте списком",
    },
    step9: {
      title: "Какой у вас бюджет?",
      subtitle: (days) => `Укажите сумму на весь выбранный срок (${days} дн.) в тенге.`,
      budgetLabel: "Бюджет, ₸",
      budgetPlaceholder: "например, 25000",
      recommendedMin: (days, amount) => `Рекомендуемый минимум для вашей семьи на ${days} дн. — примерно ${amount} (по самому экономному плану).`,
    },
    result: {
      tabMenu: "Меню",
      tabShopping: "Покупки",
      tabSavings: "Экономия",
      day: (n) => `День ${n}`,
      leftoverBadge: "остатки",
      recipeBtn: "Рецепт",
      replaceBtn: "Заменить блюдо",
      sideRecipeBtn: "Рецепт гарнира",
      batchPlanTitle: "План готовки впрок",
      batchPlanNote: (name, d1, d2) => `Приготовьте «${name}» сразу на 2 дня — порции хватит на день ${d1} и день ${d2}.`,
      pantrySavingsTitle: "Сэкономлено на продуктах из холодильника",
      pantrySavingsNote: "Эти продукты уже были дома и не попали в список покупок (или только недостача).",
      batchSavingsTitle: "Экономия на готовке впрок",
      batchSavingsNote: (count) => `${count} приёмов пищи приготовлены сразу на 2 дня.`,
      costTitle: "Стоимость меню",
      costTotal: "Всего",
      costPerDay: "В день",
      costPerPerson: "На человека (за весь срок)",
      printBtn: "🖨 Печать / PDF",
      whatsappBtn: "💬 WhatsApp",
      copyBtn: "📋 Копировать список",
      regenerateBtn: "🔄 Пересобрать меню",
      editAnswersBtn: "✏️ Изменить ответы",
      priceNote: (date) => `Цены примерные для Алматы, обновлены ${date}.`,
      allergyNote: "Проверяйте состав продуктов при покупке.",
      budgetShortfallTitle: "Бюджета не хватает на весь срок",
      budgetShortfallText: (budget, affordableDays, requestedDays, minCost) =>
        `На ${budget} хватит на ${affordableDays} дн. для вашей семьи. Для ${requestedDays} дн. нужно минимум ${minCost}.`,
      budgetShortfallHint: "Ниже — меню, которое укладывается в бюджет. Можно:",
      shrinkDaysBtn: (days) => `Составить меню на ${days} дн. (сократить срок)`,
      removeSnacksBtn: "Убрать перекусы и полдник",
      noMenuTitle: "Бюджета не хватает даже на один день",
      noMenuText: (budget, requestedDays, minCost, perDay) =>
        `На ${budget} не получится составить меню даже на 1 день для вашей семьи. Для ${requestedDays} дн. по самому экономному плану нужно минимум ${minCost} (≈ ${perDay} в среднем за день).`,
      noMenuHint: "Попробуйте увеличить бюджет или убрать часть приёмов пищи (например, перекусы).",
      backToWizard: "Вернуться к опросу",
    },
    shoppingList: {
      alreadyHome: "уже есть дома",
      packagesOf: (count, label) => `${count} уп. × ${label}`,
      total: "Итого к покупке",
      roundingNote: "Количество округлено до целых упаковок — что-то может остаться на следующую неделю.",
      manualTitle: "Добавлено вручную",
      addProductBtn: "+ Добавить продукт",
      searchPlaceholder: "Найти продукт…",
      removeBtn: "Удалить",
      menuTotal: "По плану меню",
      manualTotal: "Добавлено вручную",
      grandTotal: "Итого к покупке",
    },
    recipe: {
      ingredientsTitle: "Ингредиенты (на вашу порцию)",
      stepsTitle: "Приготовление",
      tipTitle: "Совет повара",
      forYourFamily: "на вашу семью",
    },
    share: { shoppingListHeader: "🛒 Список покупок", total: "Итого" },
    mealType: { завтрак: "Завтрак", обед: "Обед", полдник: "Полдник", ужин: "Ужин", перекус: "Перекус" },
    category: {
      каша: "каша", суп: "суп", второе: "второе", гарнир: "гарнир", салат: "салат",
      выпечка: "выпечка", напиток: "напиток", закуска: "закуска", десерт: "десерт",
    },
    difficulty: { легко: "легко", средне: "средне", сложно: "сложно" },
    appliance: {
      "плита_газ": "Плита (газовая)", "плита_электро": "Плита (электрическая)", "духовка": "Духовка",
      "микроволновка": "Микроволновка", "мультиварка": "Мультиварка", "аэрогриль": "Аэрогриль",
      "пароварка": "Пароварка", "блендер": "Блендер", "миксер": "Миксер", "мясорубка": "Мясорубка",
      "тостер": "Тостер", "чайник": "Электрочайник", "сковорода": "Сковорода", "кастрюля": "Кастрюля", "казан": "Казан",
    },
    allergen: { gluten: "Глютен", lactose: "Лактоза", eggs: "Яйца", fish: "Рыба", nuts: "Орехи", honey: "Мёд", soy: "Соя" },
    department: {
      "Мясо и рыба": "Мясо и рыба", "Молочное и яйца": "Молочное и яйца", "Бакалея": "Бакалея",
      "Хлеб": "Хлеб", "Овощи": "Овощи", "Фрукты": "Фрукты",
    },
    tag: { "бюджетное": "бюджетное", "быстрое": "быстрое", "детское": "детское", "постное": "постное" },
    pwa: {
      updateAvailable: "Доступно обновление",
      updateBtn: "Обновить",
      updateDismiss: "Позже",
      installBtn: "Установить приложение",
      iosHintTitle: "Установите приложение",
      iosHintText: "Нажмите «Поделиться» ⬆️ внизу экрана и выберите «На экран «Домой»».",
      iosHintDismiss: "Больше не показывать",
      offline: "Нет интернета — показаны сохранённые данные",
      updateError: "Не удалось проверить обновления — приложение продолжает работать с текущей версией",
      downloadCta: "Скачать приложение",
      genericHintTitle: "Установите приложение",
      genericHintText: "Откройте меню браузера (обычно ⋮ или ⋯) и выберите «Установить приложение» или «Добавить на главный экран». В Chrome/Edge значок установки также есть прямо в адресной строке.",
      alreadyInstalled: "Приложение уже установлено на этом устройстве",
    },
    nav: { home: "Главная", menu: "Моё меню", pantry: "Подбор", shopping: "Покупки", recipes: "Рецепты", profile: "Профиль" },
    profile: {
      title: "Профиль",
      family: "Семья",
      adultsAndChildren: (adults, children) =>
        children > 0 ? `${adults} взр. + ${children} реб.` : `${adults} взр.`,
      period: (days) => `Срок: ${days} дн.`,
      budget: "Бюджет",
      editAnswers: "Изменить ответы",
      language: "Язык",
      install: "Установка",
      noAnswersYet: "Вы ещё не проходили опрос.",
      startSurvey: "Пройти опрос",
      appInfo: "О приложении",
      version: (v) => `Версия ${v}`,
      lastUpdated: (date) => `Обновлено: ${date}`,
    },
    recipeLibrary: {
      title: "Все рецепты",
      searchPlaceholder: "Поиск блюда или продукта…",
      noResults: "Ничего не найдено.",
      filtersBtn: "Фильтры",
      sortBy: "Сортировка",
      favorites: "Избранное",
      recent: "Недавно смотрели",
      popular: "Популярные",
      newDishes: "Новые",
      all: "Все",
      filterPrice: "Цена",
      filterTime: "Время готовки",
      filterCalories: "Калорийность",
      filterServings: "Порции",
      filterDifficulty: "Сложность",
      filterDiet: "Тип питания",
      resetFilters: "Сбросить",
      applyFilters: "Показать",
      resultsCount: (n) => `Найдено: ${n}`,
    },
    explore: {
      greeting: "Привет! 👋",
      title: "Открой новые рецепты",
      searchPlaceholder: "Поиск блюда или продукта…",
      filtersBtn: "Фильтры",
      seeAll: "Все рецепты",
      popularTitle: "Популярные рецепты",
      categoriesTitle: "Категории",
    },
    exploreCategory: {
      breakfast: "Завтраки", lunch: "Обеды", dinner: "Ужины", salads: "Салаты", soups: "Супы",
      meat: "Мясо", fish: "Рыба", desserts: "Десерты", baking: "Выпечка", quick: "Быстрые блюда",
    },
    recipeCard: {
      minutes: (n) => `${n} мин`,
      kcal: (n) => `${n} ккал`,
      ingredients: (n) => `${n} ингредиентов`,
      addFavorite: "В избранное",
      removeFavorite: "Убрать из избранного",
      viewRecipe: "Смотреть рецепт",
    },
    pantryMatch: {
      title: "Подбор по продуктам",
      subtitle: "Укажите, что есть дома — подберём блюда из базы рецептов, которые можно приготовить прямо сейчас.",
      haveTitle: "Что у вас есть",
      searchPlaceholder: "Добавить продукт…",
      quickAddTitle: "Часто добавляют",
      restrictionsTitle: "Ограничения",
      generateBtn: "Подобрать блюда",
      emptyHint: "Добавьте хотя бы пару продуктов, чтобы начать подбор.",
      resultsTitle: "Можно приготовить",
      noMatches: "Подходящих блюд не нашлось.",
      noMatchesHint: "Попробуйте добавить ещё продуктов или убрать часть ограничений.",
      disclaimer: "Это алгоритмический подбор по базе из 160 рецептов, а не генерация ИИ — честно считаем, какие блюда реально можно собрать из указанных продуктов.",
      matchScore: (p) => `совпадение ${p}%`,
      missingIngredients: (n) => `не хватает: ${n}`,
    },
    nutrition: {
      title: "Калории и БЖУ",
      todayTitle: "Сегодня",
      caloriesLabel: "Калории",
      proteinLabel: "Белки",
      fatLabel: "Жиры",
      carbsLabel: "Углеводы",
      consumed: "Съедено",
      remaining: "Осталось",
      target: "Цель",
      targetsTitle: "Целевые значения",
      diaryTitle: "Дневник питания",
      addFromRecipe: "Добавить из рецепта",
      emptyMeal: "Пока ничего не добавлено",
      removeEntry: "Удалить",
      disclaimer: "Калорийность и БЖУ рассчитаны по составу блюда из базы продуктов — это оценка, а не медицинское заключение.",
      setTargets: "Настроить цели",
      targetCaloriesLabel: "Калории, ккал",
      targetProteinLabel: "Белки, г",
      targetFatLabel: "Жиры, г",
      targetCarbsLabel: "Углеводы, г",
      saveTargets: "Сохранить",
      overTarget: "Цель превышена",
    },
    recipeDetail: {
      servings: (n) => `${n} порц.`,
      addToMenuBtn: "Добавить в меню",
      addToShoppingBtn: "Добавить продукты в список покупок",
      addedToShopping: "Добавлено в список покупок",
      perServing: "на порцию",
      description: (name) => `Домашний рецепт «${name}» — проверенный вариант для экономного меню.`,
    },
  },
  kk: {
    common: { back: "Артқа", next: "Келесі", loading: "Ең үнемді мәзірді есептеп жатырмыз…", minutesShort: "мин" },
    landing: {
      tagline: "Аптаға арналған мәзір мен азық-түлік тізімі — сіздің бюджетіңізге сай",
      intro: "Алматы үшін тегін жоспарлаушы. Қысқа сауалнамадан өтіңіз, біз сізге үнемді мәзір, бағалары көрсетілген азық-түлік тізімін және рецепттерді дайындаймыз.",
      benefit1Title: "Жай рецепт емес, үнемдеу",
      benefit1Text: "Мәзірді сіздің бюджетіңізге сай таңдаймыз, керісінше емес.",
      benefit2Title: "Тоңазытқышты ескереді",
      benefit2Text: "Үйде бар өнімдер бірінші қолданылады және азық-түлік тізіміне кірмейді.",
      benefit3Title: "Дайын азық-түлік тізімі",
      benefit3Text: "Дүкен бөлімдері бойынша, теңгемен бағасы және «сатып алынды» белгісімен.",
      start: "Бастау →",
      continuePrevious: "Бұрынғы жауаптармен жалғастыру",
    },
    wizard: {
      stepOf: (c, t, title) => `${c}/${t} қадам · ${title}`,
      finish: "Мәзірді құрастыру",
      stepTitles: STEP_TITLES_KK,
    },
    step1: {
      title: "Отбасыда неше адам бар?",
      subtitle: "Бұл порциялар мен азық-түлік тізімін дұрыс есептеу үшін керек.",
      adults: "Ересектер",
      children: "Балалар",
      noChildren: "Балалар жоқ. Балалар порциясын ескеру үшін «Бала қосу» түймесін басыңыз.",
      addChild: "+ Бала қосу",
      childN: (n) => `${n}-бала`,
      removeChild: "Баланы алып тастау",
      ageGroups: { "1-3": "1–3 жас", "4-10": "4–10 жас", "11+": "11+ жас" },
    },
    step2: {
      title: "Мәзірді қанша мерзімге құрастырамыз?",
      subtitle: "Мерзім ұзағырақ болса, жарма мен мұздатылған азықты көп көлемде алу тиімдірек.",
      presets: { week: "1 апта", twoWeeks: "2 апта", threeWeeks: "3 апта", month: "Ай" },
      customLabel: "Немесе өз мерзіміңіз (күнмен)",
      customPlaceholder: "мысалы, 10",
    },
    step3: {
      title: "Қандай тамақтану уақыттарын жоспарлаймыз?",
      subtitle: "Кемінде біреуін таңдаңыз — соған мәзір мен азық-түлік тізімін құрастырамыз.",
      warning: "Жалғастыру үшін кемінде бір тамақтану уақытын таңдаңыз.",
    },
    step4: {
      title: "Аллергияңыз бар ма?",
      subtitle: "Бұл аллергендері бар тағамдарды мәзірден толық аламыз.",
      otherLabel: "Басқа (өнімдер бойынша іздеу)",
      otherPlaceholder: "мысалы, күнжіт",
      excludedExtra: "Қосымша алынып тасталды:",
      footerNote: "Сатып алу кезінде құрамын тексеріңіз — біз белгілі аллергендер бойынша тағамдарды алып тастаймыз, бірақ этикетканың орнын баспаймыз.",
    },
    step5: {
      title: "Нені жемейсіз?",
      subtitle: "Бұл өнімдер мәзірдің бірде-бір тағамына кірмейді.",
      searchLabel: "Өнімдер бойынша іздеу",
      searchPlaceholder: "мысалы, кабачки",
      alsoExcluded: "Сондай-ақ алынып тасталды:",
      common: { mushrooms: "Саңырауқұлақ", lamb: "Қой еті", fish: "Балық", liver: "Бауыр", onion: "Пияз", milk: "Сүт", horse: "Жылқы еті", eggs: "Жұмыртқа" },
    },
    step6: {
      title: "Тағамдар бойынша жылдам сауалнама",
      subtitle: "Не ұнайтынын белгілеңіз — ондай тағамдар мәзірге жиірек түседі. «Жемеймін» тағамды мүлдем алып тастайды.",
      ratings: { love: "Жақсы көремін", ok: "Жаман емес", avoid: "Жемеймін" },
    },
    step7: {
      title: "Үйде не бар?",
      subtitle: "Бұл өнімдер мәзірге бірінші кезекте кіреді және азық-түлік тізіміне кірмейді (немесе тек жетіспейтін мөлшері).",
      searchLabel: "Өнімді іздеу",
      searchPlaceholder: "мысалы, картоп",
      levels: { little: "Аз қалды", half: "Жартысы бар", full: "Толық қаптама" },
    },
    step8: {
      title: "Сізде қандай техника бар?",
      subtitle: "Асхана заттарын басыңыз — біз тек дайындауға болатын тағамдарды таңдаймыз.",
      orChecklist: "Немесе тізіммен белгілеңіз",
    },
    step9: {
      title: "Бюджетіңіз қандай?",
      subtitle: (days) => `Таңдалған мерзімге (${days} күн) арналған соманы теңгемен көрсетіңіз.`,
      budgetLabel: "Бюджет, ₸",
      budgetPlaceholder: "мысалы, 25000",
      recommendedMin: (days, amount) => `Отбасыңызға ${days} күнге ұсынылатын ең аз сома — шамамен ${amount} (ең үнемді жоспар бойынша).`,
    },
    result: {
      tabMenu: "Мәзір",
      tabShopping: "Сатып алу",
      tabSavings: "Үнемдеу",
      day: (n) => `${n}-күн`,
      leftoverBadge: "қалдық",
      recipeBtn: "Рецепт",
      replaceBtn: "Тағамды ауыстыру",
      sideRecipeBtn: "Гарнир рецепті",
      batchPlanTitle: "Қорға дайындау жоспары",
      batchPlanNote: (name, d1, d2) => `«${name}» тағамын бірден 2 күнге дайындаңыз — порциясы ${d1}-күнге және ${d2}-күнге жетеді.`,
      pantrySavingsTitle: "Тоңазытқыштағы өнімдерден үнемделді",
      pantrySavingsNote: "Бұл өнімдер үйде бұрыннан бар болатын және азық-түлік тізіміне кірмеді (немесе тек жетіспейтін бөлігі кірді).",
      batchSavingsTitle: "Қорға дайындаудан үнемдеу",
      batchSavingsNote: (count) => `${count} тамақтану бірден 2 күнге дайындалды.`,
      costTitle: "Мәзірдің құны",
      costTotal: "Барлығы",
      costPerDay: "Күніне",
      costPerPerson: "Адамға (бүкіл мерзімге)",
      printBtn: "🖨 Басып шығару / PDF",
      whatsappBtn: "💬 WhatsApp",
      copyBtn: "📋 Тізімді көшіру",
      regenerateBtn: "🔄 Мәзірді қайта құрастыру",
      editAnswersBtn: "✏️ Жауаптарды өзгерту",
      priceNote: (date) => `Алматы үшін бағалар шамамен, жаңартылған күні: ${date}.`,
      allergyNote: "Сатып алу кезінде өнімнің құрамын тексеріңіз.",
      budgetShortfallTitle: "Бюджет бүкіл мерзімге жетпейді",
      budgetShortfallText: (budget, affordableDays, requestedDays, minCost) =>
        `${budget} сомасы отбасыңызға ${affordableDays} күнге жетеді. ${requestedDays} күнге кемінде ${minCost} қажет.`,
      budgetShortfallHint: "Төменде — бюджетке сәйкес келетін мәзір. Мына нұсқалар бар:",
      shrinkDaysBtn: (days) => `${days} күнге мәзір құрастыру (мерзімді қысқарту)`,
      removeSnacksBtn: "Жеңіл тамақ пен түскі тәтті асты алып тастау",
      noMenuTitle: "Бюджет бір күнге де жетпейді",
      noMenuText: (budget, requestedDays, minCost, perDay) =>
        `${budget} сомасына отбасыңызға 1 күнге де мәзір құру мүмкін емес. ${requestedDays} күнге ең үнемді жоспар бойынша кемінде ${minCost} қажет (күніне орташа ≈ ${perDay}).`,
      noMenuHint: "Бюджетті арттырып көріңіз немесе кейбір тамақтану уақыттарын (мысалы, жеңіл тамақты) алып тастаңыз.",
      backToWizard: "Сауалнамаға оралу",
    },
    shoppingList: {
      alreadyHome: "үйде бар",
      packagesOf: (count, label) => `${count} қап. × ${label}`,
      total: "Сатып алуға барлығы",
      roundingNote: "Мөлшер толық қаптамаға дейін дөңгелектенген — келесі аптаға бірдеңе қалуы мүмкін.",
      manualTitle: "Қолмен қосылған",
      addProductBtn: "+ Өнім қосу",
      searchPlaceholder: "Өнімді табу…",
      removeBtn: "Жою",
      menuTotal: "Мәзір жоспары бойынша",
      manualTotal: "Қолмен қосылған",
      grandTotal: "Сатып алуға барлығы",
    },
    recipe: {
      ingredientsTitle: "Құрамы (сіздің порцияңызға)",
      stepsTitle: "Дайындау",
      tipTitle: "Аспаздың кеңесі",
      forYourFamily: "отбасыңызға",
    },
    share: { shoppingListHeader: "🛒 Азық-түлік тізімі", total: "Барлығы" },
    mealType: { завтрак: "Таңғы ас", обед: "Түскі ас", полдник: "Түстен кейінгі тамақ", ужин: "Кешкі ас", перекус: "Жеңіл тамақ" },
    category: {
      каша: "ботқа", суп: "көже", второе: "негізгі тағам", гарнир: "гарнир", салат: "салат",
      выпечка: "нан-тоқаш", напиток: "сусын", закуска: "тағамдар", десерт: "десерт",
    },
    difficulty: { легко: "оңай", средне: "орташа", сложно: "қиын" },
    appliance: {
      "плита_газ": "Газ плитасы", "плита_электро": "Электр плитасы", "духовка": "Духовка",
      "микроволновка": "Микротолқынды пеш", "мультиварка": "Мультипеш", "аэрогриль": "Аэрогриль",
      "пароварка": "Буда пісіргіш", "блендер": "Блендер", "миксер": "Миксер", "мясорубка": "Ет турағыш",
      "тостер": "Тостер", "чайник": "Электр шәйнек", "сковорода": "Таба", "кастрюля": "Кастрөл", "казан": "Қазан",
    },
    allergen: { gluten: "Глютен", lactose: "Лактоза", eggs: "Жұмыртқа", fish: "Балық", nuts: "Жаңғақ", honey: "Бал", soy: "Соя" },
    department: {
      "Мясо и рыба": "Ет және балық", "Молочное и яйца": "Сүт өнімдері мен жұмыртқа", "Бакалея": "Бакалея",
      "Хлеб": "Нан", "Овощи": "Көкөніс", "Фрукты": "Жеміс",
    },
    tag: { "бюджетное": "үнемді", "быстрое": "жылдам", "детское": "балаларға", "постное": "оразалық" },
    pwa: {
      updateAvailable: "Жаңарту қолжетімді",
      updateBtn: "Жаңарту",
      updateDismiss: "Кейінірек",
      installBtn: "Қолданбаны орнату",
      iosHintTitle: "Қолданбаны орнатыңыз",
      iosHintText: "Экранның төменгі жағындағы «Бөлісу» ⬆️ түймесін басып, «Негізгі экранға қосу» дегенді таңдаңыз.",
      iosHintDismiss: "Бұдан былай көрсетпеу",
      offline: "Интернет жоқ — сақталған деректер көрсетілген",
      updateError: "Жаңартуды тексеру мүмкін болмады — қолданба ағымдағы нұсқамен жұмысын жалғастырады",
      downloadCta: "Қолданбаны жүктеу",
      genericHintTitle: "Қолданбаны орнатыңыз",
      genericHintText: "Браузер мәзірін ашыңыз (⋮ немесе ⋯) және «Қолданбаны орнату» немесе «Негізгі экранға қосу» дегенді таңдаңыз. Chrome/Edge-де орнату белгішесі мекенжай жолында да болады.",
      alreadyInstalled: "Қолданба бұл құрылғыда бұрыннан орнатылған",
    },
    nav: { home: "Басты бет", menu: "Менің мәзірім", pantry: "Іздеу", shopping: "Сатып алу", recipes: "Рецепттер", profile: "Профиль" },
    profile: {
      title: "Профиль",
      family: "Отбасы",
      adultsAndChildren: (adults, children) =>
        children > 0 ? `${adults} ерес. + ${children} бала` : `${adults} ерес.`,
      period: (days) => `Мерзім: ${days} күн`,
      budget: "Бюджет",
      editAnswers: "Жауаптарды өзгерту",
      language: "Тіл",
      install: "Орнату",
      noAnswersYet: "Сіз әлі сауалнамадан өтпедіңіз.",
      startSurvey: "Сауалнамадан өту",
      appInfo: "Қолданба туралы",
      version: (v) => `Нұсқа ${v}`,
      lastUpdated: (date) => `Жаңартылды: ${date}`,
    },
    recipeLibrary: {
      title: "Барлық рецепттер",
      searchPlaceholder: "Тағамды немесе өнімді іздеу…",
      noResults: "Ештеңе табылмады.",
      filtersBtn: "Сүзгілер",
      sortBy: "Сұрыптау",
      favorites: "Таңдаулылар",
      recent: "Жуырда қаралған",
      popular: "Танымал",
      newDishes: "Жаңа",
      all: "Барлығы",
      filterPrice: "Бағасы",
      filterTime: "Дайындау уақыты",
      filterCalories: "Калориясы",
      filterServings: "Порциялар",
      filterDifficulty: "Қиындығы",
      filterDiet: "Тамақтану түрі",
      resetFilters: "Тазарту",
      applyFilters: "Көрсету",
      resultsCount: (n) => `Табылды: ${n}`,
    },
    explore: {
      greeting: "Сәлем! 👋",
      title: "Жаңа рецепттерді аш",
      searchPlaceholder: "Тағамды немесе өнімді іздеу…",
      filtersBtn: "Сүзгілер",
      seeAll: "Барлық рецепттер",
      popularTitle: "Танымал рецепттер",
      categoriesTitle: "Санаттар",
    },
    exploreCategory: {
      breakfast: "Таңғы ас", lunch: "Түскі ас", dinner: "Кешкі ас", salads: "Салаттар", soups: "Көжелер",
      meat: "Ет", fish: "Балық", desserts: "Десерттер", baking: "Нан-тоқаш", quick: "Жылдам тағамдар",
    },
    recipeCard: {
      minutes: (n) => `${n} мин`,
      kcal: (n) => `${n} ккал`,
      ingredients: (n) => `${n} ингредиент`,
      addFavorite: "Таңдаулыға қосу",
      removeFavorite: "Таңдаулыдан алып тастау",
      viewRecipe: "Рецепті көру",
    },
    pantryMatch: {
      title: "Өнімдер бойынша іздеу",
      subtitle: "Үйде бар өнімдерді көрсетіңіз — рецепттер базасынан қазір дайындауға болатын тағамдарды таңдаймыз.",
      haveTitle: "Сізде не бар",
      searchPlaceholder: "Өнім қосу…",
      quickAddTitle: "Жиі қосылатын",
      restrictionsTitle: "Шектеулер",
      generateBtn: "Тағам таңдау",
      emptyHint: "Іздеуді бастау үшін кемінде бірнеше өнім қосыңыз.",
      resultsTitle: "Дайындауға болады",
      noMatches: "Сәйкес тағам табылмады.",
      noMatchesHint: "Көбірек өнім қосып көріңіз немесе кейбір шектеулерді алып тастаңыз.",
      disclaimer: "Бұл 160 рецепттен тұратын база бойынша алгоритмдік іздеу, AI генерациясы емес — көрсетілген өнімдерден нақты не дайындауға болатынын есептейміз.",
      matchScore: (p) => `сәйкестік ${p}%`,
      missingIngredients: (n) => `жетіспейді: ${n}`,
    },
    nutrition: {
      title: "Калория және БЖУ",
      todayTitle: "Бүгін",
      caloriesLabel: "Калория",
      proteinLabel: "Белок",
      fatLabel: "Май",
      carbsLabel: "Көмірсу",
      consumed: "Жеген",
      remaining: "Қалды",
      target: "Мақсат",
      targetsTitle: "Мақсатты көрсеткіштер",
      diaryTitle: "Тамақтану күнделігі",
      addFromRecipe: "Рецепттен қосу",
      emptyMeal: "Әзірге ештеңе қосылмаған",
      removeEntry: "Жою",
      disclaimer: "Калория мен БЖУ тағамның құрамы бойынша есептелген — бұл баға, медициналық қорытынды емес.",
      setTargets: "Мақсаттарды баптау",
      targetCaloriesLabel: "Калория, ккал",
      targetProteinLabel: "Белок, г",
      targetFatLabel: "Май, г",
      targetCarbsLabel: "Көмірсу, г",
      saveTargets: "Сақтау",
      overTarget: "Мақсаттан асты",
    },
    recipeDetail: {
      servings: (n) => `${n} порция`,
      addToMenuBtn: "Мәзірге қосу",
      addToShoppingBtn: "Өнімдерді сатып алу тізіміне қосу",
      addedToShopping: "Сатып алу тізіміне қосылды",
      perServing: "бір порцияға",
      description: (name) => `«${name}» үй рецепті — үнемді мәзірге сыналған нұсқа.`,
    },
  },
  en: {
    common: { back: "Back", next: "Next", loading: "Calculating the most budget-friendly menu…", minutesShort: "min" },
    landing: {
      tagline: "A week's menu and shopping list — built around your budget",
      intro: "a free planner for Almaty. Take a short survey and we'll put together a budget menu, a priced shopping list, and recipes.",
      benefit1Title: "Savings, not just recipes",
      benefit1Text: "We fit the menu to your budget, not the other way around.",
      benefit2Title: "Knows what's in your fridge",
      benefit2Text: "Whatever you already have at home gets used first and skips the shopping list.",
      benefit3Title: "A ready shopping list",
      benefit3Text: "Grouped by store section, priced in tenge, with a \"bought\" checkbox.",
      start: "Get started →",
      continuePrevious: "Continue with previous answers",
    },
    wizard: {
      stepOf: (c, t, title) => `Step ${c} of ${t} · ${title}`,
      finish: "Build my menu",
      stepTitles: STEP_TITLES_EN,
    },
    step1: {
      title: "How many people are in your family?",
      subtitle: "We need this to size portions and the shopping list correctly.",
      adults: "Adults",
      children: "Children",
      noChildren: "No children. Tap \"Add a child\" to account for a child's portion.",
      addChild: "+ Add a child",
      childN: (n) => `Child ${n}`,
      removeChild: "Remove child",
      ageGroups: { "1-3": "1–3 years", "4-10": "4–10 years", "11+": "11+ years" },
    },
    step2: {
      title: "How long should the menu run?",
      subtitle: "The longer the period, the more it pays off to buy grains and frozen food in bulk.",
      presets: { week: "1 week", twoWeeks: "2 weeks", threeWeeks: "3 weeks", month: "1 month" },
      customLabel: "Or set your own length (in days)",
      customPlaceholder: "e.g. 10",
    },
    step3: {
      title: "Which meals should we plan?",
      subtitle: "Pick at least one — we'll build the menu and shopping list around it.",
      warning: "Pick at least one meal to continue.",
    },
    step4: {
      title: "Any allergies?",
      subtitle: "Dishes with these allergens will be excluded from the menu, no exceptions.",
      otherLabel: "Other (search products)",
      otherPlaceholder: "e.g. sesame",
      excludedExtra: "Also excluded:",
      footerNote: "Still check labels when shopping — we only exclude dishes by known allergens, we can't replace the label.",
    },
    step5: {
      title: "What don't you eat?",
      subtitle: "These products won't appear in a single dish on the menu.",
      searchLabel: "Search products",
      searchPlaceholder: "e.g. zucchini",
      alsoExcluded: "Also excluded:",
      common: { mushrooms: "Mushrooms", lamb: "Lamb", fish: "Fish", liver: "Liver", onion: "Onion", milk: "Milk", horse: "Horse meat", eggs: "Eggs" },
    },
    step6: {
      title: "A quick dish survey",
      subtitle: "Mark what you like — those dishes will show up more often. \"Don't eat\" removes a dish entirely.",
      ratings: { love: "Love it", ok: "It's fine", avoid: "Don't eat" },
    },
    step7: {
      title: "What's already at home?",
      subtitle: "These go into the menu first and won't be on the shopping list (or only the missing amount will).",
      searchLabel: "Search for a product",
      searchPlaceholder: "e.g. potatoes",
      levels: { little: "A little left", half: "Half a pack", full: "A full pack" },
    },
    step8: {
      title: "What kitchen equipment do you have?",
      subtitle: "Tap items in the kitchen — we'll only suggest dishes you can actually cook.",
      orChecklist: "Or tick the list instead",
    },
    step9: {
      title: "What's your budget?",
      subtitle: (days) => `Enter the amount for the whole period (${days} days) in tenge.`,
      budgetLabel: "Budget, ₸",
      budgetPlaceholder: "e.g. 25000",
      recommendedMin: (days, amount) => `Recommended minimum for your family over ${days} days — about ${amount} (on the cheapest possible plan).`,
    },
    result: {
      tabMenu: "Menu",
      tabShopping: "Shopping",
      tabSavings: "Savings",
      day: (n) => `Day ${n}`,
      leftoverBadge: "leftovers",
      recipeBtn: "Recipe",
      replaceBtn: "Swap dish",
      sideRecipeBtn: "Side recipe",
      batchPlanTitle: "Cook-ahead plan",
      batchPlanNote: (name, d1, d2) => `Cook "${name}" for 2 days at once — enough for day ${d1} and day ${d2}.`,
      pantrySavingsTitle: "Saved using what's in your fridge",
      pantrySavingsNote: "These products were already at home and skipped the shopping list (or only the shortfall was added).",
      batchSavingsTitle: "Savings from cooking ahead",
      batchSavingsNote: (count) => `${count} meals were cooked for 2 days at once.`,
      costTitle: "Menu cost",
      costTotal: "Total",
      costPerDay: "Per day",
      costPerPerson: "Per person (whole period)",
      printBtn: "🖨 Print / PDF",
      whatsappBtn: "💬 WhatsApp",
      copyBtn: "📋 Copy list",
      regenerateBtn: "🔄 Rebuild menu",
      editAnswersBtn: "✏️ Edit answers",
      priceNote: (date) => `Prices are approximate for Almaty, last updated ${date}.`,
      allergyNote: "Always check product labels when shopping.",
      budgetShortfallTitle: "Budget doesn't cover the whole period",
      budgetShortfallText: (budget, affordableDays, requestedDays, minCost) =>
        `${budget} covers ${affordableDays} day(s) for your family. For ${requestedDays} days you need at least ${minCost}.`,
      budgetShortfallHint: "Below is a menu that fits your budget. You can:",
      shrinkDaysBtn: (days) => `Build a ${days}-day menu (shorten the period)`,
      removeSnacksBtn: "Remove snacks and afternoon tea",
      noMenuTitle: "Budget doesn't cover even one day",
      noMenuText: (budget, requestedDays, minCost, perDay) =>
        `${budget} isn't enough for even 1 day for your family. For ${requestedDays} days, the cheapest possible plan needs at least ${minCost} (≈ ${perDay} per day on average).`,
      noMenuHint: "Try increasing the budget or dropping a meal (e.g. snacks).",
      backToWizard: "Back to the survey",
    },
    shoppingList: {
      alreadyHome: "already at home",
      packagesOf: (count, label) => `${count} pack(s) × ${label}`,
      total: "Total to buy",
      roundingNote: "Amounts are rounded up to whole packages — some may carry over to next week.",
      manualTitle: "Added manually",
      addProductBtn: "+ Add a product",
      searchPlaceholder: "Find a product…",
      removeBtn: "Remove",
      menuTotal: "From the meal plan",
      manualTotal: "Added manually",
      grandTotal: "Total to buy",
    },
    recipe: {
      ingredientsTitle: "Ingredients (for your portion)",
      stepsTitle: "Method",
      tipTitle: "Chef's tip",
      forYourFamily: "for your family",
    },
    share: { shoppingListHeader: "🛒 Shopping list", total: "Total" },
    mealType: { завтрак: "Breakfast", обед: "Lunch", полдник: "Afternoon snack", ужин: "Dinner", перекус: "Snack" },
    category: {
      каша: "porridge", суп: "soup", второе: "main course", гарнир: "side dish", салат: "salad",
      выпечка: "baking", напиток: "drink", закуска: "bite", десерт: "dessert",
    },
    difficulty: { легко: "easy", средне: "medium", сложно: "hard" },
    appliance: {
      "плита_газ": "Gas stove", "плита_электро": "Electric stove", "духовка": "Oven",
      "микроволновка": "Microwave", "мультиварка": "Multicooker", "аэрогриль": "Air fryer",
      "пароварка": "Steamer", "блендер": "Blender", "миксер": "Mixer", "мясорубка": "Meat grinder",
      "тостер": "Toaster", "чайник": "Electric kettle", "сковорода": "Frying pan", "кастрюля": "Pot", "казан": "Kazan (wok-pot)",
    },
    allergen: { gluten: "Gluten", lactose: "Lactose", eggs: "Eggs", fish: "Fish", nuts: "Nuts", honey: "Honey", soy: "Soy" },
    department: {
      "Мясо и рыба": "Meat & fish", "Молочное и яйца": "Dairy & eggs", "Бакалея": "Groceries",
      "Хлеб": "Bread", "Овощи": "Vegetables", "Фрукты": "Fruit",
    },
    tag: { "бюджетное": "budget", "быстрое": "quick", "детское": "kid-friendly", "постное": "meat-free" },
    pwa: {
      updateAvailable: "Update available",
      updateBtn: "Update",
      updateDismiss: "Later",
      installBtn: "Install app",
      iosHintTitle: "Install the app",
      iosHintText: "Tap Share ⬆️ at the bottom of the screen, then choose \"Add to Home Screen\".",
      iosHintDismiss: "Don't show again",
      offline: "No internet — showing saved data",
      updateError: "Couldn't check for updates — the app keeps working on the current version",
      downloadCta: "Download the app",
      genericHintTitle: "Install the app",
      genericHintText: "Open your browser's menu (⋮ or ⋯) and choose \"Install app\" or \"Add to Home Screen\". In Chrome/Edge there's also an install icon right in the address bar.",
      alreadyInstalled: "The app is already installed on this device",
    },
    nav: { home: "Home", menu: "My Menu", pantry: "Match", shopping: "Shopping", recipes: "Recipes", profile: "Profile" },
    profile: {
      title: "Profile",
      family: "Family",
      adultsAndChildren: (adults, children) =>
        children > 0 ? `${adults} adult(s) + ${children} child(ren)` : `${adults} adult(s)`,
      period: (days) => `Period: ${days} days`,
      budget: "Budget",
      editAnswers: "Edit answers",
      language: "Language",
      install: "Install",
      noAnswersYet: "You haven't taken the survey yet.",
      startSurvey: "Take the survey",
      appInfo: "About the app",
      version: (v) => `Version ${v}`,
      lastUpdated: (date) => `Updated: ${date}`,
    },
    recipeLibrary: {
      title: "All recipes",
      searchPlaceholder: "Search a dish or ingredient…",
      noResults: "No results.",
      filtersBtn: "Filters",
      sortBy: "Sort by",
      favorites: "Favorites",
      recent: "Recently viewed",
      popular: "Popular",
      newDishes: "New",
      all: "All",
      filterPrice: "Price",
      filterTime: "Cook time",
      filterCalories: "Calories",
      filterServings: "Servings",
      filterDifficulty: "Difficulty",
      filterDiet: "Diet",
      resetFilters: "Reset",
      applyFilters: "Show",
      resultsCount: (n) => `${n} results`,
    },
    explore: {
      greeting: "Hey there! 👋",
      title: "Discover new recipes",
      searchPlaceholder: "Search a dish or ingredient…",
      filtersBtn: "Filters",
      seeAll: "All recipes",
      popularTitle: "Popular recipes",
      categoriesTitle: "Categories",
    },
    exploreCategory: {
      breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", salads: "Salads", soups: "Soups",
      meat: "Meat", fish: "Fish", desserts: "Desserts", baking: "Baking", quick: "Quick meals",
    },
    recipeCard: {
      minutes: (n) => `${n} min`,
      kcal: (n) => `${n} kcal`,
      ingredients: (n) => `${n} ingredients`,
      addFavorite: "Add to favorites",
      removeFavorite: "Remove from favorites",
      viewRecipe: "View recipe",
    },
    pantryMatch: {
      title: "Match by ingredients",
      subtitle: "Tell us what's at home — we'll find dishes from the recipe base you can actually cook right now.",
      haveTitle: "What you have",
      searchPlaceholder: "Add an ingredient…",
      quickAddTitle: "Often added",
      restrictionsTitle: "Restrictions",
      generateBtn: "Match dishes",
      emptyHint: "Add at least a couple of ingredients to start matching.",
      resultsTitle: "You can cook",
      noMatches: "No matching dishes found.",
      noMatchesHint: "Try adding more ingredients or loosening some restrictions.",
      disclaimer: "This is an algorithmic match against a 160-recipe base, not an AI generation — an honest count of what you can actually make from what you listed.",
      matchScore: (p) => `${p}% match`,
      missingIngredients: (n) => `missing: ${n}`,
    },
    nutrition: {
      title: "Calories & Macros",
      todayTitle: "Today",
      caloriesLabel: "Calories",
      proteinLabel: "Protein",
      fatLabel: "Fat",
      carbsLabel: "Carbs",
      consumed: "Consumed",
      remaining: "Remaining",
      target: "Target",
      targetsTitle: "Targets",
      diaryTitle: "Food diary",
      addFromRecipe: "Add from a recipe",
      emptyMeal: "Nothing added yet",
      removeEntry: "Remove",
      disclaimer: "Calories and macros are calculated from the dish's ingredient data — an estimate, not a medical assessment.",
      setTargets: "Set targets",
      targetCaloriesLabel: "Calories, kcal",
      targetProteinLabel: "Protein, g",
      targetFatLabel: "Fat, g",
      targetCarbsLabel: "Carbs, g",
      saveTargets: "Save",
      overTarget: "Over target",
    },
    recipeDetail: {
      servings: (n) => `${n} serving(s)`,
      addToMenuBtn: "Add to menu",
      addToShoppingBtn: "Add ingredients to shopping list",
      addedToShopping: "Added to shopping list",
      perServing: "per serving",
      description: (name) => `A home recipe for "${name}" — a tried and tested pick for a budget menu.`,
    },
  },
};
