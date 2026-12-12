import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-redesign";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/");
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOT_DIR}/14-desktop-home.png` });

await page.getByRole("button", { name: "Подбор" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/15-desktop-pantry.png` });

await browser.close();
console.log("ERRORS:", JSON.stringify(errors));
console.log("DONE");
