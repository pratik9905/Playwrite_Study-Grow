# 📘 Topic 4: Assertions

## Concept Explanation

**Assertions kya hain?**
Assertions se aap verify karte ho ki actual result expected result se match karta hai. Agar match nahi karta, test FAIL ho jaata hai.

**Two types:**

1. **Hard Assertion** — Test IMMEDIATELY stops and fails ❌
2. **Soft Assertion** — Test CONTINUES, reports all failures at end ⚠️

**Key Interview Point:**

> "Playwright assertions are auto-retrying — they keep checking until the condition is met or timeout occurs. This is different from Jest/Mocha assertions which check only once. Web-first assertions like `toBeVisible()`, `toHaveText()` auto-retry, while generic assertions like `toBe()`, `toEqual()` do not."

---

## Assertion Types

See: `tests/03-assertions/assertions.spec.ts`

### Web-First Assertions (Auto-Retry ✅)

```typescript
// Page assertions
await expect(page).toHaveTitle("My App");
await expect(page).toHaveURL(/dashboard/);

// Visibility
await expect(locator).toBeVisible();
await expect(locator).not.toBeVisible(); // hidden/removed

// Text
await expect(locator).toHaveText("Hello World"); // exact
await expect(locator).toContainText("Hello"); // partial
await expect(locator).toHaveText(/Hello/); // regex

// Input
await expect(input).toHaveValue("test@email.com");
await expect(input).toBeEmpty();

// State
await expect(locator).toBeEnabled();
await expect(locator).toBeDisabled();
await expect(locator).toBeEditable();
await expect(checkbox).toBeChecked();
await expect(input).toBeFocused();

// Count
await expect(locator).toHaveCount(5);

// CSS / Attributes
await expect(locator).toHaveCSS("color", "rgb(255, 0, 0)");
await expect(locator).toHaveAttribute("href", "/home");
await expect(locator).toHaveClass(/active/);
```

### Generic Assertions (No Retry ❌)

```typescript
expect(value).toBe(42);
expect(text).toContain("hello");
expect(arr).toHaveLength(3);
expect(obj).toEqual({ name: "Test" });
expect(obj).toHaveProperty("name");
expect(true).toBeTruthy();
expect(null).toBeNull();
```

### Soft Assertions

```typescript
// Won't stop the test if they fail — reports all at end
await expect.soft(page).toHaveTitle("My App");
await expect.soft(locator).toBeVisible();
await expect.soft(locator).toHaveText("Expected");
```

### Negated Assertions

```typescript
await expect(locator).not.toBeVisible();
await expect(locator).not.toHaveText("Wrong text");
await expect(locator).not.toBeChecked();
```

---

## Hard vs Soft Assertions — When to Use

| Scenario                                        | Use      |
| ----------------------------------------------- | -------- |
| Critical check (test can't continue without it) | **Hard** |
| Multiple independent checks on same page        | **Soft** |
| Form validation messages (many at once)         | **Soft** |
| Navigation/login success                        | **Hard** |

---

## 🎯 Mini Practice Task

1. Open `tests/03-assertions/assertions.spec.ts`
2. Add a new test that:
   - Adds 3 todos on TodoMVC
   - Uses at least 5 different assertion types
   - Uses at least 2 soft assertions
   - Uses at least 1 negated assertion
3. Run: `npx playwright test tests/03-assertions/ --headed`

---

## ❓ Interview Questions

**Q1: What is the difference between hard and soft assertions?**

> Hard assertion stops the test immediately on failure. Soft assertion (`expect.soft()`) continues execution and reports all failures at the end. Use soft assertions when checking multiple independent things on the same page.

**Q2: What is auto-retry in Playwright assertions?**

> Web-first assertions (toBeVisible, toHaveText, etc.) automatically retry until the condition is met or the timeout expires. This handles dynamic content without explicit waits. Default timeout is 5 seconds.

**Q3: How would you verify that an element has disappeared from the page?**

> Use `await expect(locator).not.toBeVisible()` — this auto-retries until the element is no longer visible. Or `await expect(locator).toHaveCount(0)` if it should be removed from DOM.

**Q4: What is the difference between toHaveText and toContainText?**

> `toHaveText()` checks for exact text match. `toContainText()` checks if the text includes the expected substring. Both support regex for flexible matching.

**Q5: How do you increase assertion timeout for a slow element?**

> Pass timeout option: `await expect(locator).toBeVisible({ timeout: 15000 })`. This overrides the default 5-second expect timeout for that specific assertion.
