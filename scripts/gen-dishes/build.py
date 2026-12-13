import json
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

import engine
import data_breakfast, data_lunch, data_dinner, data_salads, data_soups
import data_meat, data_fish, data_desserts, data_baking, data_quick

SOURCES = [
    ("breakfast", data_breakfast.ROWS),
    ("lunch", data_lunch.ROWS),
    ("dinner", data_dinner.ROWS),
    ("salads", data_salads.ROWS),
    ("soups", data_soups.ROWS),
    ("meat", data_meat.ROWS),
    ("fish", data_fish.ROWS),
    ("desserts", data_desserts.ROWS),
    ("baking", data_baking.ROWS),
    ("quick", data_quick.ROWS),
]

used_ids = set()
dishes_by_name = {}
order = []
no_ingredient_rows = []

for source_key, rows in SOURCES:
    classifier = engine.CLASSIFIERS[source_key]
    for name, ingredients_text, tier in rows:
        technique = engine.detect_technique(name)
        category, meal_types = classifier(name, technique)
        ingredients = engine.map_ingredients(ingredients_text)
        if len(ingredients) < 2:
            no_ingredient_rows.append((source_key, name, ingredients_text, ingredients))

        if name in dishes_by_name:
            existing = dishes_by_name[name]
            for mt in meal_types:
                if mt not in existing["mealTypes"]:
                    existing["mealTypes"].append(mt)
            continue

        fields = engine.build_dish_fields(name, technique, tier, source_key)
        dish_id = engine.unique_id(engine.slugify(name), used_ids)
        dish = {
            "id": dish_id,
            "name": name,
            "mealTypes": meal_types,
            "category": category,
            "ingredients": ingredients,
            **fields,
        }
        # reorder keys to match existing schema convention
        dish = {
            "id": dish["id"],
            "name": dish["name"],
            "mealTypes": dish["mealTypes"],
            "category": dish["category"],
            "ingredients": dish["ingredients"],
            "appliances": dish["appliances"],
            "applianceAlternatives": dish["applianceAlternatives"],
            "cookTimeMin": dish["cookTimeMin"],
            "difficulty": dish["difficulty"],
            "fridgeLifeDays": dish["fridgeLifeDays"],
            "batchCookable": dish["batchCookable"],
            "steps": dish["steps"],
            "tips": dish["tips"],
            "tags": dish["tags"],
        }
        if not dish["applianceAlternatives"]:
            del dish["applianceAlternatives"]
        dishes_by_name[name] = dish
        order.append(name)

final_dishes = [dishes_by_name[n] for n in order]

print(f"Total source rows: {sum(len(r) for _, r in SOURCES)}")
print(f"Total unique dishes after name-merge: {len(final_dishes)}")
print(f"Rows with <2 mapped ingredients: {len(no_ingredient_rows)}")
for src, name, text, ing in no_ingredient_rows[:30]:
    print(f"  [{src}] {name!r} <- {text!r} => {ing}")

with open(os.path.join(os.path.dirname(__file__), "..", "..", "src", "data", "dishes.json"), "w", encoding="utf-8") as f:
    json.dump(final_dishes, f, ensure_ascii=False, indent=2)
    f.write("\n")

print("Wrote src/data/dishes.json")
