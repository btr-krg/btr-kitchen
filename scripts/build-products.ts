import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Allergen, BaseUnit, Product } from "../src/data/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

interface RawRow {
  category: string;
  product: string;
  unit: string;
  price_kzt: number;
  price_type: string;
  updated: string;
}

function parseCsv(text: string): RawRow[] {
  const lines = text.replace(/\r\n/g, "\n").trim().split("\n");
  const rows: RawRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const fields = splitCsvLine(lines[i]);
    if (fields.length < 6) continue;
    rows.push({
      category: fields[0],
      product: fields[1],
      unit: fields[2],
      price_kzt: Number(fields[3]),
      price_type: fields[4],
      updated: fields[5],
    });
  }
  return rows;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function slugify(name: string): string {
  const translit: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
    я: "ya",
  };
  const base = name
    .toLowerCase()
    .split("")
    .map((c) => translit[c] ?? c)
    .join("");
  return base
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

// unitsPerPackage: how many base-units (g/ml/pcs) the priceKzt actually buys.
function parsePriceUnit(unit: string): { baseUnit: BaseUnit; unitsPerPackage: number } {
  const u = unit.trim();
  if (u === "кг") return { baseUnit: "g", unitsPerPackage: 1000 };
  if (u === "л") return { baseUnit: "ml", unitsPerPackage: 1000 };
  if (u === "пучок" || u === "уп" || u === "шт") return { baseUnit: "pcs", unitsPerPackage: 1 };
  const match = u.match(/^(\d+)\s*шт$/);
  if (match) return { baseUnit: "pcs", unitsPerPackage: Number(match[1]) };
  throw new Error(`Unknown unit "${unit}"`);
}

// Typical real-world shopping package, expressed in the product's baseUnit.
const PACKAGE_AMOUNT: Record<string, number> = {
  "Говядина на кости": 700, "Говядина без кости": 500, "Конина": 500,
  "Баранина": 500, "Курица (тушка)": 1500, "Курица (части, окорочка)": 1000,
  "Фарш мясной": 500, "Рыба речная (лещ, карп, судак)": 800,
  "Куриное филе": 500, "Фарш куриный": 500, "Фарш индейки": 500,
  "Сосиски": 400, "Минтай, филе замороженное": 800,
  "Молоко": 1000, "Кефир 2–3%": 1000, "Сметана": 400, "Творог 5–9%": 400,
  "Сыр": 300, "Масло сливочное": 200, "Яйца 1 категории": 10,
  "Рис": 900, "Гречка": 900, "Мука 1 сорта": 2000, "Макароны (рожки)": 450,
  "Сахар": 1000, "Соль": 1000, "Масло подсолнечное": 1000, "Чай чёрный": 100,
  "Овсяные хлопья": 500, "Спагетти": 450, "Лапша для лагмана": 500,
  "Томатная паста": 200, "Мёд": 350, "Соевый соус": 150, "Майонез": 350,
  "Хлеб из муки 1 сорта": 500, "Лаваш": 1,
  "Картофель": 2000, "Лук": 1000, "Морковь": 1000, "Капуста белокочанная": 2000,
  "Огурцы": 500, "Помидоры": 500, "Свёкла": 1000, "Тыква": 1500, "Кабачки": 500,
  "Перец болгарский": 300, "Чеснок": 100, "Шампиньоны": 400,
  "Брокколи замороженная": 400, "Зелень": 1,
  "Яблоки": 1000, "Бананы": 1000, "Груши": 1000, "Лимоны": 500,
  "Печень куриная": 500, "Сельдь солёная": 500, "Крабовые палочки": 200,
  "Йогурт натуральный": 400,
  "Пшено": 800, "Перловка": 800, "Манка": 700, "Булгур": 450,
  "Чечевица": 450, "Горох сухой": 450, "Фасоль сухая": 450, "Нут": 450,
  "Фасоль консервированная": 400, "Кукуруза консервированная": 340,
  "Горошек консервированный": 400, "Огурцы солёные": 500,
  "Дрожжи сухие": 100, "Разрыхлитель": 50, "Сода пищевая": 100,
  "Крахмал кукурузный": 200, "Ванильный сахар": 10, "Желатин": 20,
  "Кетчуп": 350, "Уксус 9%": 500, "Лимонная кислота": 25,
  "Панировочные сухари": 200, "Специи сухие (набор)": 20,
  "Курага": 200, "Изюм": 200, "Орехи грецкие": 150, "Кофе растворимый": 95,
  "Какао порошок": 100, "Варенье": 400,
  "Баклажаны": 500, "Редис": 300, "Ягоды замороженные": 400,
};

