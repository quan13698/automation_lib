# Playwright Cucumber BDD Framework - Copilot Instructions

## Framework Overview

This is a **reusable TypeScript framework** (not a test project) that combines Playwright browser automation with Cucumber BDD. The framework is distributed as a library for other projects to build upon. Projects extending this framework create their own `features/` and page objects directories.

## Architecture & Key Components

### Core Components

1. **BrowserManager** (`src/core/BrowserManager.ts`)
   - Lifecycle: launch → createContext → createPage → close
   - Configurable browser (chromium/firefox/webkit), headless mode, slowdown
   - Single instance pattern managed by hooks
   - Config via `BrowserConfig` interface (type, headless, slowMo, timeout)

2. **BasePage** (`src/core/BasePage.ts`)
   - Abstract base for all page objects
   - Common methods: `navigate()`, `click()`, `fill()`, `getText()`, `screenshot()`
   - All page objects extend this; never instantiate directly
   - Locators should be private properties on page object subclasses

3. **Hooks** (`src/fixtures/hooks.ts`)
   - BeforeAll: launches shared browser instance
   - Before: creates context and page per scenario, attaches to `this.page`
   - After: takes screenshot on failure
   - AfterAll: closes browser
   - Context available to step definitions via `this.page` and `this.browserManager`

### Framework Extension Pattern

Projects using this framework:
- Import `BasePage` and `BrowserManager` 
- Create own `features/step-definitions/` directory with step files
- Create own `features/*.feature` files
- Extend `BasePage` to create domain-specific page objects
- Run `npm test` from their project (not from framework directory)

## Development Workflows

### Build & Validation
```bash
npm run build        # Compile TS to dist/
npm run lint         # Check code style
npm run prepare      # Install Playwright browsers (on setup)
npm run test         # Run example scenarios (framework validation)
```

### Framework Development
- Core logic lives in `src/core/` — changes here affect all projects using the framework
- Hooks are in `src/fixtures/hooks.ts` — update to affect framework behavior across projects
- Templates in `src/templates/` demonstrate patterns for consumer projects

### Testing Framework Changes
- `features/example.feature` + hooks validate core functionality
- When adding hooks or BrowserManager features, update `features/example.feature` and run `npm run test`
- Ensure changes are backwards compatible

## Key Patterns & Conventions

### Page Objects (Extend BasePage)
```typescript
export class LoginPage extends BasePage {
  private readonly emailField = "input[type='email']";
  private readonly submitBtn = "button[type='submit']";

  async login(email: string, password: string): Promise<void> {
    await this.fill(this.emailField, email);
    await this.click(this.submitBtn);
  }
}
```
- Locators are **private** properties
- Public methods describe user actions (e.g., `login()`, not `fillEmail()`)
- Always call parent methods: `super.navigate()`, `super.click()`
- Use `this.page` (inherited) for Playwright API access

### Step Definitions Structure
```typescript
import { Given, When, Then } from "@cucumber/cucumber";
import { YourPage } from "../pages/YourPage";

Given("user is on login page", async function() {
  const page = new YourPage(this.page); // this.page from hooks
  await page.navigate("https://...");
});
```
- `this.page` is available from hooks context
- One step file per feature domain
- Reuse page objects across steps
- Use `function()` (not arrow) to access `this` context

### Environment Configuration
Control framework via env vars (checked in BrowserManager):
- `BROWSER=firefox|chromium|webkit` (default: chromium)
- `HEADLESS=false` for headed mode (default: true)
- `SLOW_MO=1000` millisecond slowdown

## File Organization

```
automation_lib/                 (FRAMEWORK)
├── src/
│   ├── core/                   ← Core: BrowserManager, BasePage
│   ├── fixtures/               ← Hooks (Before/After)
│   └── templates/              ← Example patterns
├── features/
│   └── example.feature         ← Framework test (not consumer tests)
├── dist/                       ← Compiled output
└── package.json                ← Export: "main": "dist/index.js"
```

Consumer projects structure **differently**:
```
my-automation-project/
├── features/
│   ├── step-definitions/       ← Project's steps
│   └── *.feature               ← Project's features
├── pages/                      ← Project's page objects
└── package.json                ← Depends on framework from npm
```

## Integration Points

### How Consumer Projects Use This Framework

1. **Install**: `npm install playwright-cucumber-framework`
2. **Import**: `import { BasePage } from 'playwright-cucumber-framework/dist/core/BasePage'`
3. **Extend**: Create page objects extending BasePage
4. **Write Steps**: Import pages in step definitions
5. **Run**: Project's own `npm run test` runs cucumber with project's features

### Hook Injection
- Framework's hooks automatically run (imported via cucumber.js config)
- `this.page` and `this.browserManager` injected into scenario context
- Consumer step definitions access `this.page` created by framework hooks

## Error Handling & Debugging

### Common Issues
- **"Page not created"**: Step executed before hooks—verify hooks.ts is loaded
- **"Locator not found"**: Check selector syntax; use `HEADLESS=false` to inspect
- **Timeout errors**: Increase timeout in BrowserConfig or per-page via `setDefaultTimeout()`

### Debug Mode
```bash
HEADLESS=false SLOW_MO=1000 npm run test
```

Screenshots on failure saved to `screenshots/failure-*.png`.

## Maintenance & Extension Guidelines

### Adding to Core (`src/core/`)
- New utilities go here if ALL page objects need them
- Update `BasePage` for common Playwright actions
- Maintain backwards compatibility—existing page objects must continue working

### Updating Hooks (`src/fixtures/hooks.ts`)
- Changes affect all consumer projects using the framework
- Always BeforeAll→Before→After→AfterAll order
- Never assume page or context exists—null-check before use

### New Templates (`src/templates/`)
- Show best practices for extending the framework
- Include JSDoc comments with usage examples
- Update README.md with links to template patterns

### Publishing Updates
- Increment version in `package.json`
- Update dist/ via `npm run build`
- Ensure example scenario passes: `npm run test`
- Changes are automatically available to projects that upgrade

## Key Files to Know

| File | Purpose |
|------|---------|
| `src/core/BrowserManager.ts` | Browser lifecycle; read for startup/teardown flow |
| `src/core/BasePage.ts` | Parent class for all pages; understand methods available |
| `src/fixtures/hooks.ts` | How `this.page` gets injected; critical for step definitions |
| `cucumber.js` | Step definitions require path; update if moving steps |
| `package.json` | Framework exports; main field points to compiled core |
| `README.md` | Consumer-facing guide; keep in sync with patterns |

## Tips for AI Agents

1. **Framework vs. Project**: This is a framework—focus on reusability and templates, not concrete test cases
2. **Hooks Matter**: Always check `src/fixtures/hooks.ts` when understanding step definition context
3. **Extend, Don't Modify**: Consumers extend BasePage and compose with pages, not modify core
4. **TypeScript First**: All code is TypeScript; maintain strict mode and types
5. **Backwards Compatibility**: Changes to `src/core/` affect ALL downstream projects—test carefully
6. **Templates Over Examples**: `src/templates/` shows patterns; `features/example.feature` validates framework
