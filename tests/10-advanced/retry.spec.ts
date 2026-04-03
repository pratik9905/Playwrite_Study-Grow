import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14B: Retry Logic
 *
 * Flaky tests — kabhi pass, kabhi fail. Real world mein yeh bahut common hai.
 *
 * Playwright provides:
 * 1. Global retries (in playwright.config.ts)
 * 2. Per-test retries
 * 3. Assertion auto-retry (built into expect)
 *
 * Interview Answer:
 * "To handle flaky tests, I use Playwright's retry mechanism.
 *  In config, I set retries: 2 for CI. For specific flaky tests,
 *  I can set test.describe.configure({ retries: 3 }).
 *  But the FIRST step is always to find and fix the root cause of flakiness."
 */

test.describe("Retry Logic", () => {
  // Configure retries for this specific test suite
  test.describe.configure({ retries: 2 });

  test("Test with retries configured", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // This test will retry up to 2 times if it fails
    await expect(page).toHaveTitle("React • TodoMVC");
  });

  test("Using testInfo to check retry count", async ({ page }, testInfo) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // testInfo gives you retry information
    console.log(
      `Retry attempt: ${testInfo.retry} of ${testInfo.project.retries}`,
    );

    await expect(page.locator("h1")).toHaveText("todos");
  });
});

test.describe("Custom Retry Patterns", () => {
  test("Retry a specific action with custom logic", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Custom retry pattern for an action
    let success = false;
    const maxRetries = 3;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        await page
          .getByPlaceholder("What needs to be done?")
          .fill("Retry test");
        await page.getByPlaceholder("What needs to be done?").press("Enter");
        success = true;
        break;
      } catch (error) {
        console.log(`Attempt ${attempt + 1} failed, retrying...`);
        if (attempt === maxRetries - 1) throw error;
      }
    }

    expect(success).toBe(true);
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
  });

  test("Assertion timeout as implicit retry", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add a todo
    await page.getByPlaceholder("What needs to be done?").fill("Timeout test");
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    // This assertion retries for up to 10 seconds
    await expect(page.getByTestId("todo-item")).toHaveCount(1, {
      timeout: 10_000,
    });
  });
});