const CALORIES: Record<string, number> = {
  "Говядина на кости": 187, "Говядина без кости": 250, "Конина": 143,
  "Баранина": 203, "Курица (тушка)": 190, "Курица (части, окорочка)": 185,
  "Фарш мясной": 240, "Рыба речная (лещ, карп, судак)": 115,
  "Куриное филе": 110, "Фарш куриный": 143, "Фарш индейки": 148,
  "Сосиски": 260, "Минтай, филе замороженное": 72,
  "Молоко": 60, "Кефир 2–3%": 50, "Сметана": 200, "Творог 5–9%": 121,
  "Сыр": 350, "Масло сливочное": 717, "Яйца 1 категории": 155,
  "Рис": 344, "Гречка": 343, "Мука 1 сорта": 334, "Макароны (рожки)": 337,
  "Сахар": 387, "Соль": 0, "Масло подсолнечное": 884, "Чай чёрный": 1,
  "Овсяные хлопья": 342, "Спагетти": 337, "Лапша для лагмана": 330,
  "Томатная паста": 82, "Мёд": 304, "Соевый соус": 53, "Майонез": 627,
  "Хлеб из муки 1 сорта": 250, "Лаваш": 277,
  "Картофель": 77, "Лук": 40, "Морковь": 41, "Капуста белокочанная": 27,
  "Огурцы": 15, "Помидоры": 20, "Свёкла": 43, "Тыква": 26, "Кабачки": 24,
  "Перец болгарский": 27, "Чеснок": 149, "Шампиньоны": 22,
  "Брокколи замороженная": 34, "Зелень": 30,
  "Яблоки": 52, "Бананы": 89, "Груши": 47, "Лимоны": 29,
  "Печень куриная": 140, "Сельдь солёная": 190, "Крабовые палочки": 95,
  "Йогурт натуральный": 60,
  "Пшено": 348, "Перловка": 320, "Манка": 328, "Булгур": 342,
  "Чечевица": 295, "Горох сухой": 298, "Фасоль сухая": 298, "Нут": 364,
  "Фасоль консервированная": 99, "Кукуруза консервированная": 76,
  "Горошек консервированный": 55, "Огурцы солёные": 11,
  "Дрожжи сухие": 105, "Разрыхлитель": 0, "Сода пищевая": 0,
  "Крахмал кукурузный": 381, "Ванильный сахар": 387, "Желатин": 335,
  "Кетчуп": 100, "Уксус 9%": 11, "Лимонная кислота": 0,
  "Панировочные сухари": 347, "Специи сухие (набор)": 250,
  "Курага": 215, "Изюм": 299, "Орехи грецкие": 654, "Кофе растворимый": 94,
  "Какао порошок": 228, "Варенье": 265,
  "Баклажаны": 25, "Редис": 16, "Ягоды замороженные": 40,
};

