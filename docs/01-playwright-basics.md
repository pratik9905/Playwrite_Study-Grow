# 📘 Topic 1: Playwright Basics

## Concept Explanation

**Playwright kya hai?**
Playwright ek modern end-to-end testing framework hai jo Microsoft ne banaya hai. Yeh browser automation ke liye use hota hai — matlab aap code likhte ho jo browser mein actions perform karta hai (jaise click, type, navigate) aur verify karta hai ki sab kuch sahi kaam kar raha hai.

**Kyu use kare Playwright?**

- **Auto-waiting** — Selenium ki tarah manually wait nahi lagana padta
- **Multi-browser** — Chromium, Firefox, WebKit sab support karta hai
- **Fast** — Parallel execution built-in hai
- **API Testing** — Browser ke saath API bhi test kar sakte ho
- **Modern** — TypeScript, async/await, modern selectors

**Interview Answer (ready-made):**

> "Playwright is a modern end-to-end testing framework by Microsoft. It supports Chromium, Firefox, and WebKit. Key advantages: auto-waiting, parallel execution, built-in API testing, trace viewer for debugging, and excellent TypeScript support. Unlike Selenium, it uses a single API for all browsers and has built-in retry logic for assertions."

---

## Installation

```bash
# Step 1: Create project
mkdir playwright-project
cd playwright-project

# Step 2: Initialize npm
npm init -y

# Step 3: Install Playwright
npm install -D @playwright/test

# Step 4: Install browsers
npx playwright install

# Step 5 (optional): Initialize with example code
npx playwright init
```

---

## Your First Test

See: `tests/01-basics/first-test.spec.ts`

```typescript
import { test, expect } from "@playwright/test";

test("should navigate to TodoMVC and verify title", async ({ page }) => {
  // Navigate to the app
  await page.goto("https://demo.playwright.dev/todomvc");

  // Verify the page title
  await expect(page).toHaveTitle("React • TodoMVC");
});
```

**Breakdown:**

- `test()` — Defines a test case
- `async ({ page })` — `page` is a built-in fixture (automatic browser tab)
- `await` — Browser actions are async, so we wait for them
- `page.goto()` — Navigate to a URL
- `expect(page).toHaveTitle()` — Assert the page title

---

## Selectors

See: `tests/01-basics/selectors.spec.ts`

Playwright provides multiple ways to find elements:

| Strategy    | Example                                        | When to Use                       |
| ----------- | ---------------------------------------------- | --------------------------------- |
| Role-based  | `page.getByRole('button', { name: 'Submit' })` | ✅ **BEST** — accessibility-first |
| Text        | `page.getByText('Welcome')`                    | Visible text                      |
| Test ID     | `page.getByTestId('login-btn')`                | data-testid attribute             |
| Placeholder | `page.getByPlaceholder('Enter email')`         | Input placeholders                |
| Label       | `page.getByLabel('Username')`                  | Form labels                       |
| CSS         | `page.locator('.btn-primary')`                 | CSS selectors                     |
| XPath       | `page.locator('//button[@id="submit"]')`       | Complex DOM traversal             |

**Best Practice:** Always prefer role-based > test-id > text > CSS > XPath

---

## Running Tests

```bash
# Run all tests
npx playwright test

# Run specific file
npx playwright test tests/01-basics/first-test.spec.ts

# Run in headed mode (see the browser)
npx playwright test --headed

# Run in debug mode (step through)
npx playwright test --debug

# Run with UI mode (interactive)
npx playwright test --ui

# Run on specific browser
npx playwright test --project=chromium
```

---

## 🎯 Mini Practice Task

1. Open `tests/01-basics/first-test.spec.ts`
2. Add a new test that:
   - Goes to TodoMVC
   - Adds 3 todo items: "Morning walk", "Study Playwright", "Practice coding"
   - Verifies there are exactly 3 items
   - Marks "Morning walk" as completed
   - Verifies "Morning walk" checkbox is checked
3. Run it: `npx playwright test tests/01-basics/first-test.spec.ts --headed`

---

## ❓ Interview Questions

**Q1: What is Playwright and how is it different from Selenium?**

> Playwright is a modern testing framework by Microsoft. Key differences:
>
> - Auto-waiting (no explicit waits needed)
> - Single API for all browsers
> - Built-in API testing
> - Better parallel execution
> - Trace viewer for debugging
> - Native TypeScript support

**Q2: What browsers does Playwright support?**

> Chromium (Chrome, Edge), Firefox, and WebKit (Safari). All from a single API.

**Q3: What is the recommended selector strategy in Playwright?**

> Role-based selectors (getByRole) are recommended because they test accessibility and are resilient to DOM changes. Fallback: getByTestId > getByText > CSS > XPath.

**Q4: How does auto-waiting work in Playwright?**

> Before performing actions (click, fill, etc.), Playwright automatically waits for:
>
> 1. Element to be visible
> 2. Element to be stable (not animating)
> 3. Element to be enabled
> 4. Element to receive events (not covered by another element)

**Q5: What is the `page` object in Playwright?**

> `page` is a built-in fixture that represents a browser tab/page. It's automatically provided to each test and gives access to navigation, locators, and page-level operations.
