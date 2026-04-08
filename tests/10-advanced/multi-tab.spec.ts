import { test, expect, Page, BrowserContext } from "@playwright/test";

/**
 * 📘 Topic 14F: Multiple Tabs, Windows & Popups — Complete Guide
 *
 * Playwright mein har tab/window ek alag Page object hota hai.
 * Yeh Selenium se bahut alag hai — Playwright mein koi "switchTo()" nahi hota.
 *
 * Key Concepts:
 * - context.waitForEvent('page') — naya tab capture karne ke liye
 * - page.waitForEvent('popup') — popup capture karne ke liye
 * - context.pages() — sabhi open tabs ki list
 * - page.bringToFront() — tab ko focus mein laana
 * - context.newPage() — programmatically naya tab banana
 *
 * Interview Answer:
 * "In Playwright, each tab/window is a separate Page object. When a click opens
 *  a new tab, we use context.waitForEvent('page') to capture it. We can interact
 *  with multiple tabs simultaneously without switching — each Page object is
 *  independent. For popups, we use page.waitForEvent('popup'). For isolation,
 *  we create separate BrowserContexts."
 */

// ==================== 1. CAPTURING NEW TABS ====================

test.describe("1. Capturing New Tabs", () => {
  test("Capture new tab opened by target=_blank link", async ({
    context,
    page,
  }) => {
    // The-Internet has a link that opens a new window/tab
    await page.goto("https://the-internet.herokuapp.com/windows", {
      timeout: 30000,
    });

    // IMPORTANT: Start waiting BEFORE the click that triggers the new tab
    const newPagePromise = context.waitForEvent("page");
    await page.getByText("Click Here").click();

    // Get the new Page object
    const newPage = await newPagePromise;
    await newPage.waitForLoadState();

    // Verify new tab content
    await expect(newPage.locator("h3")).toHaveText("New Window");
    expect(newPage.url()).toContain("/windows/new");

    // Original tab is still accessible
    await expect(page.locator("h3")).toHaveText("Opening a new window");
  });

  test("Handle multiple new tabs opened sequentially", async ({
    context,
    page,
  }) => {
    await page.goto("https://the-internet.herokuapp.com/windows");

    // Open first new tab
    const page2Promise = context.waitForEvent("page");
    await page.getByText("Click Here").click();
    const page2 = await page2Promise;
    await page2.waitForLoadState();

    // Go back to original tab and open another
    await page.bringToFront();

    const page3Promise = context.waitForEvent("page");
    await page.getByText("Click Here").click();
    const page3 = await page3Promise;
    await page3.waitForLoadState();

    // We now have 3 pages open
    const allPages = context.pages();
    expect(allPages.length).toBe(3);

    // Each page is independently accessible
    await expect(page.locator("h3")).toHaveText("Opening a new window");
    await expect(page2.locator("h3")).toHaveText("New Window");
    await expect(page3.locator("h3")).toHaveText("New Window");

    // Clean up
    await page3.close();
    await page2.close();
  });

  test("Wait for tab with timeout", async ({ context, page }) => {
    await page.goto("https://the-internet.herokuapp.com/windows");

    // Set a timeout for waiting for the new tab
    const newPagePromise = context.waitForEvent("page", { timeout: 10000 });
    await page.getByText("Click Here").click();

    const newPage = await newPagePromise;
    await newPage.waitForLoadState();
    await expect(newPage.locator("h3")).toHaveText("New Window");
  });
});

// ==================== 2. PROGRAMMATIC TAB CREATION ====================

