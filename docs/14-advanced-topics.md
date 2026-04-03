# 📘 Topic 14: Advanced Playwright Topics

## Concept Overview

Advanced topics jo SDET interviews mein puche jaate hain:

1. Retry Logic
2. Network Interception
3. Mocking APIs
4. Authentication Handling
5. File Upload/Download
6. iFrame Handling
7. Multiple Tabs/Windows

---

## 1. Retry Logic

See: `tests/10-advanced/retry.spec.ts`

```typescript
// Global retries
// playwright.config.ts: retries: 2

// Per-suite retries
test.describe.configure({ retries: 3 });

// Check retry info
test("my test", async ({ page }, testInfo) => {
  console.log(`Retry: ${testInfo.retry}`);
});
```

**Interview Answer:** "Playwright supports retries at global and suite level. On CI, I set retries: 2. Traces are captured on first retry for debugging. But the first priority is to fix the root cause, not mask it with retries."

---

## 2. Network Interception

See: `tests/10-advanced/network-intercept.spec.ts`

```typescript
// Block images (faster tests)
await page.route("**/*.{png,jpg}", (route) => route.abort());

// Modify response
await page.route("**/api/users", async (route) => {
  const response = await route.fetch();
  const json = await response.json();
  json.data[0].name = "Modified";
  await route.fulfill({ response, body: JSON.stringify(json) });
});

// Wait for specific response
const resp = await page.waitForResponse("**/api/data");
```

---

## 3. Mocking APIs

See: `tests/10-advanced/mock-api.spec.ts`

```typescript
await page.route("**/api/products", (route) =>
  route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ products: [{ name: "Mock" }] }),
  }),
);

// Simulate error
await page.route("**/api/data", (route) =>
  route.fulfill({ status: 500, body: "Server Error" }),
);
```

---

## 4. Authentication

See: `tests/10-advanced/auth.spec.ts`

```typescript
// Save auth state
await context.storageState({ path: "auth.json" });

// Reuse auth state
const context = await browser.newContext({
  storageState: "auth.json",
});

// Cookie management
await context.addCookies([
  { name: "token", value: "abc", domain: "ex.com", path: "/" },
]);
const cookies = await context.cookies();
await context.clearCookies();
```

---

## 5. File Upload/Download

See: `tests/10-advanced/file-upload-download.spec.ts`

```typescript
// Upload
await page.locator('input[type="file"]').setInputFiles("path/to/file.txt");

// Upload via file chooser
const chooser = await page.waitForEvent("filechooser");
await page.locator("#upload").click();
await chooser.setFiles("file.txt");

// Download
const download = await page.waitForEvent("download");
await page.locator("#download").click();
await download.saveAs("path/to/save");
```

---

## 6. iFrame Handling

See: `tests/10-advanced/iframe.spec.ts`

```typescript
// Access iframe elements
const frame = page.frameLocator("#my-iframe");
await frame.locator("button").click();

// Nested iframes
const nested = page.frameLocator("#outer").frameLocator("#inner");

// By URL pattern
const frame2 = page.frame({ url: /.*content.*/ });
```

---

## 7. Multiple Tabs/Windows

See: `tests/10-advanced/multi-tab.spec.ts`

```typescript
// Capture new tab
const newPagePromise = context.waitForEvent("page");
await page.locator("#open-tab").click();
const newPage = await newPagePromise;
await newPage.waitForLoadState();

// Multiple pages
const page1 = await context.newPage();
const page2 = await context.newPage();

// Context isolation
const ctx1 = await browser.newContext();
const ctx2 = await browser.newContext();
// Different sessions, cookies, localStorage
```

---

## 🎯 Mini Practice Tasks

1. Write a test that mocks an API to return empty data and verifies "No results" UI
2. Write a test that opens a new tab and interacts with both tabs
3. Write a test with custom retry logic for a specific action

---

## ❓ Interview Questions

**Q1: How do you mock API responses in Playwright?**

> Use `page.route()` to intercept URLs and `route.fulfill()` to return fake data. You can mock success, error, empty responses, and even add delays. Use `page.unroute()` to remove mocks.

**Q2: How do you handle authentication across tests?**

> Use `storageState` to save cookies/localStorage after login, then reuse in other tests via config. This avoids logging in for every test. In config: `use: { storageState: 'auth.json' }`.

**Q3: How do you handle file uploads in Playwright?**

> Use `setInputFiles()` on `input[type="file"]` element. For file chooser dialogs, use `page.waitForEvent('filechooser')`. Supports single and multiple file uploads.

**Q4: How do you interact with elements inside an iframe?**

> Use `page.frameLocator('#iframe-id')` to scope actions to that frame. All locator methods work normally within the frame scope. For nested iframes, chain frameLocators.

**Q5: How do you handle multiple browser tabs?**

> Capture new tabs with `context.waitForEvent('page')`. Each tab is a separate Page object. You can interact with multiple pages independently. Use `browser.newContext()` for isolated sessions.
