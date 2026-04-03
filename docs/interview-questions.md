# 🧠 SDET Interview Questions & Answers (50+)

## Section 1: Playwright Core (15 Questions)

### Q1: What is Playwright and what makes it unique?

**Answer:** Playwright is a modern end-to-end testing framework by Microsoft. Unique features:

- Auto-waiting (no explicit waits needed in most cases)
- Multi-browser support (Chromium, Firefox, WebKit) with a single API
- Built-in API testing (no extra library needed)
- Trace viewer for visual debugging
- Network interception and mocking
- Native TypeScript support
- Parallel execution with worker isolation

### Q2: Explain Playwright's architecture.

**Answer:** Playwright communicates with browsers via the DevTools Protocol (for Chromium) and similar internal protocols for Firefox and WebKit. It launches a browser process, creates a browser context (isolated session), and then creates pages within that context. Each page is like a browser tab. Communication is bidirectional — Playwright sends commands and receives events.

### Q3: What is auto-waiting in Playwright?

**Answer:** Auto-waiting is Playwright's built-in mechanism that automatically waits before performing actions. Before a click(), Playwright ensures the element is: visible, stable (not animating), enabled, and can receive events. For assertions like toBeVisible(), it auto-retries until the condition is met or timeout occurs. This eliminates ~90% of explicit waits needed in tools like Selenium.

### Q4: What is a Browser Context in Playwright?

**Answer:** A browser context is like an incognito profile. It has its own cookies, localStorage, and session data, isolated from other contexts. Multiple contexts can share one browser instance. Each test gets a fresh context by default, ensuring test isolation.

### Q5: What is the difference between page.locator() and page.$()?

**Answer:** `page.locator()` creates a lazy locator — it doesn't query the DOM until an action is performed, and it auto-waits. `page.$()` (ElementHandle) immediately queries the DOM and returns a handle. Locators are recommended because they're auto-waiting, retryable, and more resilient.

### Q6: Explain Playwright's selector strategies and their priority.

**Answer:** Priority order (best to worst):

1. `getByRole()` — Accessibility-first, most resilient
2. `getByTestId()` — Custom data-testid attributes
3. `getByText()` — Visible text matching
4. `getByLabel()` — Form labels
5. `getByPlaceholder()` — Input placeholders
6. `locator()` with CSS — Standard CSS selectors
7. `locator()` with XPath — Complex DOM traversal

### Q7: How do you handle dynamic content in Playwright?

**Answer:** Playwright handles dynamic content through:

- Auto-waiting (actions wait for elements to be ready)
- Web-first assertions that auto-retry (toBeVisible, toHaveText)
- Locator filtering: `locator.filter({ hasText: 'specific text' })`
- waitForSelector() for elements that appear after async operations
- waitForResponse() for API-triggered content

### Q8: What is the Trace Viewer?

**Answer:** Trace Viewer is a debugging tool that records: DOM snapshots at every step, network requests, console logs, and an action timeline. Enable with `trace: 'on-first-retry'` in config. View with `npx playwright show-trace trace.zip`. Essential for debugging CI failures where you can't see the browser.

### Q9: How does Playwright handle iframes?

**Answer:** Use `page.frameLocator('#iframe-id')` to scope locators to a specific iframe. Unlike Selenium's switchTo().frame(), Playwright doesn't switch context — you create a scoped locator. For nested iframes, chain frameLocators. All auto-waiting works inside frames.

### Q10: How do you handle file uploads in Playwright?

**Answer:** Two approaches:

1. `page.locator('input[type=file]').setInputFiles('path/to/file')` — Direct
2. File chooser: Wait for `filechooser` event, then use `fileChooser.setFiles()`
   Both support single and multiple files.

### Q11: How does Playwright handle multiple browser tabs?

**Answer:** Capture new tabs with `context.waitForEvent('page')`. Each tab is a separate `Page` object. You can interact with multiple pages independently. Start waiting BEFORE the action that opens the tab. For programmatic tabs, use `context.newPage()`.

### Q12: What is network interception in Playwright?

