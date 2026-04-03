import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 1: Selectors — The Foundation of Automation
 *
 * Selectors Playwright mein sabse important concept hai!
 * Agar aap selector sahi nahi likhoge, toh test fail hoga.
 *
 * Playwright provides multiple selector strategies:
 * 1. CSS Selectors — Most common
 * 2. XPath — For complex DOM traversal
 * 3. Text Selectors — Find by visible text
 * 4. Role-based Selectors — Accessibility-first (RECOMMENDED)
 * 5. getByTestId — Using data-testid attributes
 * 6. getByPlaceholder — For input fields
 * 7. getByLabel — For labeled form elements
 */

test.describe("Selector Strategies", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  // ──────────────────────────────────────
  // 1. CSS SELECTORS
  // ──────────────────────────────────────
  test("CSS selectors - basic", async ({ page }) => {
    // By tag name
    const header = page.locator("header");
    await expect(header).toBeVisible();

    // By class name
    const newTodo = page.locator(".new-todo");
    await expect(newTodo).toBeVisible();

    // By ID (if available)
    // page.locator('#my-id')

    // By attribute
    const input = page.locator('input[placeholder="What needs to be done?"]');
    await expect(input).toBeVisible();

    // Nested/combined selectors
    const headerInput = page.locator("header .new-todo");
    await expect(headerInput).toBeVisible();
  });

  // ──────────────────────────────────────
  // 2. XPATH SELECTORS
  // ──────────────────────────────────────
  test("XPath selectors", async ({ page }) => {
    // XPath by tag
    const header = page.locator("//header");
    await expect(header).toBeVisible();

    // XPath by attribute
    const input = page.locator(
      '//input[@placeholder="What needs to be done?"]',
    );
    await expect(input).toBeVisible();

    // XPath with text content
    const heading = page.locator('//h1[text()="todos"]');
    await expect(heading).toBeVisible();

    // XPath parent-child
    const headerH1 = page.locator("//header//h1");
    await expect(headerH1).toHaveText("todos");
  });

  // ──────────────────────────────────────
  // 3. TEXT SELECTORS
  // ──────────────────────────────────────
  test("Text selectors", async ({ page }) => {
    // getByText — finds element by its text content
    const heading = page.getByText("todos");
    await expect(heading).toBeVisible();

    // Add a todo to test text matching
    await page.getByPlaceholder("What needs to be done?").fill("Buy groceries");
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    // Find by exact text
    const todo = page.getByText("Buy groceries");
    await expect(todo).toBeVisible();
  });

  // ──────────────────────────────────────
  // 4. ROLE-BASED SELECTORS (RECOMMENDED!)
  // ──────────────────────────────────────
  test("Role-based selectors - accessibility first", async ({ page }) => {
    // getByRole — uses ARIA roles (best practice!)
    const textbox = page.getByRole("textbox");
    await expect(textbox).toBeVisible();

    // Add todos first
    await textbox.fill("Task 1");
    await textbox.press("Enter");

    // Role: checkbox
    const checkbox = page.getByRole("checkbox");
    await expect(checkbox).toBeVisible();

    // Role: heading
    const heading = page.getByRole("heading", { name: "todos" });
    await expect(heading).toBeVisible();

    // Role: link (after adding todos and checking filters)
    const allLink = page.getByRole("link", { name: "All" });
    await expect(allLink).toBeVisible();
  });

  // ──────────────────────────────────────
  // 5. getByTestId
  // ──────────────────────────────────────
  test("getByTestId selectors", async ({ page }) => {
    // Add a todo first
    await page.getByPlaceholder("What needs to be done?").fill("Test item");
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    // getByTestId finds elements with data-testid attribute
    const todoItems = page.getByTestId("todo-item");
    await expect(todoItems).toHaveCount(1);
  });

  // ──────────────────────────────────────
  // 6. getByPlaceholder
  // ──────────────────────────────────────
  test("getByPlaceholder selector", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await expect(input).toBeVisible();
    await expect(input).toBeEditable();
  });

  // ──────────────────────────────────────
  // 7. CHAINING AND FILTERING SELECTORS
  // ──────────────────────────────────────
  test("Chaining and filtering locators", async ({ page }) => {
    // Add multiple todos
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("First task");
    await input.press("Enter");
    await input.fill("Second task");
    await input.press("Enter");

    // Filter: find specific todo from list
    const secondItem = page
      .getByTestId("todo-item")
      .filter({ hasText: "Second task" });
    await expect(secondItem).toBeVisible();

    // nth() — select by index (0-based)
    const firstItem = page.getByTestId("todo-item").nth(0);
    await expect(firstItem).toContainText("First task");

    // first() and last()
    const lastItem = page.getByTestId("todo-item").last();
    await expect(lastItem).toContainText("Second task");
  });

  // ──────────────────────────────────────
  // 8. LOCATOR COUNT & EXISTENCE
  // ──────────────────────────────────────
  test("Checking element count and existence", async ({ page }) => {
    // Before adding — no items
    await expect(page.getByTestId("todo-item")).toHaveCount(0);

    // Add items
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Item 1");
    await input.press("Enter");
    await input.fill("Item 2");
    await input.press("Enter");

    // After adding — 2 items
    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });
});