// Grams of [protein, fat, carbs] per 100g (or 100ml) of raw product — standard
// nutrition-label values, independent of the calorie figures above (both are
// real-world estimates; they won't recompute to an identical kcal to the gram).
const MACROS: Record<string, [number, number, number]> = {
  "Говядина на кости": [18, 16, 0], "Говядина без кости": [19, 13, 0], "Конина": [20, 7, 0],
  "Баранина": [16, 17, 0], "Курица (тушка)": [18, 14, 0], "Курица (части, окорочка)": [17, 15, 0],
  "Фарш мясной": [17, 18, 0], "Рыба речная (лещ, карп, судак)": [18, 4, 0],
  "Куриное филе": [23, 2, 0], "Фарш куриный": [17, 9, 0], "Фарш индейки": [17, 10, 0],
  "Сосиски": [11, 23, 3], "Минтай, филе замороженное": [16, 0.9, 0],
  "Молоко": [2.9, 3.2, 4.7], "Кефир 2–3%": [2.9, 2.5, 4], "Сметана": [2.5, 20, 3.2], "Творог 5–9%": [16, 7, 2],
  "Сыр": [24, 28, 1], "Масло сливочное": [0.6, 78, 0.5], "Яйца 1 категории": [12.7, 10.9, 0.7],
  "Рис": [7, 0.6, 78], "Гречка": [12.6, 3.3, 62], "Мука 1 сорта": [10.3, 1.1, 73], "Макароны (рожки)": [10.4, 1.3, 71],
  "Сахар": [0, 0, 99.8], "Соль": [0, 0, 0], "Масло подсолнечное": [0, 99.9, 0], "Чай чёрный": [0, 0, 0],
  "Овсяные хлопья": [12, 6.1, 59], "Спагетти": [10.4, 1.3, 71], "Лапша для лагмана": [11, 1.2, 70],
  "Томатная паста": [4.3, 0.5, 19], "Мёд": [0.3, 0, 80], "Соевый соус": [6, 0, 6], "Майонез": [1, 67, 3],
  "Хлеб из муки 1 сорта": [7.6, 2.4, 49.5], "Лаваш": [9, 1, 53],
  "Картофель": [2, 0.1, 16.3], "Лук": [1.4, 0, 9], "Морковь": [1.3, 0.1, 7], "Капуста белокочанная": [1.8, 0.1, 4.7],
  "Огурцы": [0.8, 0.1, 2.5], "Помидоры": [0.9, 0.2, 3.7], "Свёкла": [1.5, 0.1, 8.8], "Тыква": [1, 0.1, 4.4],
  "Кабачки": [0.6, 0.3, 4.6], "Перец болгарский": [1.3, 0, 5.3], "Чеснок": [6.5, 0.5, 29.9], "Шампиньоны": [4.3, 1, 0.1],
  "Брокколи замороженная": [2.8, 0.4, 4], "Зелень": [2.6, 0.4, 4],
  "Яблоки": [0.4, 0.4, 9.8], "Бананы": [1.5, 0.2, 21], "Груши": [0.4, 0.3, 10.3], "Лимоны": [0.9, 0.1, 3],
  "Печень куриная": [20, 6, 1], "Сельдь солёная": [17, 14, 0], "Крабовые палочки": [7, 1, 14],
  "Йогурт натуральный": [3.5, 3, 4.5],
  "Пшено": [11.5, 3.3, 66], "Перловка": [9.3, 1.1, 66], "Манка": [10.3, 1, 70], "Булгур": [12.3, 1.3, 63],
  "Чечевица": [24, 1.5, 46], "Горох сухой": [23, 1.6, 49], "Фасоль сухая": [21, 2, 47], "Нут": [19, 6, 61],
  "Фасоль консервированная": [7, 0.5, 15], "Кукуруза консервированная": [3, 0.8, 15],
  "Горошек консервированный": [5, 0.4, 10], "Огурцы солёные": [0.8, 0.1, 1.6],
  "Дрожжи сухие": [36, 7, 33], "Разрыхлитель": [0, 0, 30], "Сода пищевая": [0, 0, 0],
  "Крахмал кукурузный": [0.3, 0.1, 91], "Ванильный сахар": [0, 0, 99], "Желатин": [87, 0.1, 0.4],
  "Кетчуп": [1.2, 0.2, 26], "Уксус 9%": [0, 0, 0.3], "Лимонная кислота": [0, 0, 0],
  "Панировочные сухари": [11, 5, 72], "Специи сухие (набор)": [10, 8, 40],
  "Курага": [5.2, 0.3, 51], "Изюм": [3, 0.5, 70], "Орехи грецкие": [15, 65, 14], "Кофе растворимый": [15, 3.6, 7],
  "Какао порошок": [24, 15, 10], "Варенье": [0.3, 0.2, 68],
  "Баклажаны": [1.2, 0.1, 4.5], "Редис": [1.2, 0.1, 3.4], "Ягоды замороженные": [0.8, 0.3, 8],
};

// Average edible weight of a single piece/bunch, for products priced and
// used by count (baseUnit "pcs"). Used only to convert caloriesPer100 into
// a per-piece calorie figure.
const PCS_WEIGHT_G: Record<string, number> = {
  "Яйца 1 категории": 55,
  "Лаваш": 150,
  "Зелень": 40,
};