**Answer:** `page.route()` lets you intercept, modify, or block network requests. Use cases: mock API responses, simulate errors, block images for faster tests, modify request/response headers. Very powerful for testing edge cases without changing the backend.

### Q13: How do you mock API responses?

**Answer:** Use `page.route('**/api/endpoint', route => route.fulfill({ status: 200, body: JSON.stringify(data) }))`. You can mock success, error, empty responses, and add delays. Use `route.continue()` to let requests through, and `page.unroute()` to remove mocks.

### Q14: What is storageState and how is it used?

**Answer:** `storageState` saves the browser's cookies and localStorage to a JSON file. After logging in once (in a setup step), save state with `context.storageState({ path: 'auth.json' })`. Reuse in tests with `use: { storageState: 'auth.json' }` in config. This avoids logging in for every test.

### Q15: How do you debug Playwright tests?

**Answer:** Multiple approaches:

- `--debug` flag: Step through tests with Playwright Inspector
- `--ui` flag: Visual test runner with time-travel debugging
- `--headed` flag: See the browser while test runs
- `page.pause()`: Pause at specific point
- Trace viewer: Post-mortem debugging with screenshots, network logs
- Console logs: `console.log()` in tests or `page.on('console', msg => ...)`

---

## Section 2: Playwright vs Selenium (5 Questions)

### Q16: What are the key differences between Playwright and Selenium?

**Answer:**

| Feature            | Playwright                | Selenium                          |
| ------------------ | ------------------------- | --------------------------------- |
| Auto-waiting       | ✅ Built-in               | ❌ Need explicit waits            |
| Browsers           | Chromium, Firefox, WebKit | Chrome, Firefox, Safari, Edge, IE |
| Language           | TS/JS, Python, Java, C#   | Java, Python, C#, Ruby, JS        |
| Speed              | ⚡ Fast (direct protocol) | Slower (WebDriver wire protocol)  |
| API testing        | ✅ Built-in               | ❌ Need separate library          |
| Network mocking    | ✅ Built-in               | ❌ Need proxy/tool                |
| Trace viewer       | ✅ Built-in               | ❌ Not available                  |
| Parallel execution | ✅ Built-in workers       | Needs TestNG/Grid                 |
| iFrame handling    | Simple (frameLocator)     | Complex (switchTo)                |
| Multi-tab          | Easy (waitForEvent)       | Complex (window handles)          |

### Q17: Why would you choose Playwright over Selenium?

**Answer:** Choose Playwright when: you need fast, reliable tests; API and UI testing in one tool; modern TypeScript support; built-in parallel execution; better debugging (trace viewer); network mocking capability. Choose Selenium when: legacy projects require it, need IE support, team is experienced with Selenium, or using Java-heavy stack.

### Q18: How is element waiting different in Playwright vs Selenium?

**Answer:** Selenium requires explicit/implicit waits (WebDriverWait, FluentWait). Playwright auto-waits for actionability (visible, stable, enabled) before any action. Assertions auto-retry. This eliminates `ExpectedConditions`, `Thread.sleep()`, and all wait helper classes needed in Selenium.

### Q19: How does Playwright handle browser drivers differently from Selenium?

**Answer:** Selenium uses WebDriver (a wire protocol via browser-specific drivers — ChromeDriver, GeckoDriver). Drivers must match browser versions. Playwright bundles its own browser binaries and communicates via internal protocols (CDP for Chromium). No driver management needed. `npx playwright install` handles everything.

### Q20: Can you migrate from Selenium to Playwright? How?

**Answer:** Yes. Strategy:

1. Set up Playwright alongside existing Selenium tests
2. Convert page objects first (locators + methods)
3. Replace Selenium selectors with Playwright locators (getByRole preferred)
4. Remove explicit waits (Playwright auto-waits)
5. Replace Assert class with expect()
6. Convert one test suite at a time
7. Run both in CI until fully migrated

---

## Section 3: TypeScript for SDET (10 Questions)

### Q21: What is TypeScript and why is it used in automation?

