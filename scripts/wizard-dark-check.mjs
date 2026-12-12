import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-redesign";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/");
await page.waitForTimeout(200);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(200);

await page.getByRole("button", { name: "Моё меню" }).click();
await page.waitForTimeout(200);
await page.getByRole("button", { name: "Пройти опрос" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/10-wizard-step1.png` });

for (let i = 0; i < 7; i++) {
  await page.getByRole("button", { name: /Далее/ }).click();
  await page.waitForTimeout(150);
}
await page.screenshot({ path: `${SHOT_DIR}/11-wizard-kitchen.png` });

await page.getByRole("button", { name: /Далее/ }).click();
await page.waitForTimeout(150);
await page.getByLabel("Бюджет, ₸").fill("25000");
await page.getByRole("button", { name: /Составить меню/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOT_DIR}/12-my-menu-filled.png`, fullPage: true });

await page.getByRole("button", { name: "Покупки" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/13-shopping-filled.png`, fullPage: true });

await browser.close();
console.log("ERRORS:", JSON.stringify(errors, null, 2));
console.log("DONE");
