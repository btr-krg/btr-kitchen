import json
import sys
import os
import importlib

# Usage: python3 attach_photos.py <category_key> <data_module_name> <public_dir_name>
# e.g.:  python3 attach_photos.py breakfast data_breakfast breakfast
#        python3 attach_photos.py lunch data_lunch lunch

category_key, data_module_name, public_dir = sys.argv[1], sys.argv[2], sys.argv[3]

sys.path.insert(0, os.path.dirname(__file__))
data_module = importlib.import_module(data_module_name)

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
DISHES_PATH = os.path.join(ROOT, "src", "data", "dishes.json")

with open(DISHES_PATH, "r", encoding="utf-8") as f:
    dishes = json.load(f)

by_name = {d["name"]: d for d in dishes}

not_found = []
attached = 0
for idx, (name, _ingredients, _tier) in enumerate(data_module.ROWS, start=1):
    dish = by_name.get(name)
    if not dish:
        not_found.append((idx, name))
        continue
    dish["imageUrl"] = f"/dishes/{public_dir}/{idx}.jpg"
    attached += 1

print(f"Attached photos to {attached}/{len(data_module.ROWS)} {category_key} dishes.")
if not_found:
    print("NOT FOUND:")
    for idx, name in not_found:
        print(f"  #{idx}: {name!r}")

with open(DISHES_PATH, "w", encoding="utf-8") as f:
    json.dump(dishes, f, ensure_ascii=False, indent=2)
    f.write("\n")
