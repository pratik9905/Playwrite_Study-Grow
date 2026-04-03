# 🔥 Final Round SDET Interview — Deep, Tricky & Experience-Level Q&A

> These are the questions senior interviewers ask to test **real experience**, not textbook knowledge.
> Answer style: confident, to-the-point, with real examples.

---

## Section 1: Playwright Internals & Architecture (Deep)

### Q1: Playwright internally uses which protocols for each browser? How is this different from Selenium?

**Answer:**
Playwright uses **CDP (Chrome DevTools Protocol)** for Chromium, and its own **custom patched protocols** for Firefox and WebKit — it actually patches browser builds to expose automation APIs.

Selenium uses **WebDriver protocol** (W3C standard) which is HTTP-based — request-response. It's slower because every action = HTTP call.

Playwright's approach is **WebSocket-based bidirectional** communication. Commands go out, events come back — simultaneously. This is why:

- Playwright is faster (no HTTP overhead per action)
- Playwright can do things Selenium can't — like intercepting network requests, handling downloads natively, accessing browser console output
- Playwright controls browsers directly, not through a "driver" binary

**Experience angle:** "In my framework, this direct protocol access let us mock APIs at browser level, something we couldn't do easily with Selenium WebDriver."

---

### Q2: What happens internally when you write `await page.click('.btn')`?

**Answer:**
Playwright runs an **actionability check chain** before clicking:

1. **Find** the element using the selector
2. **Wait** until element is **attached** to DOM
3. **Wait** until element is **visible** (not `display:none`, not `visibility:hidden`, not zero-size)
4. **Wait** until element is **stable** (not moving/animating — two consecutive animation frames with same bounding box)
5. **Wait** until element is **enabled** (not `disabled` attribute)
6. **Wait** until element **receives events** (not covered by another element — no `pointer-events: none`)
7. **Scroll** the element into viewport if needed
8. Perform the **actual click** at the element's center point

If any check fails, Playwright retries the entire chain until timeout.

**Tricky follow-up they may ask:** "What if element is stable but overlapped by a modal?"
→ Step 6 catches this — Playwright uses `elementFromPoint()` to verify the target element receives the hit, not the overlay. The click will wait/fail rather than clicking the wrong thing.

---

### Q3: Explain the difference between `page.waitForSelector()` and `locator.waitFor()`. When would you use each?

**Answer:**

```typescript
// Old-style — returns ElementHandle (raw DOM reference, can go stale)
const el = await page.waitForSelector(".item");
await el.click(); // ⚠️ can throw if DOM changes between these lines

// Modern — Locator is lazy, re-queries every time
const locator = page.locator(".item");
await locator.waitFor(); // just waits for it to appear
await locator.click(); // re-queries fresh, never stale
```

**`page.waitForSelector()`** — Returns an `ElementHandle`, which is a direct reference to a DOM node. If the DOM re-renders (React/Angular), this handle becomes **stale** and throws. It's the old way.

**`locator.waitFor()`** — Doesn't return a handle. The Locator is just a **description** ("find `.item`"). Every action re-evaluates the selector. It can never go stale.

**Rule:** Always use Locators. I've only used `waitForSelector` in legacy migration code.

---

### Q4: What is the difference between `browserContext.storageState()` and manually setting cookies? Why does it matter for auth?

**Answer:**

```typescript
// Save full auth state — cookies + localStorage + sessionStorage
await context.storageState({ path: "auth.json" });

// Reuse in new context (skip login entirely)
const context = await browser.newContext({ storageState: "auth.json" });
```

`storageState()` captures **everything**: cookies, localStorage, sessionStorage — the complete session snapshot.

Manually setting cookies only handles cookies. Many modern apps store JWT tokens in `localStorage` or session data in `sessionStorage`. Setting only cookies won't authenticate you.

**Why it matters in frameworks:**

- Run login **once** in `globalSetup`
- Save `storageState` to a file
- All tests reuse it → **login runs once, not N times**
- 50 tests × 3 seconds login = 150 seconds saved

**Experience angle:** "In our CI pipeline, we had 200+ tests. Moving to `storageState` for auth cut our total suite time from 45 minutes to 18 minutes."

---

### Q5: How does Playwright achieve test isolation? What's the cost?

**Answer:**
Each test gets a **fresh BrowserContext** — new cookies, new localStorage, new session. It's like opening incognito. But the **browser process is shared** across tests (not closed and reopened).

**Cost:** Context creation is fast (~50ms) but not free. If you have 500 tests creating 500 contexts, the browser process memory grows. Playwright handles this with **worker isolation** — each worker gets its own browser process, and tests are distributed across workers. Workers run in parallel.

**Tricky part:** If test A modifies a global server-side state (like creating a user in DB), test B in another worker **can see it** — context isolation is **client-side only**. For server-side isolation, you need test data strategies (unique emails, cleanup hooks).

