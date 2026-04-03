# 🎯 Playwright + TypeScript Cheat Sheet

## Quick Reference for SDET Interviews & Daily Use

---

## 📌 CLI Commands

```bash
# Setup
npm init playwright@latest           # Initialize new project
npx playwright install               # Install browsers
npx playwright install chromium      # Install specific browser

# Running Tests
npx playwright test                         # Run all tests
npx playwright test --headed                # See the browser
npx playwright test --debug                 # Step-through debugger
npx playwright test --ui                    # Interactive UI mode
npx playwright test tests/login.spec.ts     # Run specific file
npx playwright test --grep "login"          # Run tests matching name
npx playwright test --project=chromium      # Specific browser
npx playwright test --workers=4             # Parallel workers
npx playwright test --retries=2             # Retry failed tests
npx playwright test --trace on              # Record trace
npx playwright test --shard=1/3             # Shard for CI

# Reports & Debug
npx playwright show-report                  # Open HTML report
npx playwright show-trace trace.zip         # Open trace viewer
npx playwright codegen https://example.com  # Code generator (record)
```

---

## 📌 Locator Strategies (Priority Order)

```typescript
// 1. Role (BEST)
page.getByRole("button", { name: "Submit" });
page.getByRole("heading", { name: "Welcome" });
page.getByRole("link", { name: "Home" });
page.getByRole("textbox");
page.getByRole("checkbox");

// 2. Test ID
page.getByTestId("login-btn");

// 3. Text
page.getByText("Click me");
page.getByText(/welcome/i); // regex, case-insensitive

// 4. Label / Placeholder
page.getByLabel("Email");
page.getByPlaceholder("Enter email");

// 5. CSS
page.locator(".btn-primary");
page.locator("#submit");
page.locator('[data-qa="email"]');

// 6. XPath
page.locator('//button[@type="submit"]');

// Chaining & Filtering
page.locator(".list").filter({ hasText: "item" });
page.locator(".item").nth(0);
page.locator(".item").first();
page.locator(".item").last();
page.locator(".item").count();
```

---

## 📌 Actions

```typescript
// Input
await locator.fill("text"); // Clear + type
await locator.clear(); // Clear only
await locator.pressSequentially("text", { delay: 50 });

// Click
await locator.click(); // Single click
await locator.dblclick(); // Double click
await locator.click({ button: "right" });

// Checkbox / Radio
await locator.check();
await locator.uncheck();

// Select
await locator.selectOption("value");
await locator.selectOption({ label: "Label" });

// Keyboard
await locator.press("Enter");
await locator.press("Control+A");
await page.keyboard.press("Escape");

// Mouse
await locator.hover();
await locator.focus();

// Get values
await locator.textContent();
await locator.innerText();
await locator.getAttribute("href");
await locator.inputValue();
```

---

## 📌 Assertions

```typescript
// Page
await expect(page).toHaveTitle("Title");
await expect(page).toHaveURL(/dashboard/);

// Visibility
await expect(locator).toBeVisible();
await expect(locator).not.toBeVisible();

// Text
await expect(locator).toHaveText("exact text");
await expect(locator).toContainText("partial");
await expect(locator).toHaveText(/regex/);

// Input
await expect(locator).toHaveValue("value");
await expect(locator).toBeEmpty();

// State
await expect(locator).toBeEnabled();
await expect(locator).toBeDisabled();
await expect(locator).toBeChecked();
await expect(locator).toBeFocused();

// Count
await expect(locator).toHaveCount(3);

// CSS & Attributes
await expect(locator).toHaveCSS("color", "rgb(0,0,0)");
await expect(locator).toHaveAttribute("href", "/home");
await expect(locator).toHaveClass(/active/);

// Soft (continues on failure)
await expect.soft(locator).toBeVisible();

// Custom timeout
await expect(locator).toBeVisible({ timeout: 10000 });
```

---

## 📌 Waits

```typescript
// ✅ Auto-waiting (USE THIS — default for all actions)
await locator.click(); // Waits automatically
await expect(el).toBeVisible(); // Auto-retries

// Explicit (when needed)
await page.waitForSelector(".loaded");
await page.waitForURL("**/dashboard");
await page.waitForLoadState("networkidle");
await page.waitForResponse((r) => r.url().includes("/api"));
await page.waitForFunction(() => document.title === "Ready");

// ❌ NEVER USE
// await page.waitForTimeout(3000)
```

---

## 📌 Page Object Model (POM)

```typescript
// pages/LoginPage.ts
export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.submitButton = page.getByRole("button", { name: "Login" });
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

// In test:
const loginPage = new LoginPage(page);
await loginPage.login("user@test.com", "pass123");
```

---

## 📌 API Testing

```typescript
// GET
const resp = await request.get('/api/users');
expect(resp.status()).toBe(200);
const body = await resp.json();

// POST
const resp = await request.post('/api/users', {
  data: { name: 'John', job: 'SDET' },
});

// PUT / PATCH / DELETE
await request.put('/api/users/1', { data: {...} });
await request.patch('/api/users/1', { data: {...} });
await request.delete('/api/users/1');

// Headers
await request.get('/api/data', {
  headers: { 'Authorization': 'Bearer token' },
});
```

---

## 📌 Network Interception

```typescript
// Mock API
await page.route("**/api/data", (route) =>
  route.fulfill({ status: 200, body: JSON.stringify({ data: [] }) }),
);

// Block resources
await page.route("**/*.{png,jpg,css}", (route) => route.abort());

// Modify response
await page.route("**/api/users", async (route) => {
  const response = await route.fetch();
  const json = await response.json();
  json.data[0].name = "Modified";
  await route.fulfill({ response, body: JSON.stringify(json) });
});
```

---

## 📌 Config Quick Reference

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL: "https://example.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
```

---

## 📌 Hooks

```typescript
test.beforeAll(async () => {
  /* once before all */
});
test.beforeEach(async ({ page }) => {
  /* before each test */
});
test.afterEach(async ({ page }, testInfo) => {
  /* after each */
});
test.afterAll(async () => {
  /* once after all */
});
```

---

## 📌 TypeScript Patterns for Automation

```typescript
// Interface for test data
interface User {
  name: string;
  email: string;
  role?: string; // optional
}

// Type for status
type Status = "passed" | "failed" | "skipped";

// Async/await pattern
async function getData(): Promise<User[]> {
  const resp = await fetch("/api/users");
  return resp.json();
}

// Optional chaining + nullish coalescing
const name = user?.profile?.name ?? "Anonymous";

// Array methods
items.filter((i) => i.active);
items.map((i) => i.name);
items.find((i) => i.id === 1);
items.some((i) => i.status === "failed");
items.reduce((sum, i) => sum + i.count, 0);
```

---

## 📌 Keyboard Shortcuts (VS Code + Playwright)

| Shortcut       | Action              |
| -------------- | ------------------- |
| `Ctrl+Shift+P` | Command Palette     |
| `F5`           | Debug current test  |
| `Ctrl+\``      | Toggle terminal     |
| `Ctrl+Shift+M` | Problems panel      |
| `Ctrl+Click`   | Go to definition    |
| `F12`          | Go to definition    |
| `Shift+F12`    | Find all references |
| `Ctrl+.`       | Quick fix           |
