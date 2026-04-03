import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 9: API Testing using Playwright
 *
 * Playwright sirf browser testing nahi — API testing bhi karta hai!
 * request fixture use karke aap GET, POST, PUT, DELETE requests bhej sakte ho.
 *
 * No extra library needed (unlike Selenium where you need RestAssured/Axios separately).
 *
 * We'll use https://reqres.in — a free test API.
 *
 * Interview Answer:
 * "Playwright provides a built-in request context for API testing. We can use
 *  request.get(), request.post(), etc. to make HTTP calls and validate responses.
 *  This is great for:
 *  1. Testing APIs directly
 *  2. Setting up test data via API before UI tests
 *  3. Validating backend after UI actions"
 */

const API_BASE = "https://reqres.in/api";

test.describe("API Testing - GET Requests", () => {
  test("GET - List users", async ({ request }) => {
    // Send GET request
    const response = await request.get(`${API_BASE}/users?page=1`);

    // Validate status code
    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    // Parse response body
    const body = await response.json();

    // Validate response structure
    expect(body).toHaveProperty("data");
    expect(body).toHaveProperty("page", 1);
    expect(body.data.length).toBeGreaterThan(0);

    // Validate first user structure
    const firstUser = body.data[0];
    expect(firstUser).toHaveProperty("id");
    expect(firstUser).toHaveProperty("email");
    expect(firstUser).toHaveProperty("first_name");
    expect(firstUser).toHaveProperty("last_name");
  });

  test("GET - Single user", async ({ request }) => {
    const response = await request.get(`${API_BASE}/users/2`);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.data.id).toBe(2);
    expect(body.data.email).toBeTruthy();
    expect(body.data.first_name).toBeTruthy();
  });

  test("GET - User not found (404)", async ({ request }) => {
    const response = await request.get(`${API_BASE}/users/9999`);

    // Should return 404
    expect(response.status()).toBe(404);
    expect(response.ok()).toBeFalsy();
  });

  test("GET - Validate response headers", async ({ request }) => {
    const response = await request.get(`${API_BASE}/users`);

    // Check content-type header
    const contentType = response.headers()["content-type"];
    expect(contentType).toContain("application/json");
  });
});

test.describe("API Testing - POST Requests", () => {
  test("POST - Create user", async ({ request }) => {
    const response = await request.post(`${API_BASE}/users`, {
      data: {
        name: "Playwright Tester",
        job: "SDET",
      },
    });

    // Should return 201 Created
    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body.name).toBe("Playwright Tester");
    expect(body.job).toBe("SDET");
    expect(body.id).toBeTruthy();
    expect(body.createdAt).toBeTruthy();
  });

  test("POST - Register user (successful)", async ({ request }) => {
    const response = await request.post(`${API_BASE}/register`, {
      data: {
        email: "eve.holt@reqres.in",
        password: "pistol",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("id");
    expect(body).toHaveProperty("token");
  });

  test("POST - Register user (missing password)", async ({ request }) => {
    const response = await request.post(`${API_BASE}/register`, {
      data: {
        email: "eve.holt@reqres.in",
        // no password — should fail
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Missing password");
  });

  test("POST - Login", async ({ request }) => {
    const response = await request.post(`${API_BASE}/login`, {
      data: {
        email: "eve.holt@reqres.in",
        password: "cityslicka",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.token).toBeTruthy();
  });
});

test.describe("API Testing - PUT & DELETE", () => {
  test("PUT - Update user", async ({ request }) => {
    const response = await request.put(`${API_BASE}/users/2`, {
      data: {
        name: "Updated Name",
        job: "Senior SDET",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.name).toBe("Updated Name");
    expect(body.job).toBe("Senior SDET");
    expect(body.updatedAt).toBeTruthy();
  });

  test("PATCH - Partial update", async ({ request }) => {
    const response = await request.patch(`${API_BASE}/users/2`, {
      data: {
        name: "Patched Name",
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.name).toBe("Patched Name");
  });

  test("DELETE - Delete user", async ({ request }) => {
    const response = await request.delete(`${API_BASE}/users/2`);

    // DELETE returns 204 No Content
    expect(response.status()).toBe(204);
  });
});

test.describe("API + UI Integration", () => {
  test("Create data via API, verify in UI", async ({ page, request }) => {
    // Step 1: Use API to set up test data
    const apiResponse = await request.get(`${API_BASE}/users/2`);
    const userData = await apiResponse.json();
    const userName = `${userData.data.first_name} ${userData.data.last_name}`;

    // Step 2: Use that data in the UI test
    await page.goto("https://demo.playwright.dev/todomvc");

    await page
      .getByPlaceholder("What needs to be done?")
      .fill(`Call ${userName}`);
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    await expect(page.getByTestId("todo-item")).toContainText(userName);
  });
});

test.describe("API Response Time Validation", () => {
  test("Validate API response time is under 2 seconds", async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${API_BASE}/users?page=1`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(response.status()).toBe(200);
    expect(responseTime).toBeLessThan(2000);
    console.log(`API response time: ${responseTime}ms`);
  });
});
