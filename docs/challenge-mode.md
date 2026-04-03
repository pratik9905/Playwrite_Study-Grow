# 📊 Challenge Mode — Real Interview-Style Tasks

## How to Use

1. Read the task description
2. Implement the solution on your own
3. Check against the acceptance criteria
4. If stuck, look at the hints
5. Compare with the reference solution

---

## Challenge 1: Automate Login with POM

**Task:** Create a complete login automation using Page Object Model.

**Acceptance Criteria:**

- [ ] Create a `LoginPage` class with locators and methods
- [ ] Write positive test (valid credentials → dashboard)
- [ ] Write negative test (invalid credentials → error message)
- [ ] Use data-driven approach (at least 3 test data sets from JSON)
- [ ] Tests should be in a describe block with proper beforeEach

**Hints:**

1. Use `getByLabel` or `getByRole` for form inputs
2. Store test data in `test-data/login-scenarios.json`
3. Use `for...of` loop for parameterized tests

<details>
<summary>📝 Reference Solution</summary>

```typescript
// pages/LoginPage.ts
export class LoginPage {
  constructor(private page: Page) {}

  readonly email = this.page.getByLabel("Email");
  readonly password = this.page.getByLabel("Password");
  readonly submitBtn = this.page.getByRole("button", { name: "Login" });
  readonly errorMsg = this.page.locator(".error-message");

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitBtn.click();
  }
}

// test
const scenarios = [
  { email: "valid@test.com", pass: "correct", shouldSucceed: true },
  { email: "invalid@test.com", pass: "wrong", shouldSucceed: false },
  { email: "", pass: "", shouldSucceed: false },
];

for (const s of scenarios) {
  test(`Login: ${s.email || "empty"} → ${s.shouldSucceed ? "success" : "fail"}`, async ({
    page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(s.email, s.pass);
    if (s.shouldSucceed) {
      await expect(page).toHaveURL(/dashboard/);
    } else {
      await expect(loginPage.errorMsg).toBeVisible();
    }
  });
}
```

</details>

---

## Challenge 2: Handle Flaky Test

**Task:** You have a flaky test that fails 30% of the time. Fix it.

**The flaky test:**

```typescript
test("add item and verify count", async ({ page }) => {
  await page.goto("https://demo.playwright.dev/todomvc");
  await page.locator(".new-todo").type("New item");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500); // ← flaky wait
  const count = await page.locator(".todo-list li").count();
  expect(count).toBe(1); // ← no retry
});
```

**Acceptance Criteria:**

- [ ] Remove the hard wait (`waitForTimeout`)
- [ ] Use auto-waiting or web-first assertions
- [ ] Use recommended locator strategies (not CSS-only)
- [ ] Test should be 100% reliable

**Hints:**

1. Replace `type()` with `fill()` for reliability
2. Replace `waitForTimeout()` with auto-waiting assertion
3. Use `expect(locator).toHaveCount()` instead of manual count check

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("add item and verify count", async ({ page }) => {
  await page.goto("https://demo.playwright.dev/todomvc");

  // ✅ Use fill() instead of type()
  await page.getByPlaceholder("What needs to be done?").fill("New item");
  await page.getByPlaceholder("What needs to be done?").press("Enter");

  // ✅ Auto-retrying assertion (no manual wait needed!)
  await expect(page.getByTestId("todo-item")).toHaveCount(1);
});
```

**Key changes:**

1. `type()` → `fill()` (more reliable)
2. CSS locator → `getByPlaceholder()` (recommended)
3. `waitForTimeout(500)` → removed (Playwright auto-waits)
4. Manual `count()` + `expect(count)` → `expect(locator).toHaveCount()` (auto-retries)
</details>

---

## Challenge 3: Mock API Response

**Task:** Mock an API endpoint to test error handling in the UI.

**Scenario:** The product page loads items from `/api/products`. Mock it to return a 500 error, then verify the UI shows an error message.

**Acceptance Criteria:**

- [ ] Use `page.route()` to intercept the API call
- [ ] Return a 500 status with error message
- [ ] Verify the UI shows the error state
- [ ] Write a second test that mocks empty data and verifies "No products" message

**Hints:**

1. Set up the route BEFORE navigating to the page
2. Use `route.fulfill()` with custom status and body
3. The mock URL pattern should use `**` for flexible matching

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("show error when API fails", async ({ page }) => {
  // Mock BEFORE navigation
  await page.route("**/api/products", (route) =>
    route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "Server Error" }),
    }),
  );

  await page.goto("/products");
  await expect(page.getByText("Something went wrong")).toBeVisible();
});

test("show empty state when no products", async ({ page }) => {
  await page.route("**/api/products", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ products: [] }),
    }),
  );

  await page.goto("/products");
  await expect(page.getByText("No products found")).toBeVisible();
});
```

