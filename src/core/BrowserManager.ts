import { Browser, BrowserContext, Page, chromium, firefox, webkit } from "playwright";

export type BrowserType = "chromium" | "firefox" | "webkit";

export interface BrowserConfig {
  type: BrowserType;
  headless: boolean;
  slowMo?: number;
  timeout?: number;
}

export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private config: BrowserConfig;

  constructor(config: Partial<BrowserConfig> = {}) {
    this.config = {
      type: config.type || "chromium",
      headless: config.headless !== false,
      slowMo: config.slowMo || 0,
      timeout: config.timeout || 30000
    };
  }

  async launch(): Promise<void> {
    const launcher = {
      chromium,
      firefox,
      webkit
    }[this.config.type];

    this.browser = await launcher.launch({
      headless: this.config.headless,
      slowMo: this.config.slowMo
    });
  }

  async createContext(options?: object): Promise<BrowserContext> {
    if (!this.browser) {
      throw new Error("Browser not launched. Call launch() first.");
    }
    this.context = await this.browser.newContext(options);
    return this.context;
  }

  async createPage(): Promise<Page> {
    if (!this.context) {
      await this.createContext();
    }
    this.page = await this.context!.newPage();
    this.page.setDefaultTimeout(this.config.timeout!);
    return this.page;
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error("Page not created. Call createPage() first.");
    }
    return this.page;
  }

  async close(): Promise<void> {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }
}
