import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-pwa";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();

// Force matchMedia('(display-mode: standalone)') to report true, simulating an installed app.
await page.addInitScript(() => {
  const origMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = (query) => {
    if (query.includes("display-mode: standalone")) {
      return { matches: true, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
    }
    return origMatchMedia(query);
  };
});

await page.goto("http://localhost:4173/");
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(150);
for (let i = 0; i < 8; i++) {
  await page.getByRole("button", { name: /Далее/ }).click();
  await page.waitForTimeout(100);
}
await page.getByLabel("Бюджет, ₸").fill("25000");
await page.getByRole("button", { name: /Составить меню/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOT_DIR}/05-standalone-menu.png`, fullPage: false });

await page.getByRole("button", { name: "Рецепты" }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/06-standalone-recipes.png`, fullPage: false });

await page.getByRole("button", { name: "Профиль" }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/07-standalone-profile.png`, fullPage: false });

await page.getByRole("button", { name: "Покупки" }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/08-standalone-shopping.png`, fullPage: false });

await context.close();
await browser.close();
console.log("DONE");
