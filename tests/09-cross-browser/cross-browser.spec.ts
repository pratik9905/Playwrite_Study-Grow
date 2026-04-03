import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 10: Cross-Browser Testing
 *
 * Cross-browser testing — same test ko multiple browsers mein run karna.
 *
 * Playwright supports:
 * - Chromium (Chrome, Edge)
 * - Firefox
 * - WebKit (Safari)
 *
 * By default, playwright.config.ts mein 3 projects defined hain.
 * Aap `--project` flag se specific browser run kar sakte ho.
 *
 * Commands:
 *   npx playwright test --project=chromium
 *   npx playwright test --project=firefox
 *   npx playwright test --project=webkit
 *   npx playwright test  (runs all 3!)
 */

test.describe("Cross-Browser Testing", () => {
  test("TodoMVC works across browsers", async ({ page, browserName }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Log which browser is running
    console.log(`Running on: ${browserName}`);

    // This test runs on ALL configured browsers
    await expect(page).toHaveTitle("React • TodoMVC");

    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill(`${browserName} test`);
    await input.press("Enter");

    await expect(page.getByTestId("todo-item")).toContainText(
      `${browserName} test`,
    );
  });

  test("Verify consistent behavior across browsers", async ({
    page,
    browserName,
  }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add todos
    const input = page.getByPlaceholder("What needs to be done?");
    const items = ["Item 1", "Item 2", "Item 3"];
    for (const item of items) {
      await input.fill(item);
      await input.press("Enter");
    }

    // Verify count
    await expect(page.getByTestId("todo-item")).toHaveCount(3);

    // Complete first item
    await page.getByTestId("todo-item").nth(0).getByRole("checkbox").check();

    // Verify Active filter
    await page.getByRole("link", { name: "Active" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(2);

    console.log(`✅ ${browserName}: All checks passed`);
  });

  // ──────────────────────────────────────
  // BROWSER-SPECIFIC TESTS
  // ──────────────────────────────────────
  test("Browser-specific: skip on webkit", async ({ page, browserName }) => {
    // Skip test on specific browsers when needed
    test.skip(browserName === "webkit", "Feature not supported on WebKit");

    await page.goto("https://demo.playwright.dev/todomvc");
    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Viewport size affects rendering", async ({ page, browserName }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Get viewport size
    const viewport = page.viewportSize();
    console.log(
      `${browserName} viewport: ${viewport?.width}x${viewport?.height}`,
    );

    // Test should work regardless of viewport
    await expect(page.getByPlaceholder("What needs to be done?")).toBeVisible();
  });
});
