import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 5: Waits in Playwright
 *
 * Playwright ka BIGGEST advantage — AUTO-WAITING!
 *
 * Jab aap click(), fill(), expect() likhte ho,
 * Playwright AUTOMATICALLY wait karta hai element visible + enabled hone tak.
 *
 * ❌ NEVER use page.waitForTimeout() (hard wait) — it's an anti-pattern!
 * ✅ Use auto-waiting (default) or smart waits
 *
 * Key Interview Point:
 * "Playwright has built-in auto-waiting. Unlike Selenium, we don't need
 *  explicit waits for most scenarios. Playwright waits for actionability
 *  before performing actions."
 */

test.describe("Auto-Waiting (Built-in)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  test("Playwright auto-waits before actions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // fill() auto-waits for input to be:
    // 1. Visible
    // 2. Enabled
    // 3. Editable
    // No explicit wait needed!
    await input.fill("Auto-wait demo");
    await input.press("Enter");

    // click() auto-waits for element to be:
    // 1. Visible
    // 2. Stable (not animating)
    // 3. Enabled
    // 4. Receives events (not obscured)
    const checkbox = page.getByRole("checkbox");
    await checkbox.click();

    // expect() auto-retries until condition is met or timeout
    await expect(checkbox).toBeChecked();
  });

  test("Assertions auto-retry", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Add items
    await input.fill("Task 1");
    await input.press("Enter");
    await input.fill("Task 2");
    await input.press("Enter");

    // This assertion auto-retries for up to 5 seconds (default expect timeout)
    // If count becomes 2 within that time, test passes
    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });
});

test.describe("Explicit Waits (When Needed)", () => {
  test("waitForSelector - wait for element to appear", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add a todo (causes new elements to appear)
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Explicit wait test");
    await input.press("Enter");

    // waitForSelector — waits for element matching selector to be in DOM
    await page.waitForSelector('[data-testid="todo-item"]');

    const items = page.getByTestId("todo-item");
    await expect(items).toHaveCount(1);
  });

  test("waitForLoadState - wait for page load", async ({ page }) => {
    // Wait for 'load' event (all resources loaded)
    await page.goto("https://demo.playwright.dev/todomvc");
    await page.waitForLoadState("load");

    // Wait for 'domcontentloaded' (HTML parsed, DOM ready)
    await page.waitForLoadState("domcontentloaded");

    // 'networkidle' — no network requests for 500ms
    // Use with caution — can be slow and flaky
    await page.waitForLoadState("networkidle");

    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("waitForURL - wait for navigation", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add a todo and click a filter (changes URL hash)
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("URL wait test");
    await input.press("Enter");

    await page.getByRole("link", { name: "Active" }).click();

    // waitForURL — wait until URL matches
    await page.waitForURL(/.*#\/active/);
    expect(page.url()).toContain("#/active");
  });

  test("waitForResponse - wait for API response", async ({ page }) => {
    // This is useful when you need to wait for a specific API call
    // Example: wait for any response from the page
    await page.goto("https://demo.playwright.dev/todomvc");
    await page.waitForLoadState("networkidle");

    // This pattern is very useful for SPA apps that load data via API
    // const response = await page.waitForResponse(resp =>
    //   resp.url().includes('/api/todos') && resp.status() === 200
    // );
    // const data = await response.json();

    await expect(page.locator("h1")).toBeVisible();
  });

  test("waitForFunction - wait for custom condition", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Wait for a custom JavaScript condition in the browser
    await page.waitForFunction(() => {
      return document.querySelector("h1")?.textContent === "todos";
    });

    await expect(page.locator("h1")).toHaveText("todos");
  });
});

test.describe("Wait Best Practices", () => {
  test("❌ NEVER use hard waits (anti-pattern)", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // ❌ BAD — Never do this! This wastes time and is flaky
    // await page.waitForTimeout(3000);  // DON'T DO THIS!

    // ✅ GOOD — Let auto-waiting handle it
    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("✅ Use locator assertions instead of manual waits", async ({
    page,
  }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // ❌ BAD — Manually checking visibility in a loop
    // while (!(await page.locator('.footer').isVisible())) {
    //   await page.waitForTimeout(100);
    // }

    // ✅ GOOD — Playwright's expect auto-retries
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Best practice");
    await input.press("Enter");

    // This auto-retries until footer is visible (up to expect timeout)
    await expect(page.locator(".footer")).toBeVisible();
  });

  test("✅ Use web-first assertions for auto-retry", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Item 1");
    await input.press("Enter");
    await input.fill("Item 2");
    await input.press("Enter");

    // ❌ BAD — Checking manually (no retry)
    // const count = await page.getByTestId('todo-item').count();
    // expect(count).toBe(2);  // No retry — might fail in fast execution

    // ✅ GOOD — Web-first assertion auto-retries
    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });

  test("Custom timeout for specific assertions", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // You can override the default timeout for a specific assertion
    await expect(page.locator("h1")).toHaveText("todos", { timeout: 10_000 });

    // Also for page-level assertions
    await expect(page).toHaveTitle("React • TodoMVC", { timeout: 10_000 });
  });
});
