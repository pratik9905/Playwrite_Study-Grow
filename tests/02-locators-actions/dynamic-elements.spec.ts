import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 3B: Handling Dynamic Elements
 *
 * Dynamic elements — yeh woh elements hain jo page pe dynamically bante/badte hain.
 * Jaise list items, ajax responses, conditional elements etc.
 *
 * Best Practices:
 * 1. Use robust locators that don't depend on position
 * 2. Use filter() and has() for dynamic lists
 * 3. Let Playwright's auto-waiting handle timing
 * 4. Use waitForSelector only when absolutely needed
 */

test.describe("Handling Dynamic Elements", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  test("Handle dynamically added elements", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Initially no items
    await expect(page.getByTestId("todo-item")).toHaveCount(0);

    // Dynamically add items
    await input.fill("Dynamic Item 1");
    await input.press("Enter");

    // The element now DYNAMICALLY exists — Playwright auto-waits for it
    await expect(page.getByTestId("todo-item").first()).toBeVisible();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);

    // Add more dynamically
    await input.fill("Dynamic Item 2");
    await input.press("Enter");

    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });

  test("Filter elements from a dynamic list", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Add multiple items
    const items = ["Milk", "Eggs", "Bread", "Milk Powder", "Butter"];
    for (const item of items) {
      await input.fill(item);
      await input.press("Enter");
    }

    // Filter to find specific items containing "Milk"
    const milkItems = page.getByTestId("todo-item").filter({ hasText: "Milk" });
    await expect(milkItems).toHaveCount(2); // "Milk" and "Milk Powder"

    // Get exact match
    const exactMilk = page
      .getByTestId("todo-item")
      .filter({ hasText: /^Milk$/ });
    await expect(exactMilk).toHaveCount(1);
  });

  test("Handle elements that appear/disappear", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Footer (with count) doesn't exist initially
    const footer = page.locator(".footer");
    await expect(footer).not.toBeVisible();

    // Add a todo — footer APPEARS dynamically
    await input.fill("New task");
    await input.press("Enter");
    await expect(footer).toBeVisible();

    // Delete all items — footer DISAPPEARS
    const todoItem = page.getByTestId("todo-item");
    await todoItem.hover();
    await todoItem.getByRole("button", { name: "Delete" }).click();
    await expect(footer).not.toBeVisible();
  });

  test("Handle conditional elements based on state", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Add a todo and complete it
    await input.fill("Complete me");
    await input.press("Enter");
    await page.getByTestId("todo-item").getByRole("checkbox").check();

    // "Clear completed" button appears ONLY when there are completed items
    const clearBtn = page.getByRole("button", { name: "Clear completed" });
    await expect(clearBtn).toBeVisible();

    // Clear completed items
    await clearBtn.click();

    // Button should disappear
    await expect(clearBtn).not.toBeVisible();
  });

  test("Using locator.nth() for dynamic lists", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Add items
    const items = ["Alpha", "Beta", "Gamma"];
    for (const item of items) {
      await input.fill(item);
      await input.press("Enter");
    }

    // Access by index
    const todoItems = page.getByTestId("todo-item");
    await expect(todoItems.nth(0)).toContainText("Alpha");
    await expect(todoItems.nth(1)).toContainText("Beta");
    await expect(todoItems.nth(2)).toContainText("Gamma");

    // first() and last() shortcuts
    await expect(todoItems.first()).toContainText("Alpha");
    await expect(todoItems.last()).toContainText("Gamma");
  });

  test("Handle changing attribute values", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Check me");
    await input.press("Enter");

    const todoItem = page.getByTestId("todo-item");
    const checkbox = todoItem.getByRole("checkbox");

    // Before checking — item is NOT completed
    await expect(checkbox).not.toBeChecked();

    // After checking — class/attribute changes dynamically
    await checkbox.check();
    await expect(checkbox).toBeChecked();

    // The list item gets a 'completed' class dynamically
    // We can verify CSS classes if needed
    await expect(todoItem).toHaveClass(/completed/);
  });
});
