import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 2: TypeScript Basics for Automation
 *
 * Yeh file TypeScript concepts demonstrate karti hai jo automation mein use hote hain.
 * Interview mein TypeScript ke questions bahut common hain SDET roles ke liye.
 *
 * Key concepts: Types, Interfaces, Async/Await, Promises, Generics, Enums
 */

// ──────────────────────────────────────
// TYPE DEFINITIONS
// ──────────────────────────────────────

// Basic types
type TestStatus = "passed" | "failed" | "skipped";

// Interface — defines the shape of an object
interface TestResult {
  name: string;
  status: TestStatus;
  duration: number;
  errorMessage?: string; // optional property (? means optional)
}

// Interface for API response
interface ApiUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

interface ApiResponse<T> {
  data: T;
  page: number;
  total: number;
}

// Enum — named constants
enum BrowserType {
  Chromium = "chromium",
  Firefox = "firefox",
  WebKit = "webkit",
}

// ──────────────────────────────────────
// HELPER FUNCTIONS demonstrating TS concepts
// ──────────────────────────────────────

// Function with typed parameters and return type
function createTestResult(
  name: string,
  status: TestStatus,
  duration: number,
): TestResult {
  return { name, status, duration };
}

// Async function returning a Promise
async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return response.json() as Promise<T>;
}

// Function with optional and default parameters
function formatTestName(
  name: string,
  prefix: string = "TEST",
  id?: number,
): string {
  const idPart = id !== undefined ? `#${id}` : "";
  return `[${prefix}${idPart}] ${name}`;
}

// Generic function
function getFirstItem<T>(items: T[]): T | undefined {
  return items.length > 0 ? items[0] : undefined;
}

// ──────────────────────────────────────
// TESTS
// ──────────────────────────────────────

test.describe("TypeScript Concepts for Automation", () => {
  test("Basic types demonstration", async ({ page }) => {
    // String
    const testName: string = "Login Test";

    // Number
    const timeout: number = 5000;

    // Boolean
    const isHeadless: boolean = true;

    // Array
    const browsers: string[] = ["chromium", "firefox", "webkit"];

    // Tuple
    const testInfo: [string, number] = ["Login", 3000];

    expect(testName).toBe("Login Test");
    expect(timeout).toBe(5000);
    expect(isHeadless).toBe(true);
    expect(browsers).toHaveLength(3);
    expect(testInfo[0]).toBe("Login");
  });

  test("Interfaces and type safety", async ({ page }) => {
    const result: TestResult = createTestResult("Login Test", "passed", 1500);

    expect(result.name).toBe("Login Test");
    expect(result.status).toBe("passed");
    expect(result.duration).toBe(1500);
    expect(result.errorMessage).toBeUndefined();

    // With error message
    const failedResult: TestResult = {
      name: "Checkout Test",
      status: "failed",
      duration: 3000,
      errorMessage: "Element not found",
    };
    expect(failedResult.errorMessage).toBe("Element not found");
  });

  test("Enums usage", async ({ page }) => {
    const browser: BrowserType = BrowserType.Chromium;
    expect(browser).toBe("chromium");

    // Enum values are strings
    const allBrowsers = Object.values(BrowserType);
    expect(allBrowsers).toContain("firefox");
  });

  test("Async/Await and Promises", async ({ page }) => {
    // Playwright actions are Promises — we use async/await
    await page.goto("https://demo.playwright.dev/todomvc");

    // Promise.all — run multiple async operations in parallel
    const [title, url] = await Promise.all([page.title(), page.url()]);

    expect(title).toContain("TodoMVC");
    expect(url).toContain("todomvc");
  });

  test("Generics in practice", async ({ page }) => {
    // Generic function with different types
    const numbers: number[] = [1, 2, 3];
    const firstNum = getFirstItem(numbers);
    expect(firstNum).toBe(1);

    const strings: string[] = ["chromium", "firefox"];
    const firstStr = getFirstItem(strings);
    expect(firstStr).toBe("chromium");

    const empty: string[] = [];
    const nothing = getFirstItem(empty);
    expect(nothing).toBeUndefined();
  });

  test("Optional chaining and nullish coalescing", async ({ page }) => {
    // Optional chaining (?.) — safely access nested properties
    const result = undefined as TestResult | undefined;
    const errorMsg = result?.errorMessage; // won't throw, returns undefined
    expect(errorMsg).toBeUndefined();

    // Nullish coalescing (??) — provide default for null/undefined
    const timeout = undefined;
    const actualTimeout = timeout ?? 5000;
    expect(actualTimeout).toBe(5000);

    // Practical usage in test data
    const envUrl = process.env.NON_EXISTENT_VAR ?? "https://default-url.com";
    expect(envUrl).toBe("https://default-url.com");
  });

  test("Destructuring and spread operator", async ({ page }) => {
    // Object destructuring
    const testResult: TestResult = {
      name: "My Test",
      status: "passed",
      duration: 1200,
    };
    const { name, status, duration } = testResult;
    expect(name).toBe("My Test");

    // Array destructuring
    const [first, second] = ["chromium", "firefox", "webkit"];
    expect(first).toBe("chromium");
    expect(second).toBe("firefox");

    // Spread operator — merge objects
    const updatedResult: TestResult = {
      ...testResult,
      status: "failed",
      errorMessage: "Timeout",
    };
    expect(updatedResult.status).toBe("failed");
    expect(updatedResult.name).toBe("My Test"); // original fields preserved
  });

  test("Format test name utility", async ({ page }) => {
    // Default parameter
    const name1 = formatTestName("Login");
    expect(name1).toBe("[TEST] Login");

    // Custom prefix
    const name2 = formatTestName("Login", "SMOKE");
    expect(name2).toBe("[SMOKE] Login");

    // With optional ID
    const name3 = formatTestName("Login", "TC", 42);
    expect(name3).toBe("[TC#42] Login");
  });

  test("Array methods commonly used in testing", async ({ page }) => {
    const results: TestResult[] = [
      { name: "Test 1", status: "passed", duration: 1000 },
      {
        name: "Test 2",
        status: "failed",
        duration: 2000,
        errorMessage: "Timeout",
      },
      { name: "Test 3", status: "passed", duration: 500 },
      { name: "Test 4", status: "skipped", duration: 0 },
    ];

    // filter — get only failed tests
    const failed = results.filter((r) => r.status === "failed");
    expect(failed).toHaveLength(1);

    // map — extract test names
    const names = results.map((r) => r.name);
    expect(names).toEqual(["Test 1", "Test 2", "Test 3", "Test 4"]);

    // find — find first matching element
    const skipped = results.find((r) => r.status === "skipped");
    expect(skipped?.name).toBe("Test 4");

    // some — check if at least one matches
    const hasFailures = results.some((r) => r.status === "failed");
    expect(hasFailures).toBe(true);

    // every — check if ALL match
    const allPassed = results.every((r) => r.status === "passed");
    expect(allPassed).toBe(false);

    // reduce — sum all durations
    const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
    expect(totalDuration).toBe(3500);
  });
});
