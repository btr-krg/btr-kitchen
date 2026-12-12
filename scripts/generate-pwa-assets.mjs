import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PUBLIC = resolve(ROOT, "public");
const ICONS_DIR = resolve(PUBLIC, "icons");
const SPLASH_DIR = resolve(PUBLIC, "splash");

mkdirSync(ICONS_DIR, { recursive: true });
mkdirSync(SPLASH_DIR, { recursive: true });

const ANY_SVG = readFileSync(resolve(__dirname, "pwa-assets/logo-any.svg"), "utf-8");
const MASKABLE_SVG = readFileSync(resolve(__dirname, "pwa-assets/logo-maskable.svg"), "utf-8");

const ICON_JOBS = [
  { file: "icon-192.png", svg: ANY_SVG, size: 192 },
  { file: "icon-512.png", svg: ANY_SVG, size: 512 },
  { file: "icon-maskable-512.png", svg: MASKABLE_SVG, size: 512 },
  { file: "apple-touch-icon.png", svg: MASKABLE_SVG, size: 180 },
];

// width/height in device px, plus the CSS device-width/device-height + DPR used in the
// apple-touch-startup-image media query (so Safari picks the right splash on load).
const SPLASH_JOBS = [
  { file: "splash-750x1334.png", w: 750, h: 1334, cssW: 375, cssH: 667, dpr: 2 },
  { file: "splash-1125x2436.png", w: 1125, h: 2436, cssW: 375, cssH: 812, dpr: 3 },
  { file: "splash-1170x2532.png", w: 1170, h: 2532, cssW: 390, cssH: 844, dpr: 3 },
  { file: "splash-1179x2556.png", w: 1179, h: 2556, cssW: 393, cssH: 852, dpr: 3 },
  { file: "splash-1284x2778.png", w: 1284, h: 2778, cssW: 428, cssH: 926, dpr: 3 },
  { file: "splash-1290x2796.png", w: 1290, h: 2796, cssW: 430, cssH: 932, dpr: 3 },
];

const BG = "#08080D";

function iconHtml(svg, size) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;width:${size}px;height:${size}px;overflow:hidden;background:transparent;}
    svg{display:block;width:${size}px;height:${size}px;}
  </style></head><body>${svg}</body></html>`;
}

function splashHtml(w, h) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;width:${w}px;height:${h}px;background:${BG};
      display:flex;align-items:center;justify-content:center;}
    .logo{width:${Math.round(w * 0.28)}px;height:${Math.round(w * 0.28)}px;}
  </style></head><body><div class="logo">${ANY_SVG}</div></body></html>`;
}

const browser = await chromium.launch();

for (const job of ICON_JOBS) {
  const page = await browser.newPage({ viewport: { width: job.size, height: job.size }, deviceScaleFactor: 1 });
  await page.setContent(iconHtml(job.svg, job.size));
  await page.screenshot({ path: resolve(ICONS_DIR, job.file), omitBackground: false });
  await page.close();
  console.log("icon:", job.file);
}

for (const job of SPLASH_JOBS) {
  const page = await browser.newPage({ viewport: { width: job.cssW, height: job.cssH }, deviceScaleFactor: job.dpr });
  await page.setContent(splashHtml(job.cssW, job.cssH));
  await page.screenshot({ path: resolve(SPLASH_DIR, job.file) });
  await page.close();
  console.log("splash:", job.file, `(${job.w}x${job.h} @${job.dpr}x)`);
}

await browser.close();

writeFileSync(
  resolve(SPLASH_DIR, "manifest.json"),
  JSON.stringify(SPLASH_JOBS, null, 2),
  "utf-8",
);

console.log("done");