---

### Q6: What happens when `fullyParallel: true` is set? How is it different from default?

**Answer:**

- **Default (`fullyParallel: false`):** Tests within the **same file** run **serially** (in order). Different **files** run in parallel across workers.
- **`fullyParallel: true`:** Every single test is independent. Tests even **within the same file** can run on different workers in parallel.

**When NOT to use `fullyParallel`:**
If tests in a file share state via `test.beforeAll()` — like creating a user once and all tests use it — parallel will break because `beforeAll` runs per-worker, not globally. Each worker creates its own user.

```typescript
// This BREAKS with fullyParallel if tests depend on shared state from beforeAll
test.beforeAll(async () => { /* create shared user */ });
test('uses shared user A', ...);
test('uses shared user B', ...);
```

**Fix:** Use `test.describe.configure({ mode: 'serial' })` for those specific tests.

---

## Section 2: Locators & Selectors (Tricky)

### Q7: Why does Playwright recommend `getByRole()` over CSS selectors? Give a real scenario where CSS breaks but role doesn't.

**Answer:**
`getByRole()` queries the **accessibility tree**, not the DOM. It's resilient to:

- Class name changes (`.btn-primary` → `.btn-submit`): CSS breaks, role doesn't
- Component library upgrades (Material UI v4→v5 renamed classes): CSS breaks
- HTML restructuring (button moved inside a wrapper div): CSS with parent-child breaks

**Real scenario:**

```typescript
// CSS — breaks when devs change class names
page.locator(".submit-btn"); // ❌ dev renamed to .form-submit

// Role — works regardless of class/structure changes
page.getByRole("button", { name: "Submit" }); // ✅ always works
```

**The accessibility tree only cares about:** element role (button, link, textbox) + accessible name (from text content, `aria-label`, `<label>`). These rarely change because changing them breaks screen readers, and there's usually an a11y audit process.

**Experience angle:** "We reduced our test maintenance by ~60% after migrating from CSS selectors to role-based locators. Class names changed every sprint, roles stayed stable."

---

### Q8: What's the difference between `locator.filter()` and `locator.locator()`? When do you use which?

**Answer:**

```typescript
const items = page.locator(".product-card");

// filter() — narrows based on text or another locator
items.filter({ hasText: "iPhone" }); // cards containing "iPhone"
items.filter({ has: page.locator(".on-sale") }); // cards that have .on-sale child

// locator() — finds CHILDREN within each match
items.locator(".price"); // finds .price INSIDE each .product-card
```

**Key difference:**

- `filter()` = "which of these parent elements match my condition?" → returns subset of same elements
- `locator()` = "find this child inside those parents" → returns different (child) elements

**Tricky combo:**

```typescript
// Find the price of the product card that says "iPhone"
page.locator(".product-card").filter({ hasText: "iPhone" }).locator(".price");
```

This is the **correct pattern** — filter to the right parent, then locate the child.

---

### Q9: `page.getByText('Submit')` vs `page.getByRole('button', { name: 'Submit' })` — what's the practical difference?

**Answer:**

```html
<div>Submit your application</div>
<button>Submit</button>
<a href="/submit">Submit</a>
```

- `getByText('Submit')` → Matches **ALL THREE** (div, button, link) → **strict mode violation** (fails)
- `getByRole('button', { name: 'Submit' })` → Matches **only the button** → works perfectly

`getByText()` searches **all visible text** in any element. `getByRole()` filters by **role first**, then by name within that role.

**Rule of thumb:** Use `getByText()` only for non-interactive elements (headings, paragraphs, labels). For interactive elements, always use `getByRole()`.

---

### Q10: How do you handle dynamic elements that appear after AJAX calls? What if there's no visible indicator?

**Answer:**
**Best approach — wait for the network response:**

```typescript
// Wait for the API call to complete, then check UI
const responsePromise = page.waitForResponse(
  (r) => r.url().includes("/api/products") && r.status() === 200,
);
await page.getByRole("button", { name: "Load More" }).click();
await responsePromise;

// Now the data is loaded, assert safely
await expect(page.locator(".product-card")).toHaveCount(20);
```

**If you don't know the API endpoint:**

```typescript
await page.waitForLoadState("networkidle"); // wait until no network activity for 500ms
```

**If it's a WebSocket-driven update (no HTTP call):**

```typescript
// Poll for the element with auto-retry
await expect(page.locator(".dynamic-item")).toBeVisible({ timeout: 10000 });
```

**Never do this:**

```typescript
await page.waitForTimeout(3000); // ❌ arbitrary wait, flaky
```

---

## Section 3: Framework Design (Experience Questions)

### Q11: How would you design a Playwright framework from scratch for a 100-test suite? Walk me through the architecture.

**Answer:**