</details>

---

## Challenge 4: Create Custom Fixture for Authentication

**Task:** Create a custom Playwright fixture that provides a pre-authenticated page.

**Acceptance Criteria:**

- [ ] Create a `loggedInPage` fixture that handles login
- [ ] Login should happen via API (not UI) for speed
- [ ] Set authentication cookies/localStorage
- [ ] Tests using this fixture should not need to log in

<details>
<summary>📝 Reference Solution</summary>

```typescript
// fixtures/auth-fixture.ts
import { test as base } from "@playwright/test";

export const test = base.extend<{ loggedInPage: Page }>({
  loggedInPage: async ({ page, request }, use) => {
    // Login via API
    const response = await request.post("https://reqres.in/api/login", {
      data: { email: "eve.holt@reqres.in", password: "cityslicka" },
    });
    const { token } = await response.json();

    // Set token in localStorage
    await page.goto("/");
    await page.evaluate((t) => {
      localStorage.setItem("auth_token", t);
    }, token);
    await page.reload();

    await use(page);
  },
});

// Usage:
test("dashboard loads for authenticated user", async ({ loggedInPage }) => {
  await loggedInPage.goto("/dashboard");
  await expect(loggedInPage.getByText("Welcome")).toBeVisible();
});
```

</details>

---

## Challenge 5: Intercept and Modify Network Request

**Task:** Intercept an API response and modify it to add a "premium" flag to the first user.

**Acceptance Criteria:**

- [ ] Intercept GET `/api/users`
- [ ] Let the real request go through
- [ ] Modify the response to add `premium: true` to the first user
- [ ] Verify the modified data in the page

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("modify API response", async ({ page }) => {
  await page.route("**/api/users*", async (route) => {
    const response = await route.fetch();
    const json = await response.json();

    // Modify first user
    if (json.data && json.data.length > 0) {
      json.data[0].premium = true;
    }

    await route.fulfill({
      response,
      body: JSON.stringify(json),
    });
  });

  // Verify the modification
  const response = await page.request.get("https://reqres.in/api/users");
  const body = await response.json();
  expect(body.data[0].premium).toBe(true);
});
```

</details>

---

## Challenge 6: Data-Driven Cross-Browser Test

**Task:** Write a data-driven test that runs on all 3 browsers with 5 different search terms.

**Acceptance Criteria:**

- [ ] Use JSON file for search terms
- [ ] Test should run on chromium, firefox, and webkit
- [ ] Each combination (browser × search term) should be a separate test
- [ ] Use POM for search interactions

<details>
<summary>📝 Reference Solution</summary>

```typescript
import testData from "../test-data/products.json";

