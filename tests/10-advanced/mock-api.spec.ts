import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14G: Mock API Responses
 *
 * Mocking — fake API responses use karna taaki:
 * 1. UI ko test kar sake bina real backend ke
 * 2. Edge cases test kar sake (errors, empty data, huge data)
 * 3. Tests fast aur reliable banaye
 *
 * Interview Answer:
 * "API mocking means intercepting network requests and providing fake responses.
 *  In Playwright, we use page.route() to intercept URLs and route.fulfill()
 *  to return mock data. This is essential for testing error states, edge cases,
 *  and making tests independent of backend availability."
 */

test.describe("API Mocking", () => {
  test("Mock a successful API response", async ({ page }) => {
    // Mock the API before navigating
    await page.route("**/api/products", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          products: [
            { id: 1, name: "Mock Product 1", price: 29.99 },
            { id: 2, name: "Mock Product 2", price: 49.99 },
          ],
        }),
      });
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    // Verify the mock works
    const response = await page.request.get("https://example.com/api/products");
    const body = await response.json();
    expect(body.products).toHaveLength(2);
    expect(body.products[0].name).toBe("Mock Product 1");
  });

  test("Mock an error response", async ({ page }) => {
    await page.route("**/api/data", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Internal Server Error" }),
      });
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    const response = await page.request.get("https://example.com/api/data");
    expect(response.status()).toBe(500);
    const body = await response.json();
    expect(body.error).toBe("Internal Server Error");
  });

  test("Mock empty data response", async ({ page }) => {
    await page.route("**/api/items", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [], total: 0 }),
      });
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    const response = await page.request.get("https://example.com/api/items");
    const body = await response.json();
    expect(body.items).toHaveLength(0);
  });

  test("Mock with delay (simulate slow network)", async ({ page }) => {
    await page.route("**/api/slow", async (route) => {
      // Add 1 second delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: "Delayed response" }),
      });
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    const startTime = Date.now();
    const response = await page.request.get("https://example.com/api/slow");
    const elapsed = Date.now() - startTime;

    expect(response.status()).toBe(200);
    expect(elapsed).toBeGreaterThanOrEqual(900); // At least ~1s delay
  });

  test("Conditionally mock based on request", async ({ page }) => {
    await page.route("**/api/users/**", async (route) => {
      const url = route.request().url();

      if (url.endsWith("/1")) {
        await route.fulfill({
          status: 200,
          body: JSON.stringify({ id: 1, name: "Admin User" }),
        });
      } else if (url.endsWith("/999")) {
        await route.fulfill({
          status: 404,
          body: JSON.stringify({ error: "User not found" }),
        });
      } else {
        // Let other requests through
        await route.continue();
      }
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    const response1 = await page.request.get("https://example.com/api/users/1");
    expect(response1.status()).toBe(200);
    const body1 = await response1.json();
    expect(body1.name).toBe("Admin User");

    const response404 = await page.request.get(
      "https://example.com/api/users/999",
    );
    expect(response404.status()).toBe(404);
  });

  test("Remove mock (unroute)", async ({ page }) => {
    const mockHandler = async (route: any) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ mocked: true }),
      });
    };

    // Add mock
    await page.route("**/api/test", mockHandler);

    await page.goto("https://demo.playwright.dev/todomvc");

    // Mock is active
    let response = await page.request.get("https://example.com/api/test");
    let body = await response.json();
    expect(body.mocked).toBe(true);

    // Remove mock
    await page.unroute("**/api/test", mockHandler);

    await expect(page.locator("h1")).toHaveText("todos");
  });
});