```
project/
├── playwright.config.ts      # Multi-browser, CI/local config
├── tests/
│   ├── smoke/                # Critical path (run on every PR)
│   ├── regression/           # Full suite (nightly)
│   └── api/                  # API-only tests
├── pages/                    # Page Object Model
│   ├── BasePage.ts           # Common methods (navigate, screenshot)
│   ├── LoginPage.ts
│   └── DashboardPage.ts
├── fixtures/
│   └── custom-fixtures.ts    # Auth fixture, DB fixture
├── utils/
│   ├── helpers.ts            # Random data, date formatters
│   └── api-client.ts         # Reusable API wrapper
├── test-data/
│   ├── users.json            # Static test data
│   └── factories/            # Dynamic data generators
├── .env.local / .env.ci      # Environment configs
└── .github/workflows/ci.yml  # CI pipeline with sharding
```

**Key decisions I'd make:**

1. **Auth via API, not UI** — `globalSetup` logs in via API, saves `storageState`, all tests reuse it
2. **Fixtures over beforeEach** — Custom fixtures for common setup (logged-in page, seeded data)
3. **Tagging** — `@smoke`, `@regression` tags for selective runs: `--grep @smoke`
4. **Parallel by default** — `fullyParallel: true`, serial only where needed
5. **CI sharding** — Split across 3-4 shards for 100 tests: `--shard=1/4`
6. **Retry on CI only** — `retries: process.env.CI ? 2 : 0`
7. **Reports** — HTML for local, JSON/JUnit for CI integration

**Experience angle:** "In my last project, this structure handled 300+ tests with 12-minute CI runs, down from 40+ minutes after adding sharding and API-based auth."

---

### Q12: How do you handle test data in a large framework? What problems have you faced?

**Answer:**
**Strategy (layered):**

1. **Static data** — JSON files for fixed scenarios (login credentials, product names)
2. **Dynamic data** — Factory functions generating unique data per run
3. **API-seeded data** — Create data via API in fixtures, clean up in afterEach

```typescript
// Factory pattern — unique data every run
function createUser() {
  const id = Date.now();
  return {
    email: `user_${id}@test.com`,
    name: `TestUser_${id}`,
    password: "Test@12345",
  };
}
```

**Problems I've faced:**

1. **Shared data conflicts** — Two parallel workers creating user with same email → constraint violation. Fix: unique IDs per worker (`test.info().workerIndex` as seed)
2. **Stale data** — Static JSON with hardcoded product IDs; product deleted from DB → tests fail. Fix: Create data via API in `beforeAll`, don't hardcode IDs
3. **Environment-specific data** — Staging has different users than QA. Fix: Environment-specific `.env` files + helper: `getEnvVar('TEST_USER')`
4. **Data cleanup** — Tests create data but don't delete → DB bloat, flaky dependent tests. Fix: Every `beforeAll` that creates data has a corresponding `afterAll` delete

---

### Q13: How do you handle flaky tests? Not just retry — a systematic approach.

**Answer:**
**My 5-step approach:**

**Step 1 — Identify:** Track flaky tests over time. In CI, use `--reporter=json` and parse for tests that pass on retry but failed first attempt.

**Step 2 — Categorize the root cause:**

- **Timing** (80% of flaky tests) — Race conditions, elements not ready
- **Data** (15%) — Tests depend on shared/mutable data
- **Environment** (5%) — Network latency, third-party service down

**Step 3 — Fix based on category:**

```typescript
// TIMING FIX: Replace hard waits with proper assertions
// ❌ Before
await page.waitForTimeout(2000);
expect(await page.locator(".count").textContent()).toBe("5");

// ✅ After
await expect(page.locator(".count")).toHaveText("5");
```

```typescript
// DATA FIX: Isolate test data
// ❌ Before — shared user, parallel tests clash
const user = { email: "test@test.com" };

// ✅ After — unique per test
const user = { email: `test_${Date.now()}@test.com` };
```

**Step 4 — Quarantine:** If you can't fix immediately, tag as `@flaky` and run separately. Don't block the pipeline.

**Step 5 — Retry as last resort:** `retries: 2` on CI is OK for infrastructure flakiness, but if a test needs retries to pass, it has a bug.

**Experience angle:** "We went from 15% flaky rate to under 2% in 3 sprints by systematically fixing timing issues — 80% were just missing web-first assertions."

---

### Q14: How do you integrate Playwright tests into CI/CD? What's your pipeline design?

**Answer:**

```yaml
# PR pipeline (fast feedback — under 10 min)
on: pull_request
jobs:
  smoke-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps chromium  # only chromium for speed
      - run: npx playwright test --grep @smoke --shard=${{ matrix.shard }}/${{ strategy.job-total }}
    strategy:
      matrix:
        shard: [1, 2]

# Nightly pipeline (full regression)
on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM daily
jobs:
  regression:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - run: npx playwright test --shard=${{ matrix.shard }}/4
      # All browsers, all tests, with retries
```