test.describe("2. Creating Tabs Programmatically", () => {
  test("Create and manage multiple tabs in same context", async ({
    context,
  }) => {
    // Create 3 tabs programmatically — they share cookies/localStorage
    const page1 = await context.newPage();
    const page2 = await context.newPage();
    const page3 = await context.newPage();

    // Navigate each to different sites
    await Promise.all([
      page1.goto("https://demo.playwright.dev/todomvc"),
      page2.goto("https://the-internet.herokuapp.com/"),
      page3.goto("https://demo.playwright.dev/todomvc"),
    ]);

    // Interact with each independently
    await page1.getByPlaceholder("What needs to be done?").fill("Tab 1 task");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");

    await page3.getByPlaceholder("What needs to be done?").fill("Tab 3 task");
    await page3.getByPlaceholder("What needs to be done?").press("Enter");

    // Verify each tab has its own state
    await expect(page1.getByTestId("todo-item")).toHaveText("Tab 1 task");
    await expect(page3.getByTestId("todo-item")).toHaveText("Tab 3 task");

    // Verify the middle tab has different content entirely
    await expect(page2.locator("h1")).toHaveText("Welcome to the-internet");

    // List all pages in context
    expect(context.pages().length).toBe(3);

    await page1.close();
    await page2.close();
    await page3.close();
  });

  test("Transfer data between tabs via shared context", async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    // Navigate both to same app
    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    // Add item on page1
    await page1.getByPlaceholder("What needs to be done?").fill("Shared task");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");

    // TodoMVC uses localStorage — page2 has its own instance so won't see it
    // But we can read from page1 and use in page2
    const todoText = await page1.getByTestId("todo-item").first().textContent();

    // Use the data in page2
    await page2
      .getByPlaceholder("What needs to be done?")
      .fill(`Copy of: ${todoText}`);
    await page2.getByPlaceholder("What needs to be done?").press("Enter");

    await expect(page2.getByTestId("todo-item")).toHaveText(
      "Copy of: Shared task",
    );

    await page1.close();
    await page2.close();
  });
});

// ==================== 3. POPUP HANDLING ====================

test.describe("3. Popup Handling", () => {
  test("Capture popup window using page.waitForEvent", async ({ page }) => {
    // Use JavaScript to simulate a popup — real-world pattern
    await page.goto("https://demo.playwright.dev/todomvc");

    // Inject a button that opens a popup
    await page.evaluate(() => {
      const btn = document.createElement("button");
      btn.id = "open-popup";
      btn.textContent = "Open Popup";
      btn.onclick = () =>
        window.open(
          "https://demo.playwright.dev/todomvc",
          "popup",
          "width=400,height=300",
        );
      document.body.prepend(btn);
    });

    // Capture the popup
    const popupPromise = page.waitForEvent("popup");
    await page.locator("#open-popup").click();
    const popup = await popupPromise;
    await popup.waitForLoadState();

    // Interact with popup
    await popup.getByPlaceholder("What needs to be done?").fill("Popup task");
    await popup.getByPlaceholder("What needs to be done?").press("Enter");
    await expect(popup.getByTestId("todo-item")).toHaveText("Popup task");

    // Close popup and verify original page still works
    await popup.close();
    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Handle popup with specific URL pattern", async ({ page, context }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // You can filter events by predicate
    const popupPromise = page.waitForEvent("popup", (popup: Page) => {
      return popup.url().includes("todomvc");
    });

    // Trigger popup via JS
    await page.evaluate(() => {
      window.open("https://demo.playwright.dev/todomvc", "_blank");
    });

    const popup = await popupPromise;
    await popup.waitForLoadState();
    expect(popup.url()).toContain("todomvc");
    await popup.close();
  });
});

// ==================== 4. CONTEXT ISOLATION ====================

test.describe("4. Context Isolation Between Tabs", () => {
  test("Different contexts have isolated storage", async ({ browser }) => {
    // Create two completely isolated contexts
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    // Add todos in context1
    await page1
      .getByPlaceholder("What needs to be done?")
      .fill("Context 1 task");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");

    // Context 2 is fully isolated — no todos visible
    await expect(page2.getByTestId("todo-item")).toHaveCount(0);
    await expect(page1.getByTestId("todo-item")).toHaveCount(1);

    // Set localStorage in context1
    await page1.evaluate(() => {
      localStorage.setItem("testKey", "context1Value");
    });

    // Context2 won't have it
    const value = await page2.evaluate(() => localStorage.getItem("testKey"));
    expect(value).toBeNull();

    await context1.close();
    await context2.close();
  });

  test("Context with specific options (viewport, permissions)", async ({
    browser,
  }) => {
    // Create context with mobile viewport
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 812 },
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) Mobile",
    });

    // Create context with desktop viewport
    const desktopContext = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
    });

    const mobilePage = await mobileContext.newPage();
    const desktopPage = await desktopContext.newPage();

    await mobilePage.goto("https://demo.playwright.dev/todomvc");
    await desktopPage.goto("https://demo.playwright.dev/todomvc");

    // Both work independently with different viewports
    const mobileViewport = mobilePage.viewportSize();
    const desktopViewport = desktopPage.viewportSize();

    expect(mobileViewport?.width).toBe(375);
    expect(desktopViewport?.width).toBe(1920);

    await mobileContext.close();
    await desktopContext.close();
  });
});

