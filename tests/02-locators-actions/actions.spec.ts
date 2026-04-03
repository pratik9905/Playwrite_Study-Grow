import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 3: Locators & Actions
 *
 * Actions — yeh woh operations hain jo aap browser mein perform karte ho.
 * Jaise click karna, type karna, hover karna, drag-drop etc.
 *
 * Playwright mein har action auto-wait karta hai (element visible + enabled hone tak wait karta hai).
 */

test.describe("Browser Actions", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  // ──────────────────────────────────────
  // FILL & TYPE
  // ──────────────────────────────────────
  test("fill() - fills an input field (clears first)", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // fill() clears the field first, then types
    await input.fill("Learn Playwright");
    await expect(input).toHaveValue("Learn Playwright");

    // fill() again REPLACES the previous value
    await input.fill("Learn TypeScript");
    await expect(input).toHaveValue("Learn TypeScript");
  });

  test("type() vs fill() - character by character", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // pressSequentially types one character at a time (useful for autocomplete testing)
    await input.pressSequentially("Hello", { delay: 50 });
    await expect(input).toHaveValue("Hello");
  });

  // ──────────────────────────────────────
  // CLICK ACTIONS
  // ──────────────────────────────────────
  test("click() - single click", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Click test");
    await input.press("Enter");

    // Click the checkbox to complete the todo
    const checkbox = page.getByRole("checkbox");
    await checkbox.click();
    await expect(checkbox).toBeChecked();
  });

  test("dblclick() - double click to edit", async ({ page }) => {
    // Add a todo
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Edit me");
    await input.press("Enter");

    // Double-click to enter edit mode
    const todoLabel = page.getByTestId("todo-item").getByText("Edit me");
    await todoLabel.dblclick();

    // Now the edit input should be visible
    const editInput = page.getByTestId("todo-item").getByRole("textbox");
    await editInput.fill("Edited task");
    await editInput.press("Enter");

    // Verify the edit was saved
    await expect(page.getByTestId("todo-item")).toContainText("Edited task");
  });

  // ──────────────────────────────────────
  // CHECK / UNCHECK
  // ──────────────────────────────────────
  test("check() and uncheck()", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Checkbox test");
    await input.press("Enter");

    const checkbox = page.getByRole("checkbox");

    // check() — only checks if not already checked
    await checkbox.check();
    await expect(checkbox).toBeChecked();

    // uncheck() — only unchecks if already checked
    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  // ──────────────────────────────────────
  // KEYBOARD ACTIONS
  // ──────────────────────────────────────
  test("Keyboard actions - press()", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Press Enter to submit
    await input.fill("Task 1");
    await input.press("Enter");

    await input.fill("Task 2");
    await input.press("Enter");

    // Verify both todos added
    await expect(page.getByTestId("todo-item")).toHaveCount(2);

    // Press Escape to cancel editing
    const todoLabel = page.getByTestId("todo-item").first().getByText("Task 1");
    await todoLabel.dblclick();
    const editInput = page
      .getByTestId("todo-item")
      .first()
      .getByRole("textbox");
    await editInput.press("Escape");
  });

  // ──────────────────────────────────────
  // HOVER
  // ──────────────────────────────────────
  test("hover() - reveal hidden elements", async ({ page }) => {
    // Add a todo
    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Hover test");
    await input.press("Enter");

    // Hover over the todo item to reveal the delete button
    const todoItem = page.getByTestId("todo-item");
    await todoItem.hover();

    // The destroy button becomes visible on hover
    const deleteBtn = todoItem.getByRole("button", { name: "Delete" });
    await expect(deleteBtn).toBeVisible();
  });

  // ──────────────────────────────────────
  // FOCUS & BLUR
  // ──────────────────────────────────────
  test("focus() and blur()", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Focus the input
    await input.focus();
    await expect(input).toBeFocused();
  });

  // ──────────────────────────────────────
  // GET ATTRIBUTE & TEXT CONTENT
  // ──────────────────────────────────────
  test("Getting element properties", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // getAttribute
    const placeholderValue = await input.getAttribute("placeholder");
    expect(placeholderValue).toBe("What needs to be done?");

    // textContent
    const heading = page.locator("h1");
    const headingText = await heading.textContent();
    expect(headingText).toBe("todos");

    // innerText (visible text only)
    const headingInnerText = await heading.innerText();
    expect(headingInnerText).toBe("todos");
  });

  // ──────────────────────────────────────
  // MULTIPLE ACTIONS FLOW
  // ──────────────────────────────────────
  test("Complete todo workflow with multiple actions", async ({ page }) => {
    const input = page.getByPlaceholder("What needs to be done?");

    // Add 3 todos
    const todos = ["Buy milk", "Read book", "Write code"];
    for (const todo of todos) {
      await input.fill(todo);
      await input.press("Enter");
    }
    await expect(page.getByTestId("todo-item")).toHaveCount(3);

    // Complete first todo
    await page.getByTestId("todo-item").nth(0).getByRole("checkbox").check();

    // Filter by Active
    await page.getByRole("link", { name: "Active" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(2);

    // Filter by Completed
    await page.getByRole("link", { name: "Completed" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(1);

    // Clear completed
    await page.getByRole("button", { name: "Clear completed" }).click();

    // Back to All — should have 2 remaining
    await page.getByRole("link", { name: "All" }).click();
    await expect(page.getByTestId("todo-item")).toHaveCount(2);
  });
});
