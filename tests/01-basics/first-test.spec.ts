import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 1: Playwright Basics - First Test
 *
 * This is your FIRST Playwright test!
 * Yeh test TodoMVC app pe navigate karta hai aur basic checks karta hai.
 *
 * Key Concepts:
 * - test() function defines a test case
 * - expect() is used for assertions
 * - page object is automatically provided by Playwright
 * - async/await is used because browser actions are asynchronous
 */

test.describe("My First Playwright Tests", () => {
  test("should navigate to TodoMVC and verify title", async ({ page }) => {
    // Step 1: Navigate to the app
    await page.goto("https://demo.playwright.dev/todomvc");

    // Step 2: Verify the page title
    await expect(page).toHaveTitle("React • TodoMVC");
  });

  test("should have the correct URL", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Verify URL contains 'todomvc'
    expect(page.url()).toContain("todomvc");
  });

  test("should display the new todo input field", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Use getByPlaceholder to find the input
    const input = page.getByPlaceholder("What needs to be done?");
    await expect(input).toBeVisible();
  });

  test("should add a new todo item", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Type a todo and press Enter
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Learn Playwright");
    await input.press("Enter");

    // Verify the todo was added
    const todoItem = page.getByTestId("todo-item");
    await expect(todoItem).toHaveText("Learn Playwright");
  });

  test("should add multiple todo items", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    const items = [
      "Learn Playwright",
      "Practice TypeScript",
      "Build Framework",
    ];
    const input = page.getByPlaceholder("What needs to be done?");

    for (const item of items) {
      await input.fill(item);
      await input.press("Enter");
    }

    // Verify count
    const todoItems = page.getByTestId("todo-item");
    await expect(todoItems).toHaveCount(3);
  });

  test("should mark a todo as completed", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add a todo
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Complete this task");
    await input.press("Enter");

    // Mark it as completed
    const checkbox = page.getByRole("checkbox", { name: "Toggle Todo" });
    await checkbox.check();

    // Verify it's checked
    await expect(checkbox).toBeChecked();
  });
});