// ==================== 5. TAB MANAGEMENT PATTERNS ====================

test.describe("5. Tab Management Patterns", () => {
  test("Bring tab to front (focus)", async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    // page2 is currently in front. Bring page1 to focus
    await page1.bringToFront();

    // Both pages remain fully interactive regardless of focus
    await page1.getByPlaceholder("What needs to be done?").fill("Front page");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");
    await expect(page1.getByTestId("todo-item")).toHaveCount(1);

    await page1.close();
    await page2.close();
  });

  test("Close tab and verify remaining tabs", async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();
    const page3 = await context.newPage();

    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");
    await page3.goto("https://demo.playwright.dev/todomvc");

    expect(context.pages().length).toBe(3);

    // Close the middle tab
    await page2.close();
    expect(context.pages().length).toBe(2);

    // Remaining tabs still work
    await page1.getByPlaceholder("What needs to be done?").fill("Still here");
    await page1.getByPlaceholder("What needs to be done?").press("Enter");
    await expect(page1.getByTestId("todo-item")).toHaveCount(1);

    await page1.close();
    await page3.close();
  });

  test("Listen for page close events", async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    await page1.goto("https://demo.playwright.dev/todomvc");
    await page2.goto("https://demo.playwright.dev/todomvc");

    let closedPageUrl = "";
    page2.on("close", () => {
      closedPageUrl = page2.url();
    });

    await page2.close();
    expect(closedPageUrl).toContain("todomvc");

    await page1.close();
  });

  test("Iterate over all open pages", async ({ context }) => {
    const urls = [
      "https://demo.playwright.dev/todomvc",
      "https://the-internet.herokuapp.com/",
    ];

    const pages: Page[] = [];
    for (const url of urls) {
      const p = await context.newPage();
      await p.goto(url);
      pages.push(p);
    }

    // Iterate all pages
    const allPages = context.pages();
    const allUrls = allPages.map((p) => p.url());

    expect(allUrls.some((u) => u.includes("todomvc"))).toBe(true);
    expect(allUrls.some((u) => u.includes("the-internet"))).toBe(true);

    for (const p of pages) {
      await p.close();
    }
  });
});

// ==================== 6. CROSS-TAB COMMUNICATION ====================

test.describe("6. Advanced Multi-Tab Patterns", () => {
  test("Parallel actions on multiple tabs", async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    // Navigate both in parallel
    await Promise.all([
      page1.goto("https://demo.playwright.dev/todomvc"),
      page2.goto("https://demo.playwright.dev/todomvc"),
    ]);

    // Add todos in parallel
    await Promise.all([
      (async () => {
        await page1
          .getByPlaceholder("What needs to be done?")
          .fill("Parallel 1");
        await page1.getByPlaceholder("What needs to be done?").press("Enter");
      })(),
      (async () => {
        await page2
          .getByPlaceholder("What needs to be done?")
          .fill("Parallel 2");
        await page2.getByPlaceholder("What needs to be done?").press("Enter");
      })(),
    ]);

    // Verify in parallel
    await Promise.all([
      expect(page1.getByTestId("todo-item")).toHaveText("Parallel 1"),
      expect(page2.getByTestId("todo-item")).toHaveText("Parallel 2"),
    ]);

    await page1.close();
    await page2.close();
  });

  test("Save and restore state via storageState", async ({ browser }) => {
    // Setup: create a context and add some state
    const setupContext = await browser.newContext();
    const setupPage = await setupContext.newPage();
    await setupPage.goto("https://demo.playwright.dev/todomvc");

    // Add some localStorage data
    await setupPage.evaluate(() => {
      localStorage.setItem("user", JSON.stringify({ name: "TestUser" }));
    });

    // Save the storage state
    const storage = await setupContext.storageState();
    await setupContext.close();

    // Restore: create a new context with the saved state
    const restoredContext = await browser.newContext({
      storageState: storage,
    });
    const restoredPage = await restoredContext.newPage();
    await restoredPage.goto("https://demo.playwright.dev/todomvc");

    // The localStorage is preserved
    const user = await restoredPage.evaluate(() =>
      localStorage.getItem("user"),
    );
    expect(JSON.parse(user!)).toEqual({ name: "TestUser" });

    await restoredContext.close();
  });
});
