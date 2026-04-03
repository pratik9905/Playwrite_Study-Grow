import { test as base, Page } from "@playwright/test";

// Define custom fixture types
type CustomFixtures = {
  todoPage: Page;
  authenticatedPage: Page;
};

/**
 * Custom fixtures that extend the base Playwright test.
 *
 * Usage in tests:
 *   import { test, expect } from '../fixtures/custom-fixtures';
 *   test('my test', async ({ todoPage }) => { ... });
 */
export const test = base.extend<CustomFixtures>({
  // A page fixture that navigates to the TodoMVC app before each test
  todoPage: async ({ page }, use) => {
    await page.goto("https://demo.playwright.dev/todomvc");
    await use(page);
  },

  // A page fixture that simulates an authenticated session
  authenticatedPage: async ({ page }, use) => {
    // Pre-set authentication state (example with localStorage)
    await page.goto("https://demo.playwright.dev/todomvc");
    await page.evaluate(() => {
      localStorage.setItem("auth_token", "fake-test-token");
      localStorage.setItem(
        "user",
        JSON.stringify({ name: "Test User", role: "admin" }),
      );
    });
    await page.reload();
    await use(page);
  },
});

export { expect } from "@playwright/test";