const ALLERGENS: Record<string, Allergen[]> = {
  "Мука 1 сорта": ["gluten"], "Макароны (рожки)": ["gluten"],
  "Спагетти": ["gluten"], "Лапша для лагмана": ["gluten"],
  "Хлеб из муки 1 сорта": ["gluten"], "Лаваш": ["gluten"],
  "Овсяные хлопья": ["gluten"], "Панировочные сухари": ["gluten"],
  "Соевый соус": ["soy", "gluten"], "Булгур": ["gluten"], "Манка": ["gluten"],
  "Молоко": ["lactose"], "Кефир 2–3%": ["lactose"], "Сметана": ["lactose"],
  "Творог 5–9%": ["lactose"], "Сыр": ["lactose"], "Масло сливочное": ["lactose"],
  "Йогурт натуральный": ["lactose"],
  "Яйца 1 категории": ["eggs"], "Майонез": ["eggs"],
  "Рыба речная (лещ, карп, судак)": ["fish"], "Минтай, филе замороженное": ["fish"],
  "Сельдь солёная": ["fish"], "Крабовые палочки": ["fish"],
  "Орехи грецкие": ["nuts"],
  "Мёд": ["honey"],
};

function run() {
  const base = parseCsv(readFileSync(resolve(ROOT, "data/prices.csv"), "utf-8"));
  const extra = parseCsv(readFileSync(resolve(ROOT, "data/extra-products.csv"), "utf-8"));
  const rows = [...base, ...extra];

  const products: Product[] = rows.map((row) => {
    const { baseUnit, unitsPerPackage } = parsePriceUnit(row.unit);
    const pricePerBaseUnit = row.price_kzt / unitsPerPackage;
    const packageAmount = PACKAGE_AMOUNT[row.product];
    if (packageAmount === undefined) {
      throw new Error(`Missing package amount for "${row.product}"`);
    }
    const caloriesPer100 = CALORIES[row.product];
    if (caloriesPer100 === undefined) {
      throw new Error(`Missing calories for "${row.product}"`);
    }
    const pcsWeight = PCS_WEIGHT_G[row.product] ?? 50;
    const caloriesPerBaseUnit =
      baseUnit === "pcs" ? (caloriesPer100 / 100) * pcsWeight : caloriesPer100 / 100;

    const macros = MACROS[row.product];
    if (!macros) {
      throw new Error(`Missing macros for "${row.product}"`);
    }
    const [proteinPer100, fatPer100, carbsPer100] = macros;
    const perBaseUnitFactor = baseUnit === "pcs" ? pcsWeight / 100 : 1 / 100;
    const proteinPerBaseUnit = proteinPer100 * perBaseUnitFactor;
    const fatPerBaseUnit = fatPer100 * perBaseUnitFactor;
    const carbsPerBaseUnit = carbsPer100 * perBaseUnitFactor;

    const packageLabel =
      baseUnit === "g"
        ? packageAmount >= 1000 ? `${packageAmount / 1000} кг` : `${packageAmount} г`
        : baseUnit === "ml"
          ? packageAmount >= 1000 ? `${packageAmount / 1000} л` : `${packageAmount} мл`
          : `${packageAmount} шт`;

    const product: Product = {
      id: slugify(row.product),
      name: row.product,
      category: row.category,
      priceUnit: row.unit,
      priceKzt: row.price_kzt,
      baseUnit,
      pricePerBaseUnit,
      packageAmount,
      packageLabel,
      caloriesPer100,
      caloriesPerBaseUnit,
      proteinPer100,
      fatPer100,
      carbsPer100,
      proteinPerBaseUnit,
      fatPerBaseUnit,
      carbsPerBaseUnit,
      allergens: ALLERGENS[row.product] ?? [],
      estimated: row.price_type.includes("оценка"),
      updated: row.updated,
    };
    return product;
  });

  const ids = new Set<string>();
  for (const p of products) {
    if (ids.has(p.id)) throw new Error(`Duplicate product id: ${p.id}`);
    ids.add(p.id);
  }

  const outPath = resolve(ROOT, "src/data/products.json");
  writeFileSync(outPath, JSON.stringify(products, null, 2) + "\n", "utf-8");
  console.log(`Wrote ${products.length} products to ${outPath}`);
}

run();