**Key CI decisions:**

1. **PR = smoke only, Chromium only** — Fast feedback (3-5 min)
2. **Nightly = full regression, all browsers** — Comprehensive (15-20 min with sharding)
3. **Artifacts** — Always upload HTML report + trace files on failure
4. **Sharding** — Split across machines for parallelism
5. **Caching** — Cache `node_modules` and Playwright browsers between runs
6. **Failure notification** — Slack/Teams webhook on nightly failure

---

### Q15: What's your approach when a test works locally but fails in CI?

**Answer:**
**Debugging checklist (in order):**

1. **Check the trace/screenshot** — CI artifacts should have `trace.zip` and failure screenshots. Open trace: `npx playwright show-trace trace.zip`

2. **Environment differences:**
   - CI usually runs **headless** — some elements behave differently (tooltip positioning, hover states)
   - CI has **smaller viewport** by default — responsive layout may hide elements
   - CI is **slower** — timeouts may need adjustment

3. **Common causes:**

   ```typescript
   // Viewport: CI default may be smaller
   // Fix: explicitly set in config
   use: { viewport: { width: 1280, height: 720 } }

   // Timezone: CI runs UTC, local runs IST
   // Fix: mock time or use Date.toLocaleDateString() carefully

   // Font rendering: CI (Linux) vs Local (Windows/Mac)
   // Fix: visual comparison tests need platform-specific snapshots
   ```

4. **Network:** CI behind proxy/firewall? Third-party site blocked?

5. **Parallel race condition:** Locally runs 1 worker (sequential), CI runs multiple workers (parallel). Test passes alone, fails in parallel = **shared state bug**.

**Quick debug move:** Run on CI with `--trace on` and download the trace artifact. 90% of CI-only failures are visible in the trace.

---

## Section 4: TypeScript (Tricky Questions)

### Q16: What's the difference between `interface` and `type` in TypeScript? Which do you use for Page Objects?

**Answer:**

```typescript
// Interface — extendable, mergeable
interface User {
  name: string;
  email: string;
}
interface User {
  // declaration merging — VALID, adds to existing
  role: string;
}

// Type — more flexible, can do unions/intersections
type Status = "active" | "inactive"; // interface CAN'T do this
type ApiResponse = User & { token: string }; // intersection
```

**Key differences:**
| Feature | Interface | Type |
|---------|-----------|------|
| Extend | `extends` | `&` (intersection) |
| Merge declarations | ✅ Yes | ❌ No |
| Union types | ❌ No | ✅ Yes |
| Mapped types | ❌ No | ✅ Yes |

**For Page Objects:** I use **classes** (which implicitly create interfaces). For test data shapes, I use **interfaces** because they're cleaner for object shapes. For union types (like status enums), I use **type aliases**.

---

### Q17: Explain `async/await` error handling in Playwright tests. What happens if you forget `await`?

**Answer:**
**If you forget `await`:**

```typescript
// ❌ Missing await — DANGEROUS
page.click(".button"); // Returns Promise, doesn't wait
page.fill("#input", "x"); // Runs IMMEDIATELY, before click finishes
// Result: race condition, flaky test
```

The function returns a **Promise** but doesn't pause execution. The next line runs before the action completes. Test might pass sometimes, fail other times.

**Error handling patterns:**

```typescript
// Pattern 1: Let Playwright handle it (MOST COMMON)
// If click fails, test fails with clear error + screenshot
await page.click(".button");

// Pattern 2: Explicit try-catch (RARE — only for expected failures)
try {
  await page.click(".optional-popup", { timeout: 2000 });
} catch {
  // Popup didn't appear, that's OK
}

// Pattern 3: Conditional action (BETTER than try-catch)
if (await page.locator(".optional-popup").isVisible()) {
  await page.locator(".optional-popup").click();
}
```

**Rule:** Don't wrap every action in try-catch. Let Playwright's built-in error reporting handle failures. Only catch expected exceptions.

---

### Q18: What are Generics? How would you use them in a test framework?

**Answer:**
Generics = **type parameters** — write code that works with any type while staying type-safe.

```typescript
// Generic API response handler
async function apiGet<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return response.json() as T;
}

// Usage — TypeScript knows the return type
interface User {
  id: number;
  name: string;
}
const user = await apiGet<User>("/api/user/1");
console.log(user.name); // ✅ TypeScript autocomplete works

interface Product {
  id: number;
  price: number;
}
const product = await apiGet<Product>("/api/product/1");
console.log(product.price); // ✅ TypeScript knows it's a number
```

**Real framework usage:**