**Answer:** TypeScript = JavaScript + static types. Benefits for automation: compile-time error detection, better IDE support (autocomplete, refactoring), self-documenting code, interfaces for data models, and it's the standard for Playwright projects.

### Q22: What is the difference between `interface` and `type`?

**Answer:** Both define object shapes. `interface` supports declaration merging (can extend later) and is preferred for objects. `type` is more flexible — supports unions (`string | number`), intersections (`A & B`), and mapped types. In automation, use `interface` for page objects and data models.

### Q23: Explain async/await in TypeScript.

**Answer:** `async` marks a function as asynchronous (returns a Promise). `await` pauses execution until the Promise resolves. In Playwright, every browser action (goto, click, fill) is async because it communicates with the browser process. Without `await`, code would execute before the action completes.

### Q24: What are Generics? Give an automation example.

**Answer:** Generics create type-safe, reusable functions. Example:

```typescript
async function fetchData<T>(url: string): Promise<T> {
  const response = await request.get(url);
  return response.json() as T;
}
const users = await fetchData<UserResponse>("/api/users");
```

The function works with any response type while maintaining type safety.

### Q25: What is optional chaining (?.) and nullish coalescing (??)?

**Answer:** `?.` safely accesses nested properties — returns undefined instead of throwing if parent is null. `??` provides a default value for null/undefined (unlike `||` which also defaults for 0, '', false). Example: `const url = process.env.URL ?? 'https://default.com'`.

### Q26: Explain `Promise.all()` and `Promise.race()`.

**Answer:** `Promise.all()` waits for ALL promises to resolve (or ANY to reject). Good for parallel operations. `Promise.race()` returns the result of the FIRST promise to settle. Use case: API request with timeout — race between the request and a timeout promise.

### Q27: What are union types and how are they useful?

**Answer:** Union types allow a variable to be one of several types: `type Status = 'passed' | 'failed' | 'skipped'`. The compiler enforces valid values. Very useful for test status, browser names, environment names — you get autocomplete and compile-time validation.

### Q28: How do you handle errors in TypeScript?

**Answer:** Use try/catch with typed errors:

```typescript
try {
  await page.locator("#element").click({ timeout: 5000 });
} catch (error) {
  if (error instanceof Error) {
    console.log("Click failed:", error.message);
  }
}
```

For expected failures, use `expect(locator).not.toBeVisible()` instead of try/catch.

### Q29: What is destructuring and the spread operator?

**Answer:** Destructuring extracts values: `const { name, age } = user;` or `const [first, ...rest] = items;`. Spread (`...`) copies/merges: `const merged = { ...defaults, ...overrides }`. Very common in test data setup and configuration merging.

### Q30: Explain `Record`, `Partial`, and `Pick` utility types.

**Answer:**

- `Record<string, number>` — Object with string keys and number values
- `Partial<User>` — Makes all properties of User optional (great for update operations)
- `Pick<User, 'name' | 'email'>` — Select specific properties only
  These are commonly used for API request/response typing in automation.

---

## Section 4: Framework Design (10 Questions)

### Q31: How would you design a Playwright automation framework from scratch?

**Answer:**

1. **Project structure:** tests/, pages/, utils/, fixtures/, test-data/, reports/
2. **Config:** playwright.config.ts with multi-browser, reporters, timeouts
3. **POM:** BasePage + page-specific classes with locators and methods
4. **Custom fixtures:** Pre-configured pages, authenticated sessions
5. **Test data:** JSON files + .env for sensitive data
6. **CI/CD:** GitHub Actions with sharding and report artifacts
7. **Reporting:** HTML reporter with screenshots on failure, video on retry

### Q32: What design patterns do you use in test automation?

**Answer:**

- **Page Object Model** — Encapsulate page elements and actions
- **Factory Pattern** — Create test data objects
- **Builder Pattern** — Build complex test configurations
- **Singleton** — Single browser instance
- **Strategy Pattern** — Different login strategies (UI, API, cookie)

### Q33: How do you handle test data in your framework?

