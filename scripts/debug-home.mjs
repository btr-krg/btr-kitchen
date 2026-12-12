import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/");
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Начать/ }).click();
await page.waitForTimeout(500);

console.log("ERRORS:", JSON.stringify(errors, null, 2));
console.log("HTML snippet:", (await page.content()).slice(0, 2000));
await browser.close();