```typescript
// Generic test data loader
function loadTestData<T>(fileName: string): T {
  const raw = fs.readFileSync(`test-data/${fileName}`, "utf-8");
  return JSON.parse(raw) as T;
}

const users = loadTestData<User[]>("users.json"); // Type: User[]
const products = loadTestData<Product[]>("products.json"); // Type: Product[]
```

**Why it matters:** Without generics, every function returns `any`, and you lose autocomplete, type checking, and refactoring support.

---

### Q19: What's `Partial<T>`, `Pick<T>`, and `Omit<T>`? How do you use them in test data?

**Answer:**

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

// Partial — ALL fields become optional
type UpdateUser = Partial<User>;
// { id?: number; name?: string; email?: string; ... }
// Use case: PATCH endpoint where you only update some fields

// Pick — select SPECIFIC fields
type LoginCredentials = Pick<User, "email" | "role">;
// { email: string; role: string; }
// Use case: function that only needs certain fields

// Omit — exclude SPECIFIC fields
type CreateUser = Omit<User, "id" | "createdAt">;
// { name: string; email: string; role: string; }
// Use case: POST endpoint where server generates id and timestamp
```

**In test framework:**

```typescript
function createTestUser(overrides: Partial<User> = {}): User {
  return {
    id: Date.now(),
    name: "Default User",
    email: `test_${Date.now()}@test.com`,
    role: "user",
    createdAt: new Date(),
    ...overrides, // override only what you need
  };
}

