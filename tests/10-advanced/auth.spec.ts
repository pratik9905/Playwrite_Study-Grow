import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14C: Authentication Handling
 *
 * Authentication — login state ko tests ke beech share karna.
 *
 * Playwright provides storageState to save and reuse auth state!
 * Isse har test mein login karne ki zarurat nahi hoti.
 *
 * Two approaches:
 * 1. storageState — Save cookies/localStorage to a file
 * 2. beforeEach login — Login in each test (slow but simple)
 */

test.describe("Authentication Patterns", () => {
  test("Save and reuse authentication state", async ({ page, context }) => {
    // Step 1: Perform login
    await page.goto("https://demo.playwright.dev/todomvc");

    // Simulate authentication by setting localStorage
    await page.evaluate(() => {
      localStorage.setItem("auth_token", "my-auth-token-12345");
      localStorage.setItem(
        "user_info",
        JSON.stringify({
          id: 1,
          name: "Test User",
          role: "admin",
        }),
      );
    });

    // Step 2: Save storage state to file
    await context.storageState({ path: "test-data/auth-state.json" });

    // Verify the state was saved
    const token = await page.evaluate(() => localStorage.getItem("auth_token"));
    expect(token).toBe("my-auth-token-12345");
  });

  test("Reuse saved authentication state", async ({ browser }) => {
    // Create a new context with saved auth state
    // In real projects, you'd use this in playwright.config.ts:
    //   use: { storageState: 'test-data/auth-state.json' }

    const context = await browser.newContext({
      // storageState: 'test-data/auth-state.json',
    });
    const page = await context.newPage();

    await page.goto("https://demo.playwright.dev/todomvc");
    await expect(page.locator("h1")).toHaveText("todos");

    await context.close();
  });

  test("Cookie management", async ({ page, context }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add cookies
    await context.addCookies([
      {
        name: "session_id",
        value: "abc123",
        domain: "demo.playwright.dev",
        path: "/",
      },
      {
        name: "user_pref",
        value: "dark_mode",
        domain: "demo.playwright.dev",
        path: "/",
      },
    ]);

    // Get all cookies
    const cookies = await context.cookies();
    const sessionCookie = cookies.find((c) => c.name === "session_id");
    expect(sessionCookie?.value).toBe("abc123");

    // Clear specific cookies
    await context.clearCookies();
    const afterClear = await context.cookies();
    expect(afterClear.find((c) => c.name === "session_id")).toBeUndefined();
  });
});
