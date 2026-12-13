import subprocess
import os
import sys

SRC = sys.argv[1]
DST = sys.argv[2]
MAX_DIM = 900
QUALITY = 80

os.makedirs(DST, exist_ok=True)

def get_dims(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
                          capture_output=True, text=True).stdout
    w = h = None
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("pixelWidth:"):
            w = int(line.split(":")[1].strip())
        elif line.startswith("pixelHeight:"):
            h = int(line.split(":")[1].strip())
    return w, h

count = 0
for f in sorted(os.listdir(SRC)):
    if f == ".DS_Store":
        continue
    name = f.rsplit(".", 1)[0].strip()
    num = int(name)
    src_path = os.path.join(SRC, f)
    dst_path = os.path.join(DST, f"{num}.jpg")
    w, h = get_dims(src_path)
    cmd = ["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(QUALITY)]
    if w and h and max(w, h) > MAX_DIM:
        cmd += ["--resampleHeightWidthMax", str(MAX_DIM)]
    cmd += [src_path, "--out", dst_path]
    subprocess.run(cmd, capture_output=True, text=True)
    count += 1

print(f"Converted {count} images into {DST}")
