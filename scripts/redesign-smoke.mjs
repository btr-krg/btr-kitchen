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
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/01-welcome.png` });

await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/02-home.png`, fullPage: true });

// open category -> library
await page.getByText("Супы", { exact: true }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/03-library-soups.png`, fullPage: true });

// open a recipe
await page.locator(".card").first().click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/04-recipe-detail.png`, fullPage: true });

// back to home via bottom nav
await page.getByRole("button", { name: "Моё меню" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/05-my-menu-empty.png`, fullPage: true });

await page.getByRole("button", { name: "Подбор" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/06-pantry-match.png`, fullPage: true });

await page.getByRole("button", { name: "Покупки" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/07-shopping-empty.png`, fullPage: true });

await page.getByRole("button", { name: "Профиль" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/08-profile.png`, fullPage: true });

await page.getByText("Калории и БЖУ").click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/09-nutrition.png`, fullPage: true });

await browser.close();
console.log("CONSOLE/PAGE ERRORS:", JSON.stringify(errors, null, 2));
console.log("DONE");
