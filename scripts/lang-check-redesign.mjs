import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-redesign";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/");
await page.waitForTimeout(200);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(300);

await page.getByRole("button", { name: "Профиль" }).first().click();
await page.waitForTimeout(200);

// switch to Kazakh
await page.getByRole("button", { name: /Русский/ }).click();
await page.getByRole("option", { name: /Қазақша/ }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/16-profile-kk.png`, fullPage: true });

await page.getByRole("button", { name: "Басты бет" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/17-home-kk.png`, fullPage: true });

await page.getByRole("button", { name: "Іздеу" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/18-pantry-kk.png`, fullPage: true });

// switch to English via profile
await page.getByRole("button", { name: "Профиль" }).first().click();
await page.waitForTimeout(200);
await page.getByRole("button", { name: /Қазақша/ }).click();
await page.getByRole("option", { name: /English/ }).click();
await page.waitForTimeout(300);

await page.getByRole("button", { name: "My Menu" }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/19-mymenu-en.png`, fullPage: true });

await browser.close();
console.log("ERRORS:", JSON.stringify(errors));
console.log("DONE");
