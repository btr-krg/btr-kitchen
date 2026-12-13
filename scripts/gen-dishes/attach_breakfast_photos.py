import json
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
import data_breakfast

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
DISHES_PATH = os.path.join(ROOT, "src", "data", "dishes.json")

with open(DISHES_PATH, "r", encoding="utf-8") as f:
    dishes = json.load(f)

by_name = {d["name"]: d for d in dishes}

not_found = []
attached = 0
for idx, (name, _ingredients, _tier) in enumerate(data_breakfast.ROWS, start=1):
    dish = by_name.get(name)
    if not dish:
        not_found.append((idx, name))
        continue
    dish["imageUrl"] = f"/dishes/breakfast/{idx}.jpg"
    attached += 1

print(f"Attached photos to {attached}/100 breakfast dishes.")
if not_found:
    print("NOT FOUND:")
    for idx, name in not_found:
        print(f"  #{idx}: {name!r}")

with open(DISHES_PATH, "w", encoding="utf-8") as f:
    json.dump(dishes, f, ensure_ascii=False, indent=2)
    f.write("\n")
