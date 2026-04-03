# 📘 Topic 7: Fixtures & Hooks

## Concept Explanation

**Hooks kya hain?**
Hooks are setup/teardown functions that run at specific times:

- `beforeEach` — Har test se pehle (common: navigate to page)
- `afterEach` — Har test ke baad (common: screenshot on failure)
- `beforeAll` — Suite ke pehle test se pehle (common: create test data)
- `afterAll` — Suite ke last test ke baad (common: cleanup)

**Fixtures kya hain?**
Fixtures Playwright ka advanced concept hai — yeh "injectable dependencies" hain jo automatically setup aur teardown hoti hain. `page`, `context`, `browser` sab built-in fixtures hain. Aap custom fixtures bhi bana sakte ho!

**Interview Answer:**

> "Hooks are lifecycle methods for test setup/teardown. beforeEach runs before each test, afterEach after each test. Fixtures are more powerful — they're injectable parameters that automatically handle setup and cleanup. In Playwright, `page` itself is a fixture that creates a new browser page and closes it after the test."

---

## Hooks

See: `tests/06-fixtures-hooks/hooks.spec.ts`

```typescript
test.describe("My Test Suite", () => {
  test.beforeAll(async () => {
    // Runs ONCE before all tests — DB setup, test data creation
  });

  test.beforeEach(async ({ page }) => {
    // Runs before EACH test — navigate, login
    await page.goto("https://demo.playwright.dev/todomvc");
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Runs after EACH test — screenshot on failure
    if (testInfo.status !== testInfo.expectedStatus) {
      await page.screenshot({ path: `screenshots/${testInfo.title}.png` });
    }
  });

  test.afterAll(async () => {
    // Runs ONCE after all tests — cleanup
  });

  test("my test", async ({ page }) => {
    // page is already on the right page (thanks to beforeEach)
  });
});
```

### Nested Hooks

```typescript
test.describe("Parent", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/"); // Runs first
  });

  test.describe("Child", () => {
    test.beforeEach(async ({ page }) => {
      // Runs AFTER parent's beforeEach
      await page.locator("#login").click();
    });

    test("test in child", async ({ page }) => {
      // Both beforeEach hooks have run
    });
  });
});
```

---

## Custom Fixtures

See: `fixtures/custom-fixtures.ts` and `tests/06-fixtures-hooks/custom-fixtures.spec.ts`

### Creating Custom Fixtures

```typescript
// fixtures/custom-fixtures.ts
import { test as base } from "@playwright/test";

export const test = base.extend<{
  todoPage: Page;
}>({
  todoPage: async ({ page }, use) => {
    // SETUP — runs before test
    await page.goto("https://demo.playwright.dev/todomvc");

    await use(page); // Test runs here

    // TEARDOWN — runs after test (optional)
    // cleanup code here
  },
});
```

### Using Custom Fixtures

```typescript
// Import from custom fixtures instead of @playwright/test
import { test, expect } from "../fixtures/custom-fixtures";

test("uses custom fixture", async ({ todoPage }) => {
  // todoPage is already navigated!
  await todoPage.getByPlaceholder("What needs to be done?").fill("Test");
});
```

---

## Built-in Fixtures

| Fixture       | Description                                            |
| ------------- | ------------------------------------------------------ |
| `page`        | New browser page (tab) — fresh for each test           |
| `context`     | Browser context (session) — isolated cookies/storage   |
| `browser`     | Browser instance                                       |
| `request`     | API request context (for API testing)                  |
| `browserName` | Current browser name ('chromium', 'firefox', 'webkit') |

---

## 🎯 Mini Practice Task

1. Create a custom fixture in `fixtures/` that:
   - Creates a page with 3 pre-added todo items
   - Name it `preloadedTodoPage`
2. Write a test using this fixture that verifies the 3 items exist
3. Run: `npx playwright test tests/06-fixtures-hooks/ --headed`

---

## ❓ Interview Questions

**Q1: What is the difference between beforeEach and beforeAll?**

> `beforeEach` runs before every individual test — good for per-test setup (navigation, fresh state). `beforeAll` runs once before ALL tests in a describe block — good for expensive one-time setup (DB seeding, creating test users).

**Q2: What are Playwright fixtures?**

> Fixtures are injectable parameters with automatic setup and teardown. They encapsulate setup logic, making tests cleaner. `page`, `context`, `browser` are built-in fixtures. Custom fixtures extend the base test.

**Q3: How do you take a screenshot on test failure?**

> Use `afterEach` hook with `testInfo.status` check: `if (testInfo.status !== testInfo.expectedStatus) { await page.screenshot(...); }`. Or configure it globally in playwright.config.ts: `screenshot: 'only-on-failure'`.

**Q4: Can hooks access Playwright fixtures like `page`?**

> Yes! `beforeEach` and `afterEach` can receive fixtures (e.g., `{ page }`). `beforeAll` and `afterAll` cannot access `page` because it's per-test. They can access `browser` via `test.beforeAll(async ({ browser }) => {...})` in some setups.

**Q5: How do custom fixtures help in test automation?**

> Custom fixtures encapsulate common setup (authentication, pre-filled forms, test data). They're reusable across tests, have built-in teardown, and are type-safe. Example: a `loggedInPage` fixture that handles login before each test.
