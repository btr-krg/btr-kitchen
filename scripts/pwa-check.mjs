import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SHOT_DIR = "/private/tmp/claude-501/-Users-artemkonstantinovic-Downloads-BTRKitchen/825ca963-c168-416a-b160-a8ae211cdc27/scratchpad/shots-pwa";
mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch();

// --- 1. Installability signals + beforeinstallprompt capture ---
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  let bipFired = false;
  await page.exposeFunction("__bipFired", () => { bipFired = true; });
  await page.addInitScript(() => {
    window.addEventListener("beforeinstallprompt", () => window.__bipFired());
  });
  await page.goto("http://localhost:4173/");
  await page.waitForTimeout(1500);

  const swState = await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.map((r) => ({ scope: r.scope, active: !!r.active, waiting: !!r.waiting }));
  });
  const manifestOk = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return { ok: false, reason: "no <link rel=manifest>" };
    const res = await fetch(link.href);
    const json = await res.json();
    return {
      ok: true,
      name: json.name,
      display: json.display,
      icons: json.icons?.map((i) => i.sizes + " " + (i.purpose ?? "any")),
      hasMaskable: json.icons?.some((i) => i.purpose === "maskable"),
    };
  });

  console.log("Service worker registrations:", JSON.stringify(swState));
  console.log("Manifest:", JSON.stringify(manifestOk));
  console.log("beforeinstallprompt fired (real heuristic, may need more engagement):", bipFired);

  await context.close();
}

// --- 2. Offline test: load once (to let SW cache), then go offline and reload ---
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("http://localhost:4173/");
  await page.waitForTimeout(1500); // let the SW install + precache

  // Compose a menu online first (so savedAnswers exist and the result screen has content)
  await page.getByRole("button", { name: /Начать/ }).click();
  await page.waitForTimeout(150);
  for (let i = 0; i < 8; i++) {
    await page.getByRole("button", { name: /Далее/ }).click();
    await page.waitForTimeout(100);
  }
  await page.getByLabel("Бюджет, ₸").fill("25000");
  await page.getByRole("button", { name: /Составить меню/ }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOT_DIR}/01-online-result.png` });

  await context.setOffline(true);
  await page.reload();
  await page.waitForTimeout(1000);
  const bodyText = await page.textContent("body");
  await page.screenshot({ path: `${SHOT_DIR}/02-offline-reload.png`, fullPage: true });
  console.log("Offline reload rendered content length:", bodyText?.length ?? 0);
  console.log("Offline banner visible:", bodyText?.includes("Нет интернета"));

  await context.close();
}

// --- 3. iOS Safari hint banner (spoof UA) ---
{
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  });
  const page = await context.newPage();
  await page.goto("http://localhost:4173/");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOT_DIR}/03-ios-safari-landing.png`, fullPage: true });
  await context.close();
}

// --- 4. Android install button after composing a menu (simulate beforeinstallprompt) ---
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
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

  // Synthesize a beforeinstallprompt event (Chromium gates the real one behind engagement
  // heuristics not reproducible headlessly) so we can screenshot our custom button's appearance.
  await page.evaluate(() => {
    const ev = new Event("beforeinstallprompt", { cancelable: true });
    // @ts-ignore
    ev.prompt = () => Promise.resolve();
    // @ts-ignore
    ev.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(ev);
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${SHOT_DIR}/04-android-install-button.png`, fullPage: true });

  await context.close();
}

await browser.close();
console.log("DONE");
