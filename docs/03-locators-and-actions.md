# 📘 Topic 3: Locators & Actions

## Concept Explanation

**Locators kya hain?**
Locators page pe elements ko find karne ka tarika hai. Jaise aap kisi ko address se dhundte ho, waise hi automation mein elements ko locators se dhundte hain.

**Actions kya hain?**
Actions woh operations hain jo aap elements pe perform karte ho — click, type, hover, check, etc.

**Key Interview Point:**

> "Playwright locators are lazy — they don't find the element until an action is performed. And every action auto-waits for the element to be actionable (visible, enabled, stable). This eliminates the need for explicit waits in most cases."

---

## Locator Strategies (Priority Order)

| #   | Strategy    | Method               | Example                                        |
| --- | ----------- | -------------------- | ---------------------------------------------- |
| 1   | Role        | `getByRole()`        | `page.getByRole('button', { name: 'Submit' })` |
| 2   | Test ID     | `getByTestId()`      | `page.getByTestId('login-btn')`                |
| 3   | Text        | `getByText()`        | `page.getByText('Welcome back')`               |
| 4   | Label       | `getByLabel()`       | `page.getByLabel('Email')`                     |
| 5   | Placeholder | `getByPlaceholder()` | `page.getByPlaceholder('Enter email')`         |
| 6   | CSS         | `locator()`          | `page.locator('.btn-primary')`                 |
| 7   | XPath       | `locator()`          | `page.locator('//button[@type="submit"]')`     |

---

## Actions Reference

See: `tests/02-locators-actions/actions.spec.ts`

```typescript
// Text Input
await page.locator("#email").fill("test@example.com"); // Clears + types
await page.locator("#email").clear(); // Clear only
await page.locator("#email").pressSequentially("hello"); // Type char by char

// Click
await page.locator("#btn").click(); // Single click
await page.locator("#btn").dblclick(); // Double click
await page.locator("#btn").click({ button: "right" }); // Right click

// Checkbox / Radio
await page.locator("#agree").check(); // Check (only if unchecked)
await page.locator("#agree").uncheck(); // Uncheck (only if checked)

// Select Dropdown
await page.locator("select").selectOption("value1"); // By value
await page.locator("select").selectOption({ label: "Option 1" }); // By label

// Hover
await page.locator(".menu").hover();

// Keyboard
await page.locator("#input").press("Enter");
await page.locator("#input").press("Control+A");
await page.keyboard.press("Escape");

// Focus
await page.locator("#input").focus();

// Get Text/Attribute
const text = await page.locator("h1").textContent();
const href = await page.locator("a").getAttribute("href");
const value = await page.locator("input").inputValue();
```

---

## Handling Dynamic Elements

See: `tests/02-locators-actions/dynamic-elements.spec.ts`

```typescript
// Filter from a list
const milkItems = page.getByTestId("todo-item").filter({ hasText: "Milk" });

// Access by index
const firstItem = page.getByTestId("todo-item").nth(0);
const lastItem = page.getByTestId("todo-item").last();

// Check class change
await expect(todoItem).toHaveClass(/completed/);

// Wait for element to appear/disappear
await expect(page.locator(".loading")).not.toBeVisible();
await expect(page.locator(".content")).toBeVisible();
```

---

## 🎯 Mini Practice Task

1. Open `tests/02-locators-actions/actions.spec.ts`
2. Add a new test that:
   - Adds 5 todo items
   - Completes the 2nd and 4th items
   - Verifies only 3 items are active
   - Double-clicks the 3rd item and edits it
   - Deletes the 5th item (hover + click delete)
   - Verifies final count is 4
3. Run: `npx playwright test tests/02-locators-actions/ --headed`

---

## ❓ Interview Questions

**Q1: What are Playwright locators and how are they different from Selenium's findElement?**

> Playwright locators are lazy — they don't query the DOM until an action is performed. They auto-wait and auto-retry. Selenium's findElement immediately queries the DOM and throws if not found.

**Q2: What is the best selector strategy in Playwright?**

> Role-based (getByRole) is best — it's accessible, resilient, and user-facing. Then getByTestId for custom test attributes. Avoid complex CSS/XPath when possible.

**Q3: How do you handle dynamic elements that appear after an action?**

> Playwright auto-waits for elements. Use `expect(locator).toBeVisible()` which auto-retries. For lists, use `filter()` with `hasText` or `has` options. Never use hard waits.

**Q4: Difference between fill() and pressSequentially()?**

> `fill()` clears the input and sets the value instantly. `pressSequentially()` types one character at a time with optional delay — useful for testing autocomplete/search-as-you-type features.

**Q5: How do you handle hover actions in Playwright?**

> Use `locator.hover()`. It moves the mouse to the element's center. Useful for revealing hidden elements like dropdown menus or delete buttons.
