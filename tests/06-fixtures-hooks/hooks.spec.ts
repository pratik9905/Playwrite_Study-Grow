import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 7: Fixtures & Hooks
 *
 * Hooks kya hain? — Setup/teardown functions jo har test ke pehle/baad run hoti hain.
 *
 * - beforeEach: Har test se pehle — (e.g., navigate to page, login)
 * - afterEach: Har test ke baad — (e.g., cleanup, take screenshot)
 * - beforeAll: Pehle test se pehle (ek baar) — (e.g., create test data)
 * - afterAll: Sab tests ke baad (ek baar) — (e.g., cleanup data)
 *
 * Fixtures kya hain? — Playwright mein fixtures are like "injectable parameters"
 * jo automatically setup + teardown handle karte hain.
 * page, context, browser — yeh sab built-in fixtures hain!
 */

test.describe("Hooks Demonstration", () => {
  // ──────────────────────────────────────
  // beforeAll — runs ONCE before all tests in this describe block
  // ──────────────────────────────────────
  test.beforeAll(async () => {
    console.log("🚀 beforeAll: Setting up test suite...");
    // Useful for: creating test data, seeding database, etc.
  });

  // ──────────────────────────────────────
  // beforeEach — runs before EACH test
  // ──────────────────────────────────────
  test.beforeEach(async ({ page }) => {
    console.log("📋 beforeEach: Navigating to app...");
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  // ──────────────────────────────────────
  // afterEach — runs after EACH test
  // ──────────────────────────────────────
  test.afterEach(async ({ page }, testInfo) => {
    console.log(`📝 afterEach: Test "${testInfo.title}" — ${testInfo.status}`);

    // Take screenshot on failure (also configured globally in playwright.config)
    if (testInfo.status !== testInfo.expectedStatus) {
      const screenshotPath = `reports/screenshots/${testInfo.title.replace(/\s/g, "_")}.png`;
      await page.screenshot({ path: screenshotPath });
      console.log(`📸 Screenshot saved: ${screenshotPath}`);
    }
  });

  // ──────────────────────────────────────
  // afterAll — runs ONCE after all tests
  // ──────────────────────────────────────
  test.afterAll(async () => {
    console.log("🏁 afterAll: Test suite complete. Cleaning up...");
    // Useful for: deleting test data, closing connections, etc.
  });

  test("Test 1: Add a todo", async ({ page }) => {
    await page.getByPlaceholder("What needs to be done?").fill("Hook test 1");
    await page.getByPlaceholder("What needs to be done?").press("Enter");
    await expect(page.getByTestId("todo-item")).toHaveCount(1);
  });

  test("Test 2: Verify heading", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "todos" })).toBeVisible();
  });

  test("Test 3: Add and complete", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Complete me");
    await input.press("Enter");
    await page.getByRole("checkbox").check();
    await expect(page.getByRole("checkbox")).toBeChecked();
  });
});

// ──────────────────────────────────────
// NESTED DESCRIBE — hooks scope
// ──────────────────────────────────────
test.describe("Nested Hook Scopes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  test.describe("Group A: Adding todos", () => {
    // This beforeEach runs IN ADDITION to the parent's beforeEach
    test.beforeEach(async ({ page }) => {
      console.log("  ↳ Group A setup");
    });

    test("Add single todo", async ({ page }) => {
      await page.getByPlaceholder("What needs to be done?").fill("A1");
      await page.getByPlaceholder("What needs to be done?").press("Enter");
      await expect(page.getByTestId("todo-item")).toHaveCount(1);
    });
  });

  test.describe("Group B: Filtering todos", () => {
    test.beforeEach(async ({ page }) => {
      // Add items before each test in this group
      const input = page.getByPlaceholder("What needs to be done?");
      await input.fill("Active item");
      await input.press("Enter");
      await input.fill("Completed item");
      await input.press("Enter");
      await page.getByTestId("todo-item").nth(1).getByRole("checkbox").check();
    });

    test("Filter active", async ({ page }) => {
      await page.getByRole("link", { name: "Active" }).click();
      await expect(page.getByTestId("todo-item")).toHaveCount(1);
    });

    test("Filter completed", async ({ page }) => {
      await page.getByRole("link", { name: "Completed" }).click();
      await expect(page.getByTestId("todo-item")).toHaveCount(1);
    });
  });
});
