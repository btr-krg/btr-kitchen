import json

TODAY = "2026-12-13"

# (id, name, category, priceUnit, priceKzt, baseUnit, packageAmount, packageLabel,
#  calPer100, proteinPer100, fatPer100, carbsPer100, allergens, rate_mode)
# rate_mode: "per1000" -> pricePerBaseUnit = priceKzt/1000 (bulk кг/л goods)
#            "perpackage" -> pricePerBaseUnit = priceKzt/packageAmount (discrete units: cans, loaves, 10pcs)
ROWS = [
    # Мясо и рыба
    ("govyazhya-pechen", "Говяжья печень", "Мясо и рыба", "кг", 1800, "g", 500, "500 г", 127, 20, 3.7, 5.3, [], "per1000"),
    ("kurinye-bedra", "Куриные бёдра", "Мясо и рыба", "кг", 1450, "g", 1000, "1 кг", 185, 16.8, 13, 0, [], "per1000"),
    ("kurinye-goleni", "Куриные голени", "Мясо и рыба", "кг", 1300, "g", 1000, "1 кг", 158, 19, 8.7, 0, [], "per1000"),
    ("kurinye-krylya", "Куриные крылья", "Мясо и рыба", "кг", 1550, "g", 1000, "1 кг", 186, 17.5, 12.3, 0, [], "per1000"),
    ("kurinye-serdechki", "Куриные сердечки", "Мясо и рыба", "кг", 1650, "g", 500, "500 г", 158, 15.8, 10.3, 0.8, [], "per1000"),
    ("kurinye-zheludki", "Куриные желудки", "Мясо и рыба", "кг", 1050, "g", 500, "500 г", 113, 18.2, 2.9, 1.3, [], "per1000"),
    ("govyazhii-yazyk", "Говяжий язык", "Мясо и рыба", "кг", 3600, "g", 1000, "1 кг", 173, 16, 12.1, 0, [], "per1000"),
    ("govyazhee-serdtse", "Говяжье сердце", "Мясо и рыба", "кг", 1850, "g", 1000, "1 кг", 96, 15, 3, 0, [], "per1000"),
    ("kazy", "Казы (конская колбаса)", "Мясо и рыба", "кг", 5600, "g", 500, "500 г", 450, 12, 43, 0.5, [], "per1000"),
    ("utka-tushka", "Утка (тушка)", "Мясо и рыба", "кг", 2250, "g", 1800, "1.8 кг", 211, 17.6, 15.2, 0, [], "per1000"),
    ("file-indeiki", "Филе индейки", "Мясо и рыба", "кг", 2650, "g", 1000, "1 кг", 113, 21.6, 2.2, 0.3, [], "per1000"),
    ("gorbusha-file-zamorozhennoe", "Горбуша, филе замороженное", "Мясо и рыба", "кг", 2850, "g", 800, "800 г", 142, 20.5, 6.5, 0, ["fish"], "per1000"),
    ("skumbriya-zamorozhennaya", "Скумбрия свежемороженая", "Мясо и рыба", "кг", 1550, "g", 1000, "1 кг", 191, 18, 13.2, 0, ["fish"], "per1000"),
    ("hek-tushka-zamorozhennaya", "Хек, тушка замороженная", "Мясо и рыба", "кг", 1750, "g", 1000, "1 кг", 86, 16.6, 2.2, 0, ["fish"], "per1000"),
    ("forel", "Форель", "Мясо и рыба", "кг", 4600, "g", 1000, "1 кг", 119, 20, 4, 0, ["fish"], "per1000"),
    ("gorbusha-konservirovannaya", "Горбуша консервированная", "Мясо и рыба", "банка", 720, "g", 250, "250 г", 140, 20, 5.8, 0, ["fish"], "perpackage"),
    ("saira-konservirovannaya", "Сайра консервированная", "Мясо и рыба", "банка", 680, "g", 250, "250 г", 280, 18, 23, 0, ["fish"], "perpackage"),
    ("sardina-konservirovannaya", "Сардина консервированная", "Мясо и рыба", "банка", 620, "g", 240, "240 г", 208, 19, 14, 0, ["fish"], "perpackage"),
    ("tunets-konservirovannyi", "Тунец консервированный", "Мясо и рыба", "банка", 950, "g", 185, "185 г", 116, 25, 1, 0, ["fish"], "perpackage"),
    ("shproty-konservirovannye", "Шпроты консервированные", "Мясо и рыба", "банка", 780, "g", 190, "190 г", 363, 17, 32, 0.4, ["fish"], "perpackage"),
    ("pechen-treski-konservirovannaya", "Печень трески консервированная", "Мясо и рыба", "банка", 1450, "g", 190, "190 г", 613, 4.2, 65.7, 0, ["fish"], "perpackage"),
    ("vetchina", "Ветчина", "Мясо и рыба", "кг", 2850, "g", 300, "300 г", 180, 16, 12, 1.5, [], "per1000"),
    ("kolbasa-varenaya", "Колбаса варёная", "Мясо и рыба", "кг", 2250, "g", 500, "500 г", 257, 12, 22.8, 1.5, [], "per1000"),
    ("kolbaski-ohotnichi", "Колбаски охотничьи", "Мясо и рыба", "кг", 2450, "g", 400, "400 г", 320, 15, 28, 1, [], "per1000"),
    ("grudinka-vareno-kopchenaya", "Грудинка варёно-копчёная", "Мясо и рыба", "кг", 2650, "g", 400, "400 г", 400, 11, 38, 0.5, [], "per1000"),
    ("kalmary", "Кальмары (тушки)", "Мясо и рыба", "кг", 3300, "g", 500, "500 г", 92, 18, 2.2, 2, [], "per1000"),
    # Овощи
    ("tsvetnaya-kapusta-zamorozhennaya", "Цветная капуста замороженная", "Овощи", "кг", 950, "g", 400, "400 г", 25, 1.9, 0.3, 4.2, [], "per1000"),
    ("pekinskaya-kapusta", "Пекинская капуста", "Овощи", "кг", 450, "g", 1000, "1 кг", 16, 1.2, 0.2, 2.2, [], "per1000"),
    ("kvashenaya-kapusta", "Квашеная капуста", "Овощи", "кг", 550, "g", 500, "500 г", 19, 1.8, 0.1, 3, [], "per1000"),
    ("redka", "Редька", "Овощи", "кг", 380, "g", 500, "500 г", 36, 1.9, 0.2, 6.7, [], "per1000"),
    ("schavel", "Щавель", "Овощи", "кг", 1300, "g", 200, "200 г", 22, 2, 0.5, 2.9, [], "per1000"),
    ("strucovaya-fasol-zamorozhennaya", "Стручковая фасоль замороженная", "Овощи", "кг", 1150, "g", 400, "400 г", 31, 2, 0.2, 5.2, [], "per1000"),
    ("shampinony-marinovannye", "Шампиньоны маринованные", "Овощи", "банка", 850, "g", 300, "300 г", 20, 2.5, 0.3, 1.5, [], "perpackage"),
    ("maslinyi", "Маслины", "Овощи", "банка", 820, "g", 280, "280 г", 115, 1, 11, 6, [], "perpackage"),
    ("morskaya-kapusta-marinovannaya", "Морская капуста маринованная", "Овощи", "упак", 650, "g", 200, "200 г", 54, 0.8, 0.2, 10, [], "perpackage"),
    # Молочное и яйца
    ("slivki", "Сливки 20%", "Молочное и яйца", "упак", 850, "ml", 400, "400 мл", 205, 2.8, 20, 4, ["lactose"], "perpackage"),
    ("tvorozhnyi-syr", "Творожный сыр", "Молочное и яйца", "упак", 1350, "g", 200, "200 г", 240, 6, 23, 3.5, ["lactose"], "perpackage"),
    ("brynza", "Брынза / фетакса", "Молочное и яйца", "кг", 2850, "g", 300, "300 г", 260, 17.9, 20.1, 0, ["lactose"], "per1000"),
    ("plavlenyi-syrok", "Плавленый сырок", "Молочное и яйца", "упак", 850, "g", 400, "400 г", 260, 11, 22, 3.5, ["lactose"], "perpackage"),
    ("sgushchennoe-moloko", "Сгущённое молоко", "Молочное и яйца", "банка", 780, "g", 380, "380 г", 320, 7.2, 8.5, 54, ["lactose"], "perpackage"),
    # Бакалея
    ("kukuruznaya-krupa", "Кукурузная крупа / мука", "Бакалея", "кг", 420, "g", 800, "800 г", 337, 7, 1.2, 75, [], "per1000"),
    ("yachnevaya-krupa", "Ячневая крупа", "Бакалея", "кг", 360, "g", 800, "800 г", 324, 10, 1.3, 71.7, ["gluten"], "per1000"),
    ("lapsha-funchoza", "Лапша фунчоза", "Бакалея", "кг", 1850, "g", 300, "300 г", 320, 0.2, 0.2, 83, [], "per1000"),
    ("lapsha-udon", "Лапша пшеничная (удон/кукси)", "Бакалея", "кг", 950, "g", 400, "400 г", 300, 9, 1.5, 62, ["gluten"], "per1000"),
    ("testo-sloenoe-gotovoe", "Тесто слоёное готовое", "Бакалея", "упак", 1200, "g", 500, "500 г", 320, 6, 18, 33, ["gluten"], "perpackage"),
    ("pechenie-pesochnoe", "Печенье песочное готовое", "Бакалея", "упак", 1100, "g", 400, "400 г", 440, 6.5, 18, 65, ["gluten"], "perpackage"),
    ("suhariki-gotovye", "Сухарики готовые", "Бакалея", "упак", 650, "g", 100, "100 г", 420, 10, 15, 60, ["gluten"], "perpackage"),
    ("kunzhut", "Кунжут", "Бакалея", "кг", 3200, "g", 100, "100 г", 565, 17.7, 48, 23, [], "per1000"),
    ("mak", "Мак пищевой", "Бакалея", "кг", 4800, "g", 100, "100 г", 525, 18, 41.6, 14.5, [], "per1000"),
    ("semechki-ochishchennye", "Семечки подсолнечника очищенные", "Бакалея", "кг", 1900, "g", 300, "300 г", 601, 20.7, 52.9, 10.5, [], "per1000"),
    ("shokolad", "Шоколад (плитка)", "Бакалея", "упак", 950, "g", 100, "100 г", 546, 5.5, 32, 56, ["lactose"], "perpackage"),
    ("gorchitsa", "Горчица", "Бакалея", "упак", 650, "g", 200, "200 г", 162, 5.7, 11, 7.8, [], "perpackage"),
    ("zira", "Зира", "Бакалея", "кг", 6500, "g", 50, "50 г", 375, 17.8, 22.3, 44.2, [], "per1000"),
    ("imbir-svezhii", "Имбирь свежий", "Бакалея", "кг", 2600, "g", 150, "150 г", 80, 1.8, 0.8, 15.8, [], "per1000"),
    # Фрукты
    ("apelsiny", "Апельсины", "Фрукты", "кг", 750, "g", 1000, "1 кг", 47, 0.9, 0.2, 10.3, [], "per1000"),
    ("granat", "Гранат", "Фрукты", "кг", 1600, "g", 300, "300 г", 72, 0.7, 0.6, 14.5, [], "per1000"),
    # Хлеб
    ("baton", "Батон", "Хлеб", "шт", 230, "g", 400, "400 г", 262, 7.5, 2.9, 51.4, ["gluten"], "perpackage"),
    ("hleb-rzhanoi", "Хлеб ржаной / бородинский", "Хлеб", "шт", 260, "g", 500, "500 г", 208, 6.6, 1.2, 40.7, ["gluten"], "perpackage"),
]

