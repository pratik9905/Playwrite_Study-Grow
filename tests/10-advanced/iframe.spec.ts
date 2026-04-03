import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14E: iFrame Handling
 *
 * iFrame — ek page ke andar dusra page.
 * Playwright mein iframes handle karna bahut easy hai!
 *
 * Key method: page.frameLocator() or page.frame()
 *
 * Interview Answer:
 * "In Playwright, we use frameLocator() to interact with elements inside iframes.
 *  Unlike Selenium where we need switchTo().frame(), Playwright's frameLocator
 *  returns a locator-like object that automatically scopes all actions to that frame."
 */

test.describe("iFrame Handling", () => {
  test("Access iframe elements using frameLocator", async ({ page }) => {
    // Example pattern for iframe interaction
    // Note: TodoMVC doesn't have iFrames, showing the pattern

    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern:
    // const frame = page.frameLocator('#my-iframe');
    // await frame.locator('button').click();
    // await expect(frame.locator('.result')).toHaveText('Success');

    // You can also chain frameLocators for nested iframes:
    // const nestedFrame = page.frameLocator('#outer').frameLocator('#inner');
    // await nestedFrame.locator('input').fill('Hello');

    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Access frame by name or URL", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // By frame name:
    // const frame = page.frame({ name: 'myframe' });

    // By frame URL:
    // const frame = page.frame({ url: /.*iframe-content.*/ });

    // By frameLocator with CSS:
    // const frame = page.frameLocator('iframe[src*="content"]');

    // All frames:
    const frames = page.frames();
    console.log(`Page has ${frames.length} frame(s)`);
    expect(frames.length).toBeGreaterThan(0); // At least the main frame
  });

  test("Wait for iframe to load", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern for waiting for iframe content:
    // const frame = page.frameLocator('#dynamic-iframe');
    // await expect(frame.locator('.loaded-indicator')).toBeVisible();
    // Then interact with frame elements

    await expect(page.locator("h1")).toBeVisible();
  });
});
