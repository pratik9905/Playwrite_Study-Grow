# 📘 Topic 2: TypeScript Basics for Automation

## Concept Explanation

**TypeScript kyu zaruri hai SDET ke liye?**
TypeScript = JavaScript + Types. Iska matlab hai ki aapko errors COMPILE TIME pe pata chal jaate hain, run time pe nahi. SDET interviews mein TypeScript ka basic knowledge mandatory hai.

**Key benefits for automation:**

- **Type Safety** — Wrong type use karo toh IDE mein hi error dikhega
- **Better IDE Support** — Autocomplete, refactoring, jump to definition
- **Self-documenting** — Types se pata chalta hai function kya expect karta hai
- **Industry Standard** — Most Playwright projects use TypeScript

---

## Key Concepts

See: `tests/01-basics/typescript-basics.spec.ts`

### 1. Basic Types

```typescript
// Primitive types
let name: string = "Playwright";
let timeout: number = 5000;
let isHeaded: boolean = true;

// Array
let browsers: string[] = ["chromium", "firefox", "webkit"];

// Union type — can be any of these
let status: "passed" | "failed" | "skipped" = "passed";
```

### 2. Interfaces

```typescript
// Interface defines the SHAPE of an object
interface TestResult {
  name: string;
  status: "passed" | "failed";
  duration: number;
  errorMessage?: string; // ? = optional
}

// Usage
const result: TestResult = {
  name: "Login Test",
  status: "passed",
  duration: 1500,
};
```

### 3. Async/Await

```typescript
// All Playwright actions are async — they return Promises
// await means "wait for this to finish, then continue"

test("async example", async ({ page }) => {
  await page.goto("https://example.com"); // Wait for navigation
  await page.locator("#btn").click(); // Wait for click
  const title = await page.title(); // Wait and get title
});
```

**Interview Answer:**

> "async/await is syntactic sugar for Promises. In Playwright, every browser action (click, fill, goto) returns a Promise because browser operations are asynchronous. We use `await` to pause execution until the action completes, and `async` to mark functions that contain `await`."

### 4. Generics

```typescript
// Generics let you create reusable, type-safe functions
function getFirst<T>(items: T[]): T | undefined {
  return items[0];
}

getFirst<string>(["a", "b", "c"]); // returns 'a' (string)
getFirst<number>([1, 2, 3]); // returns 1 (number)
```

### 5. Optional Chaining & Nullish Coalescing

```typescript
// ?. — safely access nested properties (won't throw if null/undefined)
const error = result?.errorMessage; // undefined if result is null

// ?? — provide default value for null/undefined
const url = process.env.BASE_URL ?? "https://default.com";
```

### 6. Destructuring

```typescript
// Object destructuring — extract properties
const { name, status } = testResult;

// Array destructuring
const [first, second] = ["chromium", "firefox"];

// Spread operator — merge objects
const updated = { ...testResult, status: "failed" };
```

### 7. Common Array Methods

```typescript
const results = [
  { name: "Test 1", status: "passed" },
  { name: "Test 2", status: "failed" },
  { name: "Test 3", status: "passed" },
];

// filter — keep matching items
const failed = results.filter((r) => r.status === "failed");

// map — transform each item
const names = results.map((r) => r.name);

// find — first matching item
const first = results.find((r) => r.status === "passed");

// some — at least one matches?
const hasFailures = results.some((r) => r.status === "failed");

// every — all match?
const allPassed = results.every((r) => r.status === "passed");

// reduce — accumulate
const count = results.reduce(
  (sum, r) => sum + (r.status === "passed" ? 1 : 0),
  0,
);
```

---

## 🎯 Mini Practice Task

1. Open `tests/01-basics/typescript-basics.spec.ts`
2. Add a new test that:
   - Creates an interface `BrowserConfig` with: name (string), headless (boolean), viewport (object with width and height)
   - Creates an array of 3 BrowserConfig objects
   - Uses `filter` to find configs where headless is true
   - Uses `map` to get all browser names
   - Asserts the results
3. Run: `npx playwright test tests/01-basics/typescript-basics.spec.ts`

---

## ❓ Interview Questions

**Q1: What is the difference between `interface` and `type` in TypeScript?**

> Both can define object shapes. `interface` supports declaration merging (extend later) and is preferred for objects. `type` is more flexible — supports unions, intersections, primitives. In automation, use `interface` for page objects and data models.

**Q2: What is async/await and why is it important in Playwright?**

> async/await handles asynchronous operations. Playwright actions (click, fill, goto) are asynchronous because they communicate with the browser. `await` pauses execution until the action completes. Without it, code would move to the next line before the action finishes.

**Q3: What are Generics in TypeScript?**

> Generics allow writing type-safe, reusable code. Example: a function that works with any type but preserves type information. Used in API response typing: `Promise<ApiResponse<User>>`.

**Q4: What is optional chaining (?.) and when do you use it?**

> `?.` safely accesses nested properties without throwing if parent is null/undefined. Used when dealing with potentially missing data, e.g., `response?.data?.user?.name`. Returns undefined instead of crashing.

**Q5: Explain destructuring in TypeScript.**

> Destructuring extracts values from objects or arrays into variables. Object: `const { name, age } = user;` Array: `const [first, second] = items;`. Very useful in test fixtures and API responses.
