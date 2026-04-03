# 📘 Topic 12: Reporting

## Concept Explanation

**Reporting kyu important hai?**
Reports se aapko pata chalta hai: kitne tests pass/fail hue, kahan fail hue, screenshots, videos, traces — sab ek jagah.

**Playwright built-in reporters:**

- **List** — Console output (default)
- **HTML** — Beautiful HTML report with screenshots/videos
- **JSON** — Machine-readable
- **JUnit** — CI/CD compatible
- **Dot** — Minimal (CI)

---

## Configuration

```typescript
// playwright.config.ts
reporter: [
  ['list'],          // Console output
  ['html', { outputFolder: 'reports/html-report', open: 'never' }],
],

use: {
  screenshot: 'only-on-failure',  // Capture on fail
  video: 'on-first-retry',        // Record video on retry
  trace: 'on-first-retry',        // Trace for debugging
},
```

## Commands

```bash
# Run with HTML reporter
npx playwright test --reporter=html

# Open HTML report
npx playwright show-report reports/html-report

# Run with trace
npx playwright test --trace on

# View trace
npx playwright show-trace trace.zip
```

## Screenshot Options

```typescript
// Global config
screenshot: "only-on-failure" | "on" | "off";

// In test — manual screenshot
await page.screenshot({ path: "screenshot.png" });
await page.screenshot({ path: "full-page.png", fullPage: true });

// In afterEach hook
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await testInfo.attach("screenshot", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  }
});
```

## Video Recording

```typescript
// Config options
video: "on"; // Always record
video: "off"; // Never
video: "on-first-retry"; // Only on retry (recommended for CI)
video: "retain-on-failure"; // Keep only failed test videos
```

## Trace Viewer

```typescript
trace: 'on-first-retry'  // Recommended

// View trace
npx playwright show-trace test-results/trace.zip
```

**Trace includes:** Screenshots at every step, DOM snapshots, network logs, console output, action timeline.

---

## ❓ Interview Questions

**Q1: What reporters does Playwright support?**

> List (console), HTML (visual report), JSON, JUnit (CI), Dot (minimal). Multiple reporters can be used simultaneously. HTML reporter is the most popular — shows screenshots, videos, traces.

**Q2: How do you capture screenshots on test failure?**

> Set `screenshot: 'only-on-failure'` in config. Or use `testInfo.attach()` in afterEach hook. Screenshots are automatically included in HTML report.

**Q3: What is Playwright Trace Viewer?**

> Trace Viewer is a debugging tool that records everything: DOM snapshots, network requests, console logs, and action timeline. Run with `--trace on`, then view with `npx playwright show-trace`. Essential for debugging CI failures.
