import { BasePage } from "../../src/core/BasePage";
import { Page } from "playwright";

/**
 * Template: Extend BasePage to create page object models
 * 
 * Usage in automation project:
 * import { LoginPage } from './pages/LoginPage'
 * 
 * Example implementation:
 */
export class ExamplePageTemplate extends BasePage {
  // Define locators as properties
  private readonly emailInput = "input[type='email']";
  private readonly passwordInput = "input[type='password']";
  private readonly submitButton = "button[type='submit']";

  constructor(page: Page) {
    super(page);
  }

  // Page-specific actions
  async login(email: string, password: string): Promise<void> {
    await this.fill(this.emailInput, email);
    await this.fill(this.passwordInput, password);
    await this.click(this.submitButton);
  }

  async getWelcomeMessage(): Promise<string> {
    await this.waitForElement("h1");
    return await this.getText("h1");
  }
}