out = []
for (pid, name, cat, priceUnit, priceKzt, baseUnit, packageAmount, packageLabel,
     cal100, prot100, fat100, carb100, allergens, rate_mode) in ROWS:
    if rate_mode == "per1000":
        pricePerBaseUnit = round(priceKzt / 1000, 4)
    else:
        pricePerBaseUnit = round(priceKzt / packageAmount, 4)
    # nutrition is always per-base-unit = per100 / 100 (g/ml) regardless of pricing convention
    out.append({
        "id": pid,
        "name": name,
        "category": cat,
        "priceUnit": priceUnit,
        "priceKzt": priceKzt,
        "baseUnit": baseUnit,
        "pricePerBaseUnit": pricePerBaseUnit,
        "packageAmount": packageAmount,
        "packageLabel": packageLabel,
        "caloriesPer100": cal100,
        "caloriesPerBaseUnit": round(cal100 / 100, 4),
        "proteinPer100": prot100,
        "fatPer100": fat100,
        "carbsPer100": carb100,
        "proteinPerBaseUnit": round(prot100 / 100, 4),
        "fatPerBaseUnit": round(fat100 / 100, 4),
        "carbsPerBaseUnit": round(carb100 / 100, 4),
        "allergens": allergens,
        "estimated": True,
        "updated": TODAY,
    })

with open("src/data/products.json", "r", encoding="utf-8") as f:
    existing = json.load(f)

existing_ids = {p["id"] for p in existing}
dupes = [p["id"] for p in out if p["id"] in existing_ids]
if dupes:
    raise SystemExit(f"Duplicate ids: {dupes}")

existing.extend(out)
with open("src/data/products.json", "w", encoding="utf-8") as f:
    json.dump(existing, f, ensure_ascii=False, indent=2)
    f.write("\n")

print(f"Added {len(out)} new products. Total now: {len(existing)}")
