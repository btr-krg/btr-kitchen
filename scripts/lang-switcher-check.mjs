import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-lang";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

await page.goto("http://localhost:4173/");
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT_DIR}/01-closed.png` });

// open the dropdown
await page.getByRole("button", { name: /Русский/ }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/02-open.png` });

// pick Kazakh
await page.getByRole("option", { name: /Қазақша/ }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT_DIR}/03-selected-kk.png` });

// click outside should already be closed; verify clicking elsewhere doesn't reopen
await page.mouse.click(300, 400);
await page.waitForTimeout(150);
await page.screenshot({ path: `${SHOT_DIR}/04-after-outside-click.png` });

await browser.close();
console.log("DONE");
