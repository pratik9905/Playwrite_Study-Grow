import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14F: Multiple Tabs & Windows
 *
 * Multiple tabs/windows — Playwright mein har tab ek alag Page object hai.
 *
 * Key concept: context.waitForEvent('page') se naya tab capture karte hain.
 *
 * Interview Answer:
 * "In Playwright, when a new tab or window opens, we capture it using
 *  context.waitForEvent('page'). Each tab is a separate Page object.
 *  We can then interact with both tabs independently."
 */

test.describe("Multiple Tabs & Windows", () => {
  test("Handle new tab opened by click", async ({ page, context }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern: capture new tab/window
    // 1. Start waiting for the new page BEFORE the action that triggers it
    // const newPagePromise = context.waitForEvent('page');

    // 2. Click the link that opens a new tab
    // await page.getByRole('link', { name: 'Open new tab' }).click();

    // 3. Get the new page object
    // const newPage = await newPagePromise;
    // await newPage.waitForLoadState();

    // 4. Interact with the new tab
    // await expect(newPage).toHaveTitle('New Tab Title');
    // await newPage.locator('#some-element').click();

    // 5. Switch back to original tab (it's still the same 'page' object)
    // await page.bringToFront();

    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Open multiple pages in same context", async ({ context }) => {
    // Create multiple pages (tabs) programmatically
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    // Navigate each page independently
    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    // Interact with page1
    await page1.getByPlaceholder("What needs to be done?").fill("Page 1 task");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");

    // Interact with page2
    await page2.getByPlaceholder("What needs to be done?").fill("Page 2 task");
    await page2.getByPlaceholder("What needs to be done?").press("Enter");

    // Verify independently
    await expect(page1.getByTestId("todo-item")).toHaveText("Page 1 task");
    await expect(page2.getByTestId("todo-item")).toHaveText("Page 2 task");

    // Close pages
    await page1.close();
    await page2.close();
  });

  test("Handle popups", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern for popups:
    // const popupPromise = page.waitForEvent('popup');
    // await page.getByRole('button', { name: 'Open popup' }).click();
    // const popup = await popupPromise;
    // await popup.waitForLoadState();
    // await expect(popup).toHaveTitle('Popup Title');
    // await popup.close();

    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Context isolation between tabs", async ({ browser }) => {
    // Different contexts = different sessions (isolated cookies, localStorage)
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    // Add item in context1
    await page1.getByPlaceholder("What needs to be done?").fill("Context 1");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");

    // Context 2 is isolated — no items
    await expect(page2.getByTestId("todo-item")).toHaveCount(0);

    await context1.close();
    await context2.close();
  });
});