**Answer:** Separate data from tests using JSON/CSV files. Sensitive data in .env (never committed). Parameterized tests iterate over data sets. Unique data generated at runtime (random emails, timestamps). Test data cleanup in afterEach/afterAll hooks.

### Q34: How do you handle flaky tests?

**Answer:**

1. **Identify:** Track flaky tests in CI reports
2. **Root cause:** Use Trace Viewer to debug timing issues
3. **Fix:** Replace hard waits with auto-waiting, use stable locators, ensure test isolation
4. **Mitigate:** Set retries: 2 on CI, capture screenshots on failure
5. **Prevent:** Code review for anti-patterns, enforce no hard waits

### Q35: How do you organize test suites in a large project?

**Answer:**

- **By feature:** tests/login/, tests/checkout/, tests/profile/
- **By type:** tests/smoke/, tests/regression/, tests/api/
- **Tags:** Use `test.describe('tag', ...)` or `grep` for filtering
- **Config projects:** Separate configs for different environments
- **Sharding:** Split across CI machines

### Q36: How do you implement reporting in your framework?

**Answer:** Multiple reporters in config: HTML (visual), JUnit (CI integration), list (console). Screenshots on failure, video on retry. Custom reporter for Slack/email notifications. Test results dashboard for trend analysis. Trace viewer for debugging failures.

### Q37: How do you handle authentication?

**Answer:**

1. Login once in a global setup (setup project)
2. Save state: `context.storageState({ path: 'auth.json' })`
3. Reuse in all tests: `use: { storageState: 'auth.json' }`
4. For API tests: store auth token and pass in headers
5. For multiple roles: create different storage states

### Q38: How do you run tests in parallel?

**Answer:** Playwright uses workers for parallel execution. Set `fullyParallel: true` in config. Each worker has its own browser. Tests must be independent (no shared state). For CI, use sharding (`--shard=1/4`) across multiple machines. Control degree with `workers: 4` or `workers: '50%'`.

### Q39: How do you handle environment-specific configuration?

**Answer:** Use .env files per environment (.env.staging, .env.prod). Load via dotenv. Config reads from env vars: `baseURL: process.env.BASE_URL`. CI passes env vars through secrets. Have .env.example as template. Never hardcode environment URLs.

### Q40: How do you integrate with CI/CD?

**Answer:** GitHub Actions/Jenkins pipeline:

1. Trigger on push/PR
2. Install dependencies and browsers
3. Run tests with retries and sharding
4. Upload HTML report as artifact
5. Post results to Slack/Teams
6. Block merge on test failure

---

## Section 5: Debugging & Troubleshooting (5 Questions)

### Q41: How do you debug a failing test in Playwright?

**Answer:** Progression:

1. Read error message and stack trace carefully
2. Run with `--headed` to see what's happening
3. Run with `--debug` for step-through
4. Add `page.pause()` at the failing point
5. Run with `--trace on` and use Trace Viewer
6. Check for timing issues (element not ready)
7. Check for locator issues (wrong selector)

### Q42: A test passes locally but fails in CI. How do you investigate?

**Answer:**

1. Check CI logs for the exact error
2. Download and review the trace file
3. Check if it's a timing issue (CI is slower) — increase timeouts
4. Check screen resolution differences — set consistent viewport
5. Check if site behaves differently on Linux (CI) vs Windows (local)
6. Run with `--trace on` in CI and download artifacts

### Q43: How do you handle "element not found" errors?

**Answer:**

1. Verify the locator is correct (use Playwright Inspector: `--debug`)
2. Check if element is in an iframe (use frameLocator)
3. Check if element is dynamically loaded (needs to wait for something)
4. Check if page has changed (URL redirect, SPA navigation)
5. Use `page.pause()` and inspect the DOM at that point
6. Try a different locator strategy (role, testid, text)

### Q44: How do you handle TimeoutError?

**Answer:**

1. First check if the element actually exists on the page
2. Increase specific timeout: `locator.click({ timeout: 15000 })`
3. Check for network issues (slow response)
4. Check for popup/dialog blocking the element
5. Use `waitForResponse()` if waiting for API data
6. Never solve with hard waits (`waitForTimeout`)

