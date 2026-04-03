# 📘 Topic 5: Waits in Playwright

## Concept Explanation

**Waits kyu zaruri hain?**
Web applications mein elements turant nahi dikhte — API calls, animations, lazy loading ki wajah se delay hota hai. Test ko wait karna padta hai jab tak element ready na ho.

**Playwright ka KILLER feature — AUTO-WAITING!**
Jab aap `click()`, `fill()`, `expect()` likhte ho, Playwright AUTOMATICALLY wait karta hai element ready hone tak. Aapko almost kabhi manually wait nahi likhna padta.

**Interview Answer:**

> "Playwright has built-in auto-waiting. Before any action (click, fill), it waits for the element to be visible, enabled, stable, and receiving events. For assertions, it auto-retries until the condition is met or timeout occurs. This eliminates 90% of explicit waits needed in Selenium."

---

## Wait Types

See: `tests/04-waits/waits.spec.ts`

### 1. Auto-Waiting (Default — Use This!) ✅

```typescript
// Playwright automatically waits before:
await page.locator("#btn").click(); // waits for visible + enabled + stable
await page.locator("#input").fill("text"); // waits for editable
await expect(locator).toBeVisible(); // retries until visible
```

**Auto-wait checks before actions:**

- Visible (element is displayed)
- Stable (not animating)
- Enabled (not disabled)
- Editable (for input actions)
- Receives events (not obscured by another element)

### 2. Explicit Waits (Rarely Needed)

```typescript
// Wait for element in DOM
await page.waitForSelector(".loaded");

// Wait for navigation
await page.waitForURL("**/dashboard");

// Wait for network response
const response = await page.waitForResponse(
  (resp) => resp.url().includes("/api/data") && resp.status() === 200,
);

// Wait for page load state
await page.waitForLoadState("networkidle");

// Wait for custom JS condition
await page.waitForFunction(() => document.title.includes("Ready"));
```

### 3. HARD WAITS — NEVER USE! ❌

```typescript
// ❌ WRONG — this is an anti-pattern
await page.waitForTimeout(3000); // NEVER DO THIS!

// ✅ CORRECT — use auto-waiting
await expect(page.locator(".content")).toBeVisible();
```

**Why hard waits are bad:**

- Too short → test fails (flaky)
- Too long → wastes time
- No guarantee element is ready after wait

---

## Best Practices

| DO ✅                                  | DON'T ❌                             |
| -------------------------------------- | ------------------------------------ |
| Use `expect()` assertions (auto-retry) | `page.waitForTimeout()` (hard wait)  |
| Use `waitForResponse()` for API calls  | Polling with `isVisible()` loops     |
| Use `waitForURL()` for navigation      | `setTimeout()`                       |
| Trust Playwright's auto-waiting        | Adding explicit waits "just in case" |

---

## 🎯 Mini Practice Task

1. Open `tests/04-waits/waits.spec.ts`
2. Add a new test that:
   - Navigates to TodoMVC
   - Adds a todo item
   - Clicks "Active" filter and waits for URL to change
   - Verifies the URL contains `#/active`
   - Uses auto-waiting for all assertions (NO hard waits)
3. Run: `npx playwright test tests/04-waits/ --headed`

---

## ❓ Interview Questions

**Q1: How does Playwright's auto-waiting work?**

> Before each action, Playwright checks: visible, stable, enabled, editable, receives events. It retries these checks until the element is actionable or timeout occurs. For assertions, it retries the condition until met.

**Q2: Why should we avoid page.waitForTimeout()?**

> Hard waits are unreliable — too short = flaky, too long = slow. They don't check element state. Use auto-waiting or web-first assertions instead, which dynamically wait only as long as needed.

**Q3: When would you use waitForResponse()?**

> When a UI action triggers an API call and you need to wait for it to complete before verifying UI state. Example: after clicking "Save", wait for POST response before checking success message.

**Q4: What is the difference between waitForSelector and locator assertions?**

> `waitForSelector` waits for element to exist in DOM. `expect(locator).toBeVisible()` auto-retries visibility check. Prefer locator assertions — they're more readable and handle timing better.

**Q5: How do you handle slow-loading pages in Playwright?**

> Increase action timeout or assertion timeout for specific cases. Use `waitForLoadState('networkidle')` carefully. Better approach: wait for a specific element that appears when page is ready, e.g., `await expect(page.locator('.main-content')).toBeVisible()`.
