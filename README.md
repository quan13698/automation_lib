# Playwright Cucumber BDD Framework

A reusable TypeScript framework combining Playwright browser automation with Cucumber BDD for building scalable test automation projects.

## Features

- **BDD with Cucumber**: Write tests in human-readable Gherkin syntax
- **Playwright Integration**: Cross-browser testing (Chromium, Firefox, WebKit)
- **Page Object Model**: Reusable `BasePage` class for maintainable page objects
- **TypeScript**: Full type safety and IDE support
- **Environment-based Configuration**: Easily switch browsers and settings via environment variables
- **Screenshot on Failure**: Automatic screenshots when tests fail

## Project Structure

```
automation_lib/
├── src/
│   ├── core/
│   │   ├── BrowserManager.ts    # Browser lifecycle management
│   │   └── BasePage.ts          # Base class for page objects
│   ├── fixtures/
│   │   └── hooks.ts             # Cucumber hooks (Before/After)
│   └── templates/
│       ├── PageObjectTemplate.ts    # Page object pattern example
│       └── StepDefinitionsTemplate.ts # Step definitions example
├── features/
│   └── example.feature          # Sample feature file
├── package.json                 # Dependencies and scripts
├── cucumber.js                  # Cucumber configuration
└── tsconfig.json               # TypeScript configuration
```

## Quick Start

### 1. Install Framework
```bash
npm install
npm run prepare  # Installs Playwright browsers
```

### 2. Create Your Automation Project
```
my-automation-project/
├── features/
│   ├── step-definitions/
│   │   └── auth.steps.ts
│   └── login.feature
├── pages/
│   └── LoginPage.ts
├── package.json
└── cucumber.js
```

### 3. Extend the Framework

**Create a Page Object** (extend `BasePage`):
```typescript
import { BasePage } from 'playwright-cucumber-framework/dist/core/BasePage';

export class LoginPage extends BasePage {
  async login(email: string, password: string) {
    await this.fill('input[type="email"]', email);
    await this.fill('input[type="password"]', password);
    await this.click('button[type="submit"]');
  }
}
```

**Write Step Definitions**:
```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { LoginPage } from '../pages/LoginPage';

Given('user is on login page', async function() {
  const loginPage = new LoginPage(this.page);
  await loginPage.navigate('https://example.com/login');
});

When('user logs in with {string} and {string}', async function(email, password) {
  const loginPage = new LoginPage(this.page);
  await loginPage.login(email, password);
});
```

**Write Feature Files**:
```gherkin
Feature: User Authentication
  Scenario: Successful login
    Given user is on login page
    When user logs in with "user@example.com" and "password123"
    Then user dashboard is displayed
```

## Environment Variables

Control framework behavior via environment variables:

```bash
# Browser type: chromium, firefox, webkit (default: chromium)
BROWSER=firefox

# Run in headed mode (default: headless)
HEADLESS=false

# Slow down execution (milliseconds)
SLOW_MO=1000
```

Example:
```bash
BROWSER=firefox HEADLESS=false npm run test
```

## Scripts

- `npm run build` - Compile TypeScript
- `npm run lint` - Run ESLint
- `npm run test` - Execute Cucumber scenarios
- `npm run prepare` - Install Playwright browsers

## Architecture

### BrowserManager
Manages browser lifecycle: launch, create contexts/pages, close.

```typescript
const manager = new BrowserManager({ type: 'chromium', headless: true });
await manager.launch();
const page = await manager.createPage();
await manager.close();
```

### BasePage
Base class for all page objects with common Playwright actions:
- `navigate(url)` - Go to URL
- `click(selector)` - Click element
- `fill(selector, text)` - Enter text
- `getText(selector)` - Get element text
- `waitForElement(selector)` - Wait for element
- `screenshot(name)` - Take screenshot

### Hooks
Cucumber hooks in `src/fixtures/hooks.ts`:
- **Before**: Creates browser context and page, attaches to scenario
- **After**: Takes screenshot on failure
- **BeforeAll**: Launches browser
- **AfterAll**: Closes browser

## Best Practices

1. **Page Objects**: Always extend `BasePage` for maintainability
2. **Locators**: Define as private class properties
3. **Step Names**: Use clear, business-language descriptions
4. **Error Handling**: Let Cucumber report assertion failures
5. **Context**: Use `this.page` from hooks context in step definitions
6. **Timeouts**: Configure via `BrowserConfig.timeout`

## Debugging

Run with headed browser:
```bash
HEADLESS=false npm run test
```

Run with slowdown:
```bash
SLOW_MO=1000 npm run test
```

View failure screenshots:
```bash
ls screenshots/
```

## Contributing

When extending the framework:
1. Add utilities to `src/core/`
2. Update `BasePage` for new common actions
3. Provide templates for new patterns in `src/templates/`

## License

MIT
