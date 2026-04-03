import { test, expect } from "../../fixtures/custom-fixtures";

/**
 * 📘 Topic 7B: Custom Fixtures
 *
 * Custom fixtures — apne khud ke fixtures bana sakte ho!
 *
 * Built-in fixtures: page, context, browser, request
 * Custom fixtures: kuch bhi — pre-configured page, logged-in session, test data, etc.
 *
 * Benefits:
 * - Reuse setup logic across tests without repeating code
 * - Automatic cleanup (teardown)
 * - Type-safe — TypeScript tells you what fixtures are available
 */

test.describe("Custom Fixtures Tests", () => {
  test("todoPage fixture - pre-navigated page", async ({ todoPage }) => {
    // todoPage is already navigated to TodoMVC app!
    // No need to call page.goto() — fixture handles it

    const input = todoPage.getByPlaceholder("What needs to be done?");
    await input.fill("Custom fixture test");
    await input.press("Enter");

    await expect(todoPage.getByTestId("todo-item")).toHaveCount(1);
  });

  test("authenticatedPage fixture - pre-set auth state", async ({
    authenticatedPage,
  }) => {
    // authenticatedPage has localStorage set with fake auth token
    // Useful for testing authenticated flows

    // Verify localStorage was set
    const authToken = await authenticatedPage.evaluate(() =>
      localStorage.getItem("auth_token"),
    );
    expect(authToken).toBe("fake-test-token");

    const user = await authenticatedPage.evaluate(() =>
      localStorage.getItem("user"),
    );
    expect(user).toContain("Test User");
  });

  test("Can still use regular page fixture", async ({ page }) => {
    // You can mix custom and built-in fixtures
    await page.goto("https://demo.playwright.dev/todomvc");
    await expect(page.locator("h1")).toHaveText("todos");
  });
});