### Q45: How do you identify and fix flaky tests?

**Answer:**

1. Run test 10 times: `npx playwright test --repeat-each=10`
2. If it fails sometimes — it's flaky
3. Common causes: race conditions, shared state, network timing
4. Fix: use auto-waiting, make tests independent, use `expect()` assertions
5. Track flaky tests with `--retries` and trace on retry

---

## Section 6: API Testing (5 Questions)

### Q46: How does Playwright support API testing?

**Answer:** Playwright has a built-in `request` fixture with HTTP methods: get(), post(), put(), patch(), delete(). No extra library needed. Can validate status codes, headers, and response body. Integrates beautifully with UI tests — use API to set up data, UI to verify.

### Q47: How do you validate an API response?

**Answer:**

```typescript
const response = await request.get("/api/users");
expect(response.status()).toBe(200);
expect(response.ok()).toBeTruthy();
expect(response.headers()["content-type"]).toContain("json");
const body = await response.json();
expect(body).toHaveProperty("data");
expect(body.data).toBeInstanceOf(Array);
```

### Q48: How do you test authenticated APIs?

**Answer:** Login via API first, extract the token, and pass it in subsequent requests:

```typescript
const loginResp = await request.post("/api/login", {
  data: { email, password },
});
const { token } = await loginResp.json();
const dataResp = await request.get("/api/data", {
  headers: { Authorization: `Bearer ${token}` },
});
```

### Q49: When would you use API testing vs UI testing?

**Answer:** API testing for: fast feedback, backend validation, CRUD operations, negative testing (400, 401, 500). UI testing for: user flows, visual verification, cross-browser behavior, accessibility. Ideal: API for setup + cleanup, UI for critical user journeys.

### Q50: How do you combine API and UI testing?

**Answer:** Pattern:

1. Create test data via API (faster than UI)
2. Navigate to the page
3. Verify data appears correctly in UI
4. Perform UI actions
5. Verify backend state via API
   This hybrid approach is faster and more thorough.

---

## Section 7: Scenario-Based Questions (5+ Questions)

### Q51: "How would you automate a login flow with captcha?"

**Answer:** You can't automate CAPTCHA directly (that's the point!). Approaches:

1. Ask dev to disable CAPTCHA in test environment
2. Use API to login (bypass CAPTCHA)
3. Use a test-specific CAPTCHA key that always passes
4. Use `storageState` to save and reuse login session

### Q52: "A dropdown loads options from an API. How do you test it?"

**Answer:**

1. Wait for the API response: `page.waitForResponse('**/api/options')`
2. Click the dropdown
3. Wait for options to be visible
4. Select an option
5. Alternatively: mock the API to return specific options for deterministic testing

### Q53: "How would you test a search with autocomplete?"

**Answer:**

1. Use `pressSequentially()` (not fill()) to type character by character
2. Wait for autocomplete dropdown to appear
3. Verify suggestions match the search term
4. Click a suggestion
5. Verify the selection was applied
6. Test debounce timing with different typing speeds

### Q54: "How would you handle an app that requires 2FA?"

**Answer:**

1. Use a test account with a known TOTP seed
2. Generate OTP in code using a TOTP library
3. Or: mock the 2FA API to accept any code in test env
4. Or: login once, save storageState, reuse the session

### Q55: "How would you test a real-time notification system?"

**Answer:**

1. Use `page.waitForSelector()` for notification elements
2. Or mock the WebSocket/SSE connection
3. Use `page.on('websocket', ws => ...)` to capture messages
4. Verify notification content and timing
5. Test dismiss/read actions

### Q56: "Design a test for an e-commerce checkout flow."

**Answer:**

1. Login (via API + storageState for speed)
2. Search for a product using POM
3. Add to cart (verify cart count updates)
4. Go to cart (verify product details)
5. Proceed to checkout (fill address via data-driven)
6. Submit payment (mock payment API)
7. Verify order confirmation page
8. Verify order via API (backend check)
   Use POM for all pages, data-driven for addresses, API mocking for payment.