for (const term of testData.searchTerms) {
  test(`Search: "${term}" works on ${test.info().project.name}`, async ({
    page,
  }) => {
    await page.goto("https://demo.playwright.dev/todomvc");
    await page
      .getByPlaceholder("What needs to be done?")
      .fill(`Search: ${term}`);
    await page.getByPlaceholder("What needs to be done?").press("Enter");
    await expect(page.getByTestId("todo-item")).toContainText(term);
  });
}
// This automatically runs on all browsers defined in playwright.config.ts
```

</details>

---

## Challenge 7: Implement Retry for API Call

**Task:** Write a utility function that retries a flaky API call up to 3 times with 1-second delay.

**Acceptance Criteria:**

- [ ] Generic function that works with any async function
- [ ] Configurable max retries and delay
- [ ] Throws last error if all retries fail
- [ ] Logs retry attempts
- [ ] Write a test that uses this utility

<details>
<summary>📝 Reference Solution</summary>

See coding-challenges.md → M2: Retry Function for the implementation.

</details>

---

## Challenge 8: Handle Multiple Browser Tabs

**Task:** Write a test where clicking a link opens a new tab, interact with both tabs.

**Acceptance Criteria:**

- [ ] Wait for new tab before clicking
- [ ] Interact with the new tab (verify title, fill form)
- [ ] Switch back to original tab
- [ ] Verify original tab is still functional

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("handle new tab", async ({ page, context }) => {
  await page.goto("https://demo.playwright.dev/todomvc");

  // Interact with first tab
  await page.getByPlaceholder("What needs to be done?").fill("Tab 1");
  await page.getByPlaceholder("What needs to be done?").press("Enter");

  // Open second tab
  const newPage = await context.newPage();
  await newPage.goto("https://demo.playwright.dev/todomvc");

  // Interact with second tab
  await newPage.getByPlaceholder("What needs to be done?").fill("Tab 2");
  await newPage.getByPlaceholder("What needs to be done?").press("Enter");

  // Verify both tabs independently
  await expect(page.getByTestId("todo-item")).toHaveText("Tab 1");
  await expect(newPage.getByTestId("todo-item")).toHaveText("Tab 2");

  await newPage.close();
});
```

</details>

---

## Challenge 9: Screenshot Comparison Test

**Task:** Take screenshots and compare page state before and after an action.

**Acceptance Criteria:**

- [ ] Take "before" screenshot (empty todo list)
- [ ] Add 3 items
- [ ] Take "after" screenshot (3 items visible)
- [ ] Attach both screenshots to the test report

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("visual comparison before/after", async ({ page }, testInfo) => {
  await page.goto("https://demo.playwright.dev/todomvc");

  // Before screenshot
  const beforeShot = await page.screenshot();
  await testInfo.attach("before-adding-items", {
    body: beforeShot,
    contentType: "image/png",
  });

  // Add items
  const input = page.getByPlaceholder("What needs to be done?");
  for (const item of ["Item 1", "Item 2", "Item 3"]) {
    await input.fill(item);
    await input.press("Enter");
  }

  // After screenshot
  const afterShot = await page.screenshot();
  await testInfo.attach("after-adding-items", {
    body: afterShot,
    contentType: "image/png",
  });

  await expect(page.getByTestId("todo-item")).toHaveCount(3);
});
```

</details>

---

## Challenge 10: End-to-End API + UI Workflow

**Task:** Create users via API, then verify them in the UI.

**Acceptance Criteria:**

- [ ] POST to create 2 users via API
- [ ] Navigate to the app
- [ ] Add the created users' names as todos
- [ ] Verify both todos exist
- [ ] Validate the API response in the test

<details>
<summary>📝 Reference Solution</summary>

```typescript
test("API + UI integration", async ({ page, request }) => {
  // Create users via API
  const users = ["Alice Test", "Bob Test"];
  for (const name of users) {
    const resp = await request.post("https://reqres.in/api/users", {
      data: { name, job: "SDET" },
    });
    expect(resp.status()).toBe(201);
    const body = await resp.json();
    expect(body.name).toBe(name);
  }

  // Use names in UI
  await page.goto("https://demo.playwright.dev/todomvc");
  const input = page.getByPlaceholder("What needs to be done?");
  for (const name of users) {
    await input.fill(`Call ${name}`);
    await input.press("Enter");
  }

  // Verify
  await expect(page.getByTestId("todo-item")).toHaveCount(2);
  await expect(page.getByTestId("todo-item").nth(0)).toContainText("Alice");
  await expect(page.getByTestId("todo-item").nth(1)).toContainText("Bob");
});
```

</details>
