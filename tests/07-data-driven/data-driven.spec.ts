import { test, expect } from "@playwright/test";
import * as path from "path";
import * as fs from "fs";

/**
 * 📘 Topic 8: Test Data Management
 *
 * Test data kaise manage karte hain? — 3 tarike hain:
 * 1. JSON files — Static test data (most common)
 * 2. Environment variables — Sensitive/config data (.env file)
 * 3. Inline data — Small datasets directly in test
 *
 * Data-Driven Testing — Same test, multiple data sets!
 * Ek test likhte ho, usse multiple inputs ke saath run karte ho.
 *
 * Interview Answer:
 * "Data-driven testing means separating test data from test logic.
 *  We store data in JSON/CSV files and iterate over it in tests.
 *  This allows running the same test with different inputs without duplicating code."
 */

// Load test data from JSON file
const testDataPath = path.resolve(__dirname, "../../test-data/users.json");
const testData = JSON.parse(fs.readFileSync(testDataPath, "utf-8"));

test.describe("Data-Driven Tests with JSON", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  test("Use data from JSON file", async ({ page }) => {
    const user = testData.validUser;

    // Use the data in your test
    await page
      .getByPlaceholder("What needs to be done?")
      .fill(`Task for ${user.firstName} ${user.lastName}`);
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    await expect(page.getByTestId("todo-item")).toContainText(
      `Task for ${user.firstName}`,
    );
  });

  // ──────────────────────────────────────
  // PARAMETERIZED TESTS — Same test, multiple data
  // ──────────────────────────────────────
  const todoItems = [
    "Buy groceries",
    "Read a book",
    "Exercise daily",
    "Learn TypeScript",
  ];

  for (const item of todoItems) {
    test(`Add todo: "${item}"`, async ({ page }) => {
      await page.getByPlaceholder("What needs to be done?").fill(item);
      await page.getByPlaceholder("What needs to be done?").press("Enter");

      await expect(page.getByTestId("todo-item")).toContainText(item);
    });
  }
});

test.describe("Data-Driven Login Scenarios", () => {
  // Iterate over login test data from JSON
  const loginScenarios = testData.loginTestData;

  for (const scenario of loginScenarios) {
    test(`Login scenario: ${scenario.scenario}`, async ({ page }) => {
      await page.goto("https://demo.playwright.dev/todomvc");

      // We'll simulate testing with the data
      // (Using TodoMVC since we don't have a real login page for this demo)
      const description = `User: ${scenario.email} | Expected: ${scenario.expectedResult}`;

      await page.getByPlaceholder("What needs to be done?").fill(description);
      await page.getByPlaceholder("What needs to be done?").press("Enter");

      await expect(page.getByTestId("todo-item")).toContainText(scenario.email);
    });
  }
});

test.describe("Environment Variables", () => {
  test("Read from environment variables", async ({ page }) => {
    // These come from .env file (loaded via dotenv in playwright.config.ts)
    const baseUrl =
      process.env.BASE_URL || "https://demo.playwright.dev/todomvc";
    const testEnv = process.env.TEST_ENV || "local";

    console.log(`Running in environment: ${testEnv}`);
    console.log(`Base URL: ${baseUrl}`);

    await page.goto(baseUrl);
    await expect(page).toHaveURL(
      new RegExp(baseUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
  });

  test("Use env vars for configuration", async ({ page }) => {
    const username = process.env.TEST_USERNAME || "defaultuser";
    const password = process.env.TEST_PASSWORD || "defaultpass";

    // Use credentials from env (not hardcoded — security best practice!)
    console.log(`Using test user: ${username}`);

    await page.goto("https://demo.playwright.dev/todomvc");
    await page
      .getByPlaceholder("What needs to be done?")
      .fill(`Login as ${username}`);
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    await expect(page.getByTestId("todo-item")).toContainText(username);
  });
});

test.describe("Inline Test Data", () => {
  // Use arrays of objects for inline data
  const testCases = [
    { input: "Short", expectedLength: 1 },
    { input: "Two items|Second item", expectedLength: 2 },
    { input: "A|B|C", expectedLength: 3 },
  ];

  for (const tc of testCases) {
    test(`Add ${tc.expectedLength} todo(s)`, async ({ page }) => {
      await page.goto("https://demo.playwright.dev/todomvc");
      const input = page.getByPlaceholder("What needs to be done?");

      const items = tc.input.split("|");
      for (const item of items) {
        await input.fill(item);
        await input.press("Enter");
      }

      await expect(page.getByTestId("todo-item")).toHaveCount(
        tc.expectedLength,
      );
    });
  }
});
