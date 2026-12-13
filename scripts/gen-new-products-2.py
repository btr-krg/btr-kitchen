import json

TODAY = "2026-12-13"

ROWS = [
    ("chernosliv", "Чернослив", "Бакалея", "кг", 2600, "g", 200, "200 г", 240, 2.3, 0.7, 58, [], "per1000"),
    ("kokosovaya-struzhka", "Кокосовая стружка", "Бакалея", "упак", 950, "g", 100, "100 г", 660, 6.9, 64.5, 23, [], "perpackage"),
]

out = []
for (pid, name, cat, priceUnit, priceKzt, baseUnit, packageAmount, packageLabel,
     cal100, prot100, fat100, carb100, allergens, rate_mode) in ROWS:
    if rate_mode == "per1000":
        pricePerBaseUnit = round(priceKzt / 1000, 4)
    else:
        pricePerBaseUnit = round(priceKzt / packageAmount, 4)
    out.append({
        "id": pid, "name": name, "category": cat, "priceUnit": priceUnit, "priceKzt": priceKzt,
        "baseUnit": baseUnit, "pricePerBaseUnit": pricePerBaseUnit, "packageAmount": packageAmount,
        "packageLabel": packageLabel, "caloriesPer100": cal100, "caloriesPerBaseUnit": round(cal100 / 100, 4),
        "proteinPer100": prot100, "fatPer100": fat100, "carbsPer100": carb100,
        "proteinPerBaseUnit": round(prot100 / 100, 4), "fatPerBaseUnit": round(fat100 / 100, 4),
        "carbsPerBaseUnit": round(carb100 / 100, 4), "allergens": allergens, "estimated": True, "updated": TODAY,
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