// Usage
const admin = createTestUser({ role: "admin" });
const custom = createTestUser({ name: "John", email: "john@test.com" });
```

---

## Section 5: Real Scenario Questions (What They Actually Ask)

### Q20: "You have 500 tests and CI takes 60 minutes. How do you bring it under 15 minutes?"

**Answer:**
**Step-by-step approach:**

1. **Audit test duration** — Run with `--reporter=json`, sort by duration. Find the top 20 slowest tests (they're usually 60%+ of total time).

2. **Fix slow tests first:**
   - Replace UI login with API auth + `storageState` → saves ~3 sec/test × 500 = 25 min
   - Replace `waitForTimeout()` calls with proper assertions → each saves 1-5 sec
   - Remove unnecessary `page.goto()` — reuse page state in serial tests

3. **Shard across machines:**

   ```yaml
   strategy:
     matrix:
       shard: [1, 2, 3, 4] # 4 parallel CI machines
   # 60 min ÷ 4 = ~15 min
   ```

4. **Separate smoke vs regression:**
   - PR: Run only `@smoke` (50 tests) → 3-5 min
   - Nightly: Run everything → 15 min (with sharding)

5. **Cache browsers in CI** — Playwright browser download takes 1-2 min. Cache it.

6. **Run API tests without browser** — Pure API tests don't need browser launch. Run them in a separate fast job.

**Result:** 60 min → API auth (saves 25 min) + 4 shards (÷4) → ~9 minutes.

---

### Q21: "A test was passing yesterday, failing today. Nobody changed the test code. How do you debug?"

**Answer:**
**Systematic approach:**

1. **Read the error message** — 50% of the time, the error tells you exactly what changed.

2. **Check what DID change:**
   - `git log --oneline -20` — Any deployment? Config change?
   - Check the application's release notes — New feature? UI change?
   - Check test data — Was shared data modified/deleted?

3. **Run locally:**
   - Passes locally? → Likely CI environment issue (see Q15)
   - Fails locally too? → Application changed

4. **Use trace:**

   ```bash
   npx playwright test failing-test --trace on
   npx playwright show-trace test-results/*/trace.zip
   ```

   Compare today's trace with yesterday's (if you archive them).

5. **Common culprits:**
   - **CSS/class change** — selector `.btn-primary` renamed to `.btn-main`
   - **Text change** — `getByText('Submit')` but button now says `'Submit Form'`
   - **Third-party dependency** — External API down, CDN changed
   - **Data corruption** — Shared test data deleted/modified
   - **Feature flag** — New feature toggled on, changed the flow

6. **Fix → Add guard:** After fixing, improve the test to be resilient against this class of change (e.g., switch from CSS to role-based locator).

---

### Q22: "How do you test a login page that has CAPTCHA?"

**Answer:**
**You don't automate the CAPTCHA itself.** Here are real-world strategies:

1. **Disable CAPTCHA in test environment** (BEST):

   ```
   # .env.test
   CAPTCHA_ENABLED=false
   ```

   Ask dev team to add a feature flag. Most teams do this.

2. **Bypass via API login:**

   ```typescript
   // Skip UI login entirely
   const response = await request.post("/api/auth/login", {
     data: { email: "test@test.com", password: "pass123" },
   });
   const { token } = await response.json();
   await page.evaluate((t) => localStorage.setItem("token", t), token);
   ```

3. **Test CAPTCHA key in test env:**
   Google reCAPTCHA has test keys that always pass:
   - Site key: `6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`
   - Dev team configures this in test env

4. **Mock the CAPTCHA validation:**
   ```typescript
   await page.route("**/recaptcha/api/**", (route) =>
     route.fulfill({ status: 200, body: JSON.stringify({ success: true }) }),
   );
   ```

**Never try to solve CAPTCHA with OCR/AI in tests** — it's slow, unreliable, and defeats the purpose.

---

### Q23: "How do you test file upload & download?"

**Answer:**

```typescript
// FILE UPLOAD
test("upload file", async ({ page }) => {
  // Standard input upload
  await page
    .locator('input[type="file"]')
    .setInputFiles("test-data/sample.pdf");

  // Multiple files
  await page
    .locator('input[type="file"]')
    .setInputFiles(["test-data/file1.pdf", "test-data/file2.pdf"]);

  // For non-standard upload (drag-drop, custom component)
  const [fileChooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.click(".upload-area"), // triggers file chooser
  ]);
  await fileChooser.setFiles("test-data/sample.pdf");
});

// FILE DOWNLOAD
test("download file", async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.click(".download-btn"),
  ]);

  // Verify filename
  expect(download.suggestedFilename()).toBe("report.pdf");

  // Save and verify content
  const path = await download.path();
  const stats = fs.statSync(path!);
  expect(stats.size).toBeGreaterThan(0);

  // Or save to specific location
  await download.saveAs("downloads/report.pdf");
});
```

**Tricky edge case:** Download from a new tab:

```typescript
const [newPage] = await Promise.all([
  context.waitForEvent("page"),
  page.click(".open-in-new-tab"),
]);
const [download] = await Promise.all([
  newPage.waitForEvent("download"),
  newPage.click(".download-btn"),
]);
```

---

### Q24: "How do you test a page with iframes?"

**Answer:**

```typescript
// Named iframe
const frame = page.frameLocator("#payment-iframe");
await frame.locator("#card-number").fill("4111111111111111");

// Nested iframes
const outer = page.frameLocator("#outer");
const inner = outer.frameLocator("#inner");
await inner.locator(".btn").click();

// Dynamic iframe (appears after action)
await page.click(".open-widget");
await page.waitForSelector("iframe#widget-frame");
const widget = page.frameLocator("#widget-frame");
await widget.locator(".submit").click();
```

**Common mistake:**

```typescript
// ❌ WRONG — frame() returns Frame, not Locator
const frame = page.frame({ name: "myframe" });
await frame?.locator(".btn").click();
// This works but Frame methods don't auto-wait like Locators

// ✅ CORRECT — frameLocator returns FrameLocator with auto-waiting
const frame = page.frameLocator("#myframe");
await frame.locator(".btn").click(); // auto-waits properly
```

**Rule:** Always use `frameLocator()` (not `frame()`). It supports auto-waiting and is the modern approach.

---

### Q25: "How do you handle multiple tabs/windows?"

**Answer:**

```typescript
test("handle new tab", async ({ page, context }) => {
  // Wait for new page BEFORE triggering it
  const [newPage] = await Promise.all([
    context.waitForEvent("page"), // listener set FIRST
    page.click('a[target="_blank"]'), // triggers new tab
  ]);

  // Wait for the new page to load
  await newPage.waitForLoadState();

  // Interact with new tab
  await expect(newPage).toHaveTitle("New Tab Title");
  await newPage.fill("#form-input", "data");

  // Switch back to original tab
  await page.bringToFront();
  await expect(page).toHaveTitle("Original Title");

  // Close new tab
  await newPage.close();
});
```

**Popup (window.open):**

```typescript
const [popup] = await Promise.all([
  page.waitForEvent("popup"),
  page.click(".open-popup"),
]);
await popup.waitForLoadState();
await expect(popup).toHaveURL(/callback/);
```

**Critical pattern:** Always set the event listener **before** the action that triggers the new page. `Promise.all([wait, action])` ensures no race condition.

---

## Section 6: API Testing (Deep)

### Q26: How do you test authenticated APIs in Playwright?

**Answer:**

```typescript
// Approach 1: Login first, reuse context
test("authenticated API", async ({ request }) => {
  // Login
  const loginResp = await request.post("/api/login", {
    data: { email: "admin@test.com", password: "pass123" },
  });
  const { token } = await loginResp.json();

  // Use token in subsequent requests
  const resp = await request.get("/api/admin/users", {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(resp.status()).toBe(200);
});

// Approach 2: Configure in fixture (BETTER for many tests)
// playwright.config.ts
export default defineConfig({
  use: {
    extraHTTPHeaders: {
      Authorization: `Bearer ${process.env.API_TOKEN}`,
    },
  },
});

// Approach 3: Custom request fixture
const test = base.extend<{ authRequest: APIRequestContext }>({
  authRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: "https://api.example.com",
      extraHTTPHeaders: {
        Authorization: `Bearer ${process.env.API_TOKEN}`,
      },
    });
    await use(context);
    await context.dispose();
  },
});
```

---

### Q27: How do you validate API response schema (not just status code)?

**Answer:**

```typescript
test("validate response schema", async ({ request }) => {
  const resp = await request.get("/api/users");
  const body = await resp.json();

  // Status check
  expect(resp.status()).toBe(200);

  // Structure check — verify required fields exist and have correct types
  expect(body).toHaveProperty("data");
  expect(Array.isArray(body.data)).toBe(true);
  expect(body.data.length).toBeGreaterThan(0);

  // Validate first item's shape
  const user = body.data[0];
  expect(user).toHaveProperty("id");
  expect(user).toHaveProperty("email");
  expect(user).toHaveProperty("first_name");
  expect(typeof user.id).toBe("number");
  expect(typeof user.email).toBe("string");
  expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/); // email format

  // Pagination check
  expect(body).toHaveProperty("page");
  expect(body).toHaveProperty("total");
  expect(typeof body.total).toBe("number");
});
```

**For complex schemas**, use a library like `zod`:

```typescript
import { z } from "zod";

const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
});

const ResponseSchema = z.object({
  page: z.number(),
  data: z.array(UserSchema),
  total: z.number(),
});

test("schema validation with zod", async ({ request }) => {
  const resp = await request.get("/api/users");
  const body = await resp.json();
  const result = ResponseSchema.safeParse(body);
  expect(result.success).toBe(true);
});
```

---

## Section 7: Tricky "Gotcha" Questions

### Q28: What's wrong with this code?

```typescript
test("verify items", async ({ page }) => {
  await page.goto("/products");
  const count = await page.locator(".item").count();
  expect(count).toBe(5);
});
```

**Answer:**
The assertion `expect(count).toBe(5)` is **NOT auto-retrying**. It runs once. If items load async, `count` might be 0 at the moment it's called.

**Fix:**

```typescript
// ✅ Auto-retrying assertion
await expect(page.locator(".item")).toHaveCount(5);
```

`toHaveCount()` automatically retries until count equals 5 or timeout. The original code evaluates once and fails immediately.

**General rule:** Never do `const value = await locator.something(); expect(value).toBe(x)`. Always use `await expect(locator).toHaveXxx()`.

---

### Q29: What's wrong with this POM?

```typescript
class LoginPage {
  emailInput = this.page.locator("#email");
  constructor(private page: Page) {}
}
```

**Answer:**
`emailInput` is initialized **before** the constructor runs! Class field initializers execute before constructor body in TypeScript/JavaScript.

When `emailInput = this.page.locator('#email')` runs, `this.page` is **undefined** → runtime error.

**Fix:**

```typescript
class LoginPage {
  readonly emailInput: Locator;

  constructor(private page: Page) {
    this.emailInput = page.locator("#email"); // ✅ after page is set
  }
}
```

Or use shorthand with explicit initialization:

```typescript
class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;

  constructor(private page: Page) {
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
  }
}
```

---

### Q30: What's the difference between `test.describe.serial` and `test.describe.configure({ mode: 'serial' })`?

**Answer:**
**Functionally identical.** But:

```typescript
// Method 1: Explicit serial describe block
test.describe.serial('checkout flow', () => {
  test('add to cart', ...);
  test('enter address', ...);
  test('payment', ...);
});

// Method 2: Configure mode (more flexible)
test.describe('checkout flow', () => {
  test.describe.configure({ mode: 'serial' });
  test('add to cart', ...);
  test('enter address', ...);
  test('payment', ...);
});
```

**Key behavior:** In serial mode, if test 1 fails, **tests 2 and 3 are SKIPPED** (not run). Playwright assumes they depend on test 1.

**When to use serial:** Multi-step workflows where order matters (checkout, registration flow). But **most of the time, you should NOT need serial** — if tests are properly isolated, they don't depend on each other.

**Interview trap:** They might ask "should you use serial for a login → dashboard → logout flow?"

- **No.** Each test should be independent. Use `storageState` to start each test already logged in. Only use serial for genuinely sequential multi-step flows that can't be split.

---

### Q31: How do you run tests in a specific order?

**Answer:**
**Short answer:** You shouldn't need to. If tests need ordering, it's a test design smell.

**But if you really must:**

```typescript
// Within a file — serial mode
test.describe.serial('ordered', () => {
  test('first', ...);   // runs first
  test('second', ...);  // runs second
});

// Across files — testProject dependencies (Playwright 1.35+)
// playwright.config.ts
export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /global.setup\.ts/ },
    { name: 'tests', dependencies: ['setup'] },
    { name: 'teardown', dependencies: ['tests'], testMatch: /global.teardown\.ts/ },
  ],
});
```

**The right approach:** Make each test self-contained. If test B needs data from test A, test B should create its own data (or use a shared fixture).

---

### Q32: What's the difference between `toHaveText()` and `toContainText()`?

**Answer:**

```typescript
// Element: <span>Hello World</span>

await expect(locator).toHaveText("Hello World"); // ✅ exact match
await expect(locator).toHaveText("Hello"); // ❌ FAILS — partial
await expect(locator).toContainText("Hello"); // ✅ partial match

// Element: <div>  Hello  World  </div>  (extra whitespace)
await expect(locator).toHaveText("Hello World"); // ✅ Playwright normalizes whitespace!

// Multiple elements:
// <li>Apple</li><li>Banana</li><li>Cherry</li>
await expect(locator).toHaveText(["Apple", "Banana", "Cherry"]); // ✅ array match
```

**Gotcha:** `toHaveText()` does **whitespace normalization** — multiple spaces, newlines, tabs are collapsed into single spaces. So `"Hello   World"` matches `"Hello World"`.

---

### Q33: If you use `page.evaluate()`, can you access Playwright variables inside it?

**Answer:**
**No.** `page.evaluate()` runs code **inside the browser**. Playwright variables exist in **Node.js**. They're different environments.

```typescript
// ❌ WRONG — locator doesn't exist in browser context
const locator = page.locator(".item");
await page.evaluate(() => {
  console.log(locator.textContent()); // ReferenceError: locator is not defined
});

// ✅ CORRECT — pass data as parameter
const name = "John";
await page.evaluate((n) => {
  document.title = n; // runs in browser with passed value
}, name);

// ✅ Multiple values
await page.evaluate(
  ({ name, age }) => {
    localStorage.setItem("user", JSON.stringify({ name, age }));
  },
  { name: "John", age: 30 },
);
```

**Rule:** You can pass **serializable data** (strings, numbers, objects, arrays) into `evaluate()`. You **cannot** pass Playwright objects (Page, Locator, etc.).

---

### Q34: How would you test a real-time feature (WebSocket chat, live notifications)?

**Answer:**

```typescript
test("real-time notification", async ({ page }) => {
  await page.goto("/dashboard");

  // Option 1: Wait for DOM changes (simplest)
  await expect(page.locator(".notification-badge")).toHaveText("1", {
    timeout: 30000, // longer timeout for real-time events
  });

  // Option 2: Listen to WebSocket frames
  page.on("websocket", (ws) => {
    console.log(`WebSocket opened: ${ws.url()}`);
    ws.on("framereceived", (event) => {
      console.log(`Received: ${event.payload}`);
    });
  });

  // Option 3: Mock WebSocket for controlled testing
  // Trigger event from another browser context (simulating another user)
  const otherUser = await browser.newContext();
  const otherPage = await otherUser.newPage();
  await otherPage.goto("/dashboard");
  await otherPage.fill("#message", "Hello from other user");
  await otherPage.click("#send");

  // Verify original page received the message
  await expect(page.locator(".chat-message").last()).toContainText(
    "Hello from other user",
  );
});
```

---

### Q35: "Tell me about a challenging test automation problem you solved."

**Answer (template — customize with your experience):**

> "We had an e-commerce checkout flow that was extremely flaky — 40% failure rate in CI. After investigation, I found three root causes:
>
> 1. **Race condition** — The payment widget loaded in an iframe from a third-party. Our test clicked 'Pay' before the iframe loaded. **Fix:** Used `frameLocator()` with `waitFor()` to ensure iframe was ready.
> 2. **Shared test data** — Multiple parallel workers used the same credit card number, triggering the payment provider's fraud detection. **Fix:** Created a pool of test card numbers, each worker gets a unique one using `test.info().workerIndex`.
> 3. **Network timing** — The payment API response took 5-15 seconds. Our timeout was 10 seconds. **Fix:** Increased timeout for that specific assertion + added `waitForResponse()` to wait for the payment callback.
>
> After these fixes, the failure rate dropped from 40% to 0.5%. The remaining 0.5% was genuine payment provider downtime, which we handled with retries."

---

## Quick Revision — Top 10 Things Interviewers Want to Hear

1. **"I use role-based locators"** — shows you follow best practices
2. **"I use web-first assertions that auto-retry"** — shows you understand flakiness
3. **"Auth via API, not UI"** — shows you optimize for speed
4. **"I use storageState for session reuse"** — shows you know Playwright's killer feature
5. **"I shard tests in CI"** — shows you think about pipeline performance
6. **"I use custom fixtures"** — shows you write maintainable code
7. **"I never use hard waits"** — shows you understand auto-waiting
8. **"I use frameLocator, not frame"** — shows you know the modern API
9. **"I categorize flaky tests by root cause"** — shows systematic debugging
10. **"I design tests to be independent"** — shows proper test architecture thinking
