import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14A: Network Interception & API Mocking
 *
 * Network interception — Playwright se aap network requests ko intercept,
 * modify, ya mock kar sakte ho — BINA backend change kiye!
 *
 * Use cases:
 * 1. Mock API responses (test UI independently from backend)
 * 2. Simulate error conditions (500, 404, timeout)
 * 3. Modify request/response headers
 * 4. Block resources (images, CSS, ads)
 * 5. Test loading states
 */

test.describe("Network Interception", () => {
  test("Intercept and log network requests", async ({ page }) => {
    // Listen to all requests
    const requests: string[] = [];
    page.on("request", (request) => {
      requests.push(request.url());
    });

    await page.goto("https://demo.playwright.dev/todomvc");

    // Verify we captured some requests
    expect(requests.length).toBeGreaterThan(0);
    console.log(`Captured ${requests.length} requests`);
  });

  test("Block specific resources (images, CSS)", async ({ page }) => {
    // Block images and CSS — speeds up tests!
    await page.route("**/*.{png,jpg,jpeg,gif,svg,css}", (route) =>
      route.abort(),
    );

    await page.goto("https://demo.playwright.dev/todomvc");
    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Mock API response", async ({ page }) => {
    // Mock a specific API endpoint
    await page.route("**/api/users*", async (route) => {
      // Return fake data
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              id: 1,
              first_name: "Mock",
              last_name: "User",
              email: "mock@test.com",
            },
          ],
          total: 1,
          page: 1,
        }),
      });
    });

    // Now any request to /api/users will return our mock data
    const response = await page.request.get("https://reqres.in/api/users");
    const body = await response.json();
    expect(body.data[0].first_name).toBe("Mock");
  });

  test("Simulate server error (500)", async ({ page }) => {
    // Simulate a 500 error for a specific endpoint
    await page.route("**/api/users*", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Internal Server Error" }),
      });
    });

    const response = await page.request.get("https://reqres.in/api/users");
    expect(response.status()).toBe(500);
  });

  test("Modify request headers", async ({ page }) => {
    await page.route("**/todomvc/**", async (route) => {
      // Add custom header to request
      const headers = {
        ...route.request().headers(),
        "x-custom-header": "playwright-test",
      };
      await route.continue({ headers });
    });

    await page.goto("https://demo.playwright.dev/todomvc");
    await expect(page.locator("h1")).toHaveText("todos");
  });

  test("Modify response data", async ({ page }) => {
    await page.route("**/api/users/2", async (route) => {
      // Get the actual response
      const response = await route.fetch();
      const json = await response.json();

      // Modify the response
      json.data.first_name = "Modified";
      json.data.last_name = "Response";

      // Fulfill with modified data
      await route.fulfill({
        response,
        body: JSON.stringify(json),
      });
    });

    const response = await page.request.get("https://reqres.in/api/users/2");
    const body = await response.json();
    expect(body.data.first_name).toBe("Modified");
  });

  test("Wait for specific network response", async ({ page }) => {
    // Start waiting BEFORE triggering the action
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("todomvc") && response.status() === 200,
    );

    await page.goto("https://demo.playwright.dev/todomvc");

    const response = await responsePromise;
    expect(response.status()).toBe(200);
  });
});
