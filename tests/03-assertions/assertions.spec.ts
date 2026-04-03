import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 4: Assertions in Playwright
 *
 * Assertions — yeh test mein verify karte hain ki expected result match karta hai ya nahi.
 *
 * Two types:
 * 1. HARD Assertion — Test immediately fails and stops
 * 2. SOFT Assertion — Test continues even if assertion fails (reports all failures at end)
 *
 * Playwright uses expect() from @playwright/test (NOT jest's expect!)
 * It has auto-retry built in for web assertions.
 */

test.describe("Hard Assertions (Default)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  // ──────────────────────────────────────
  // PAGE ASSERTIONS
  // ──────────────────────────────────────
  test("Page assertions", async ({ page }) => {
    // toHaveTitle — checks page title
    await expect(page).toHaveTitle("React • TodoMVC");
    await expect(page).toHaveTitle(/TodoMVC/); // regex also works

    // toHaveURL — checks current URL
    await expect(page).toHaveURL(/todomvc/);
  });

  // ──────────────────────────────────────
  // ELEMENT VISIBILITY
  // ──────────────────────────────────────
  test("Visibility assertions", async ({ page }) => {
    const heading = page.getByRole("heading", { name: "todos" });

    // toBeVisible — element is in DOM and visible
    await expect(heading).toBeVisible();

    // not.toBeVisible — element is hidden or not in DOM
    const footer = page.locator(".footer");
    await expect(footer).not.toBeVisible();
  });

  // ──────────────────────────────────────
  // TEXT ASSERTIONS
  // ──────────────────────────────────────
  test("Text assertions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Test assertion");
    await input.press("Enter");

    const todoItem = page.getByTestId("todo-item");

    // toHaveText — exact text match
    await expect(todoItem).toHaveText("Test assertion");

    // toContainText — partial text match
    await expect(todoItem).toContainText("assertion");

    // toHaveText with regex
    await expect(todoItem).toHaveText(/Test/);
  });

  // ──────────────────────────────────────
  // INPUT VALUE ASSERTIONS
  // ──────────────────────────────────────
  test("Input value assertions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Check value");

    // toHaveValue — checks input value
    await expect(input).toHaveValue("Check value");

    // toBeEmpty - after clearing
    await input.clear();
    await expect(input).toBeEmpty();
  });

  // ──────────────────────────────────────
  // STATE ASSERTIONS
  // ──────────────────────────────────────
  test("Element state assertions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // toBeEditable
    await expect(input).toBeEditable();

    // toBeEnabled
    await expect(input).toBeEnabled();

    // toBeFocused
    await input.focus();
    await expect(input).toBeFocused();

    // Add a todo and check checkbox state
    await input.fill("State test");
    await input.press("Enter");

    const checkbox = page.getByRole("checkbox");
    // toBeChecked
    await expect(checkbox).not.toBeChecked();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  });

  // ──────────────────────────────────────
  // COUNT ASSERTIONS
  // ──────────────────────────────────────
  test("Count assertions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Initially empty
    await expect(page.getByTestId("todo-item")).toHaveCount(0);

    // Add items
    await input.fill("Item 1");
    await input.press("Enter");
    await input.fill("Item 2");
    await input.press("Enter");

    // toHaveCount
    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });

  // ──────────────────────────────────────
  // CSS / ATTRIBUTE ASSERTIONS
  // ──────────────────────────────────────
  test("CSS and attribute assertions", async ({ page }) => {
    const heading = page.locator("h1");

    // toHaveCSS — verify CSS property — NOTE: value must match computed style
    await expect(heading).toHaveCSS("font-size", "100px");

    // toHaveAttribute
    const input = page.getByPlaceholder("What needs to be done?");
    await expect(input).toHaveAttribute(
      "placeholder",
      "What needs to be done?",
    );
  });

  // ──────────────────────────────────────
  // GENERIC ASSERTIONS (non-web)
  // ──────────────────────────────────────
  test("Generic JavaScript assertions", async ({ page }) => {
    // These are standard assertions, NOT auto-retried
    const value = 42;
    expect(value).toBe(42);
    expect(value).toBeGreaterThan(40);
    expect(value).toBeLessThan(50);

    const text = "Hello Playwright";
    expect(text).toContain("Playwright");
    expect(text).toMatch(/Hello/);

    const arr = [1, 2, 3];
    expect(arr).toHaveLength(3);
    expect(arr).toContain(2);
    expect(arr).toEqual([1, 2, 3]);

    const obj = { name: "Test", count: 5 };
    expect(obj).toEqual({ name: "Test", count: 5 });
    expect(obj).toHaveProperty("name");
    expect(obj).toMatchObject({ name: "Test" });

    // Truthiness
    expect(true).toBeTruthy();
    expect(0).toBeFalsy();
    expect(null).toBeNull();
    expect(undefined).toBeUndefined();
  });
});

// ──────────────────────────────────────
// SOFT ASSERTIONS
// ──────────────────────────────────────
test.describe("Soft Assertions", () => {
  test("Soft assertions - test continues even if assertion fails", async ({
    page,
  }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Soft assert test");
    await input.press("Enter");

    // SOFT assertions — test keeps running even if one fails
    // All failures are collected and reported at the end
    await expect.soft(page).toHaveTitle("React • TodoMVC");
    await expect.soft(page.getByTestId("todo-item")).toHaveCount(1);
    await expect
      .soft(page.getByTestId("todo-item"))
      .toContainText("Soft assert test");

    // This is useful when you want to check multiple things
    // and see ALL failures at once instead of stopping at the first one
  });

  test("Mix of soft and hard assertions", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Soft assertion — won't stop test if it fails
    await expect.soft(page).toHaveTitle("React • TodoMVC");

    // Hard assertion — WILL stop the test if it fails
    await expect(page.getByPlaceholder("What needs to be done?")).toBeVisible();

    // More soft assertions
    await expect.soft(page.locator("h1")).toHaveText("todos");
  });
});

// ──────────────────────────────────────
// NEGATED ASSERTIONS
// ──────────────────────────────────────
test.describe("Negated Assertions (not.)", () => {
  test("Using not for negative assertions", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // not.toBeVisible — element should NOT be visible
    await expect(page.locator(".footer")).not.toBeVisible();

    // not.toHaveText — text should NOT match
    await expect(page.locator("h1")).not.toHaveText("Not Todos");

    // not.toHaveCount — count should NOT be this
    await expect(page.getByTestId("todo-item")).not.toHaveCount(5);
  });
});
