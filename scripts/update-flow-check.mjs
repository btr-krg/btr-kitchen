import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const PKG_PATH = new URL("../package.json", import.meta.url);
const originalPkg = readFileSync(PKG_PATH, "utf-8");

function setVersion(v) {
  const pkg = JSON.parse(readFileSync(PKG_PATH, "utf-8"));
  pkg.version = v;
  writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + "\n");
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const consoleErrors = [];
page.on("pageerror", (err) => consoleErrors.push(String(err)));
page.on("console", (m) => console.log("   [page console]", m.text()));
let navCount = 0;
page.on("framenavigated", (fr) => {
  if (fr === page.mainFrame()) {
    navCount++;
    console.log(`   [nav event] mainFrame navigated (#${navCount}) -> ${fr.url()}`);
  }
});

try {
  await page.goto("http://localhost:4173/");
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: /Начать|Бастау|Start/i }).first().click().catch(() => {});
  await page.waitForTimeout(300);

  const swState1 = await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.map((r) => ({ active: !!r.active, scriptURL: r.active?.scriptURL }));
  });
  console.log("1) SW state after first load:", JSON.stringify(swState1));

  await page.evaluate(() => {
    localStorage.setItem(
      "btr-kitchen-answers",
      JSON.stringify({ adults: 2, children: [], days: 7, mealTypes: ["завтрак"], allergies: [], dislikedProductIds: [], dishRatings: {}, pantry: {}, appliances: [], budgetKzt: 25000 }),
    );
    localStorage.setItem("btr-kitchen-favorites", JSON.stringify(["plov-s-kuritsei", "beshbarmak"]));
  });
  const before = await page.evaluate(() => ({
    answers: localStorage.getItem("btr-kitchen-answers"),
    favorites: localStorage.getItem("btr-kitchen-favorites"),
  }));
  console.log("2) User data seeded:", JSON.stringify(before));

  // --- Simulate publishing a new version while the server/page stay running ---
  console.log("3) Bumping version to 1.0.1 and rebuilding (server stays up, page stays open)...");
  setVersion("1.0.1");
  execSync("npm run build", { cwd: new URL("..", import.meta.url), stdio: "pipe" });
  console.log("   build done, dist/ now has new files");

  // Trigger what the periodic/visibility check does: registration.update()
  const needRefreshAppeared = await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    const reg = regs[0];
    if (!reg) return false;
    await reg.update();
    // wait for a waiting worker to appear (new SW installed, waiting to activate)
    for (let i = 0; i < 40; i++) {
      if (reg.waiting) return true;
      await new Promise((r) => setTimeout(r, 250));
    }
    return !!reg.waiting;
  });
  console.log("4) New service worker detected as waiting:", needRefreshAppeared);

  // Give the React banner a moment to react to needRefresh via useRegisterSW's own polling
  await page.waitForTimeout(1000);
  const bannerVisible = await page.getByText(/Доступно обновление|Жаңарту қолжетімді|Update available/i).first().isVisible().catch(() => false);
  console.log("5) Update banner visible:", bannerVisible);

  if (bannerVisible) {
    const regBeforeClick = await page.evaluate(async () => {
      const reg = (await navigator.serviceWorker.getRegistrations())[0];
      return { active: reg.active?.scriptURL, waiting: reg.waiting?.scriptURL, installing: reg.installing?.scriptURL };
    });
    console.log("   registration just before clicking Update:", JSON.stringify(regBeforeClick));
    const navCountBefore = navCount;
    await page.getByRole("button", { name: /Обновить|Жаңарту|Update/i }).first().click();
    let reloaded = false;
    for (let i = 0; i < 80; i++) {
      await page.waitForTimeout(250);
      if (navCount > navCountBefore) { reloaded = true; break; }
    }
    console.log("6) Clicked update button, page actually reloaded:", reloaded, `(waited up to ${80 * 250}ms, navCount ${navCountBefore} -> ${navCount})`);
    if (reloaded) {
      await page.waitForLoadState("load").catch(() => {});
      await page.waitForTimeout(1000);
    }
    const regAfterClick = await page.evaluate(async () => {
      const reg = (await navigator.serviceWorker.getRegistrations())[0];
      return { active: reg.active?.scriptURL, waiting: reg.waiting?.scriptURL, installing: reg.installing?.scriptURL, controller: navigator.serviceWorker.controller?.scriptURL };
    }).catch((e) => String(e));
    console.log("   registration after click+wait:", JSON.stringify(regAfterClick));
  } else {
    console.log("6) SKIPPED — banner never appeared, forcing reload to check version anyway");
    await page.reload();
  }

  await page.waitForTimeout(1000);
  const allButtons = await page.evaluate(() => Array.from(document.querySelectorAll("button")).map((b) => b.textContent));
  console.log("   buttons visible after reload:", JSON.stringify(allButtons));
  await page.getByRole("button", { name: /Профиль/i }).first().click().catch(() => {});
  await page.waitForTimeout(500);
  const versionText = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("p")).map((p) => p.textContent).filter((t) => t && /\d+\.\d+\.\d+/.test(t)).join(" | ");
  });
  console.log("7) Version string found on Profile page:", versionText || "(none found)");

  const after = await page.evaluate(() => ({
    answers: localStorage.getItem("btr-kitchen-answers"),
    favorites: localStorage.getItem("btr-kitchen-favorites"),
  }));
  const dataIntact = after.answers === before.answers && after.favorites === before.favorites;
  console.log("8) User data intact after update:", dataIntact, JSON.stringify(after));

  await page.waitForTimeout(4000);
  const bannerStillThereAfterSettling = await page.getByText(/Доступно обновление|Update available/i).first().isVisible().catch(() => false);
  console.log("9) Banner still visible 4s after reload (checking for update loop):", bannerStillThereAfterSettling);
  const regFinal = await page.evaluate(async () => {
    const reg = (await navigator.serviceWorker.getRegistrations())[0];
    return { waiting: !!reg.waiting, installing: !!reg.installing };
  });
  console.log("   final registration state:", JSON.stringify(regFinal));

  console.log("Console/page errors seen:", consoleErrors.length ? consoleErrors : "none");
} finally {
  await browser.close();
  writeFileSync(PKG_PATH, originalPkg);
  console.log("Restored package.json to original version.");
}
