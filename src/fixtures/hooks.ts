import { Before, After, BeforeAll, AfterAll } from "@cucumber/cucumber";
import { BrowserManager, BrowserConfig } from "../core/BrowserManager";

let browserManager: BrowserManager;

BeforeAll(async () => {
  const config: BrowserConfig = {
    type: process.env.BROWSER as any || "chromium",
    headless: process.env.HEADLESS !== "false",
    slowMo: process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : undefined
  };
  browserManager = new BrowserManager(config);
  await browserManager.launch();
});

Before(async function (scenario) {
  await browserManager.createContext();
  const page = await browserManager.createPage();
  // Attach page to scenario context for step definitions
  this.page = page;
  this.browserManager = browserManager;
});

After(async function (scenario) {
  const { status } = scenario.result || {};
  if (status === "FAILED" && this.page) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    await this.page.screenshot({ path: `screenshots/failure-${timestamp}.png` });
  }
});

AfterAll(async () => {
  await browserManager.close();
});

export function getBrowserManager(): BrowserManager {
  return browserManager;
}
