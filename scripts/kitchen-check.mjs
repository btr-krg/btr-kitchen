import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-kitchen";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:5183/");
await page.waitForTimeout(200);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(150);
for (let i = 0; i < 7; i++) {
  await page.getByRole("button", { name: /Далее/ }).click();
  await page.waitForTimeout(100);
}
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/kitchen-step.png` });
await browser.close();
console.log("DONE");
