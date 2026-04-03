# 📘 Topic 10: Cross-Browser Testing

## Concept Explanation

**Cross-browser testing kya hai?**
Same test ko multiple browsers mein run karna — ensure karna ki application sab browsers mein sahi kaam karti hai.

**Playwright supports:**

- **Chromium** — Chrome, Edge
- **Firefox** — Mozilla Firefox
- **WebKit** — Safari

**Interview Answer:**

> "Cross-browser testing ensures the application works consistently across Chrome, Firefox, and Safari. In Playwright, we define projects in config file for each browser. Tests run on all browsers by default. We can also skip specific tests on certain browsers using test.skip(). Playwright uses real browser engines, not just drivers."

---

## Configuration

```typescript
// playwright.config.ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  // Mobile
  { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
  { name: 'mobile-safari', use: { ...devices['iPhone 12'] } },
],
```

## Commands

```bash
# Run on all browsers
npx playwright test

# Run on specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# Run on multiple
npx playwright test --project=chromium --project=firefox
```

## Browser-Specific Tests

```typescript
test("skip on webkit", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Not supported on Safari");
  // ... test code
});

test("different behavior per browser", async ({ page, browserName }) => {
  if (browserName === "firefox") {
    // Firefox-specific assertion
  }
});
```

---

## 🎯 Mini Practice Task

1. Run your basic tests on all 3 browsers: `npx playwright test tests/01-basics/ `
2. Check the HTML report: `npx playwright show-report reports/html-report`
3. Notice how results are grouped by browser

---

## ❓ Interview Questions

**Q1: How does Playwright handle cross-browser testing?**

> Via `projects` in config. Each project specifies a browser. Tests run on all configured browsers. Each browser uses its real engine (not a WebDriver bridge like Selenium).

**Q2: How do you handle browser-specific behavior?**

> Use `browserName` fixture to conditionally skip or adjust tests. `test.skip(browserName === 'webkit', 'reason')` skips on Safari. Use `test.fixme()` for known issues.

**Q3: Does Playwright use real browsers or emulators?**

> Real browser engines: Chromium, Firefox (Gecko), and WebKit. Not simulation. This gives accurate results. Playwright also supports device emulation for mobile viewports.
