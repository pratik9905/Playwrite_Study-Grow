# 💻 Coding Challenges for SDET (JavaScript / TypeScript)

## Difficulty: Easy → Medium → Hard

---

## 🟢 EASY (Warm-up)

### E1: Reverse a String

**Problem:** Write a function that reverses a string without using `.reverse()`.

```typescript
function reverseString(str: string): string {
  // Your solution here
}

// Test cases:
// reverseString('hello')     → 'olleh'
// reverseString('Playwright') → 'thgirwyalP'
// reverseString('')           → ''
// reverseString('a')          → 'a'
```

<details>
<summary>💡 Solution</summary>

```typescript
function reverseString(str: string): string {
  let reversed = "";
  for (let i = str.length - 1; i >= 0; i--) {
    reversed += str[i];
  }
  return reversed;
}

// Alternative: Using split + reverse + join
function reverseString2(str: string): string {
  return str.split("").reverse().join("");
}
```

**Explanation:** Loop from end to start, building a new string. Time: O(n), Space: O(n).

</details>

---

### E2: Find Duplicates in Array

**Problem:** Given an array, return an array of duplicate values.

```typescript
function findDuplicates(arr: number[]): number[] {
  // Your solution here
}

// Test cases:
// findDuplicates([1, 2, 3, 2, 4, 3])  → [2, 3]
// findDuplicates([1, 2, 3])            → []
// findDuplicates([1, 1, 1, 1])         → [1]
```

<details>
<summary>💡 Solution</summary>

```typescript
function findDuplicates(arr: number[]): number[] {
  const seen = new Set<number>();
  const duplicates = new Set<number>();

  for (const num of arr) {
    if (seen.has(num)) {
      duplicates.add(num);
    }
    seen.add(num);
  }

  return Array.from(duplicates);
}
```

**Explanation:** Use two Sets — one for seen values, one for duplicates. Time: O(n), Space: O(n).

</details>

---

### E3: FizzBuzz

**Problem:** Write a function that returns an array of strings from 1 to n. For multiples of 3: "Fizz", 5: "Buzz", both: "FizzBuzz", otherwise the number.

```typescript
function fizzBuzz(n: number): string[] {
  // Your solution here
}

// fizzBuzz(15) → ['1','2','Fizz','4','Buzz','Fizz','7','8','Fizz','Buzz','11','Fizz','13','14','FizzBuzz']
```

<details>
<summary>💡 Solution</summary>

```typescript
function fizzBuzz(n: number): string[] {
  const result: string[] = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result.push("FizzBuzz");
    else if (i % 3 === 0) result.push("Fizz");
    else if (i % 5 === 0) result.push("Buzz");
    else result.push(String(i));
  }
  return result;
}
```

**Explanation:** Check divisibility in correct order (15 first, then 3, then 5). Classic interview warm-up.

</details>

---

### E4: Flatten Nested Array

**Problem:** Flatten a nested array to a single-level array.

```typescript
function flatten(arr: any[]): any[] {
  // Your solution here
}

// flatten([1, [2, [3, [4]]], 5]) → [1, 2, 3, 4, 5]
// flatten([[1, 2], [3, 4]])      → [1, 2, 3, 4]
```

<details>
<summary>💡 Solution</summary>

```typescript
function flatten(arr: any[]): any[] {
  const result: any[] = [];
  for (const item of arr) {
    if (Array.isArray(item)) {
      result.push(...flatten(item));
    } else {
      result.push(item);
    }
  }
  return result;
}

// One-liner: arr.flat(Infinity)
```

**Explanation:** Recursion — if item is array, flatten it. Otherwise add to result. Time: O(n) where n is total elements.

</details>

---

### E5: Count Character Occurrences

**Problem:** Count occurrences of each character in a string.

```typescript
function charCount(str: string): Record<string, number> {
  // Your solution here
}

// charCount('hello') → { h: 1, e: 1, l: 2, o: 1 }
```

<details>
<summary>💡 Solution</summary>

```typescript
function charCount(str: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const char of str) {
    counts[char] = (counts[char] || 0) + 1;
  }
  return counts;
}
```

**Explanation:** Use object as frequency map. (counts[char] || 0) handles first occurrence.

</details>

---

## 🟡 MEDIUM

### M1: Debounce Function

**Problem:** Implement a debounce function (common in frontend testing).

```typescript
function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T {
  // Your solution here
}

// Usage: const debouncedSearch = debounce(search, 300);
```

<details>
<summary>💡 Solution</summary>

```typescript
function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T {
  let timeoutId: ReturnType<typeof setTimeout>;

  return ((...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  }) as T;
}
```

**Explanation:** Each call clears the previous timeout and sets a new one. The function only executes after `delay` ms of inactivity. Used in search-as-you-type features.

</details>

---

### M2: Retry Function

**Problem:** Implement a retry function that retries a failing async function n times.

```typescript
async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number,
  delayMs: number = 1000,
): Promise<T> {
  // Your solution here
}

// Usage:
// const result = await retry(() => fetchData(), 3, 2000);
```

<details>
<summary>💡 Solution</summary>

```typescript
async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number,
  delayMs: number = 1000,
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxRetries) {
        console.log(
          `Attempt ${attempt + 1} failed, retrying in ${delayMs}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}
```

**Explanation:** Loop through attempts, catch errors, wait between retries. VERY relevant for SDET — handling flaky operations.

</details>

---

### M3: Deep Clone Object

**Problem:** Implement deep clone without using `JSON.parse(JSON.stringify())`.

```typescript
function deepClone<T>(obj: T): T {
  // Your solution here
}

// const clone = deepClone({ a: 1, b: { c: 2, d: [3, 4] } });
```

<details>
<summary>💡 Solution</summary>

```typescript
function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as T;
  }

  const cloned = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
}
```

**Explanation:** Recursion — handle primitives, arrays, and objects separately. Important for test data where you need independent copies.

</details>

---

### M4: Parse URL Parameters

**Problem:** Parse URL query parameters into an object.

```typescript
function parseUrlParams(url: string): Record<string, string> {
  // Your solution here
}

// parseUrlParams('https://example.com?page=1&sort=name&order=asc')
// → { page: '1', sort: 'name', order: 'asc' }
```

<details>
<summary>💡 Solution</summary>

```typescript
function parseUrlParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const queryString = url.split("?")[1];

  if (!queryString) return params;

  for (const pair of queryString.split("&")) {
    const [key, value] = pair.split("=");
    if (key) {
      params[decodeURIComponent(key)] = decodeURIComponent(value || "");
    }
  }

  return params;
}

// Modern alternative: new URLSearchParams(url.split('?')[1])
```

**Explanation:** Split URL at '?', then split each pair at '='. Decode URI components for special characters.

</details>

---

### M5: Group Array by Property

**Problem:** Group an array of objects by a given property.

```typescript
function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  // Your solution here
}

// groupBy([{ role: 'admin', name: 'A' }, { role: 'user', name: 'B' }, { role: 'admin', name: 'C' }], 'role')
// → { admin: [{ role: 'admin', name: 'A' }, { role: 'admin', name: 'C' }], user: [...] }
```

<details>
<summary>💡 Solution</summary>

```typescript
function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (groups, item) => {
      const groupKey = String(item[key]);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
      return groups;
    },
    {} as Record<string, T[]>,
  );
}
```

**Explanation:** Use reduce to build groups object. Very useful for organizing test results by status or category.

</details>

---

## 🔴 HARD

### H1: Rate Limiter

**Problem:** Implement a rate limiter that allows max N calls in a time window.

```typescript
class RateLimiter {
  constructor(maxRequests: number, windowMs: number) {
    // Your solution here
  }

  async acquire(): Promise<boolean> {
    // Returns true if allowed, false if rate limited
  }
}

// Usage:
// const limiter = new RateLimiter(5, 1000); // 5 requests per second
// await limiter.acquire(); // true
```

<details>
<summary>💡 Solution</summary>

```typescript
class RateLimiter {
  private timestamps: number[] = [];
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async acquire(): Promise<boolean> {
    const now = Date.now();
    // Remove timestamps outside the current window
    this.timestamps = this.timestamps.filter((t) => now - t < this.windowMs);

    if (this.timestamps.length < this.maxRequests) {
      this.timestamps.push(now);
      return true;
    }
    return false;
  }
}
```

**Explanation:** Sliding window approach — store timestamps, filter out old ones, check if under limit. Real-world use: API rate limiting in test frameworks.

</details>

---

### H2: Event Emitter

**Problem:** Implement a simple event emitter (pub-sub pattern).

```typescript
class EventEmitter {
  on(event: string, listener: Function): void {}
  off(event: string, listener: Function): void {}
  emit(event: string, ...args: any[]): void {}
  once(event: string, listener: Function): void {}
}
```

<details>
<summary>💡 Solution</summary>

```typescript
class EventEmitter {
  private listeners: Map<string, Set<Function>> = new Map();

  on(event: string, listener: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
  }

  off(event: string, listener: Function): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit(event: string, ...args: any[]): void {
    this.listeners.get(event)?.forEach((listener) => listener(...args));
  }

  once(event: string, listener: Function): void {
    const wrapper = (...args: any[]) => {
      listener(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}
```

**Explanation:** Map of event name → Set of listeners. `once` wraps listener to auto-remove after first call. Foundational pattern for Playwright's event system.

</details>

---

### H3: API Polling with Timeout

**Problem:** Poll an API endpoint until a condition is met or timeout occurs.

```typescript
async function pollUntil<T>(
  fn: () => Promise<T>,
  condition: (result: T) => boolean,
  timeoutMs: number,
  intervalMs: number,
): Promise<T> {
  // Your solution here
}

// Usage:
// const result = await pollUntil(
//   () => fetchOrderStatus(orderId),
//   (status) => status === 'completed',
//   30000, 2000
// );
```

<details>
<summary>💡 Solution</summary>

```typescript
async function pollUntil<T>(
  fn: () => Promise<T>,
  condition: (result: T) => boolean,
  timeoutMs: number,
  intervalMs: number = 1000,
): Promise<T> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    const result = await fn();
    if (condition(result)) {
      return result;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error(`Polling timed out after ${timeoutMs}ms`);
}
```

**Explanation:** Loop with delay, check condition each time, respect timeout. Very useful for waiting on async operations in E2E tests (order processing, email delivery, etc.).

</details>

---

### H4: Test Data Generator

**Problem:** Create a flexible test data builder for user objects.

```typescript
class UserBuilder {
  // Implement builder pattern
  withName(name: string): UserBuilder {
    return this;
  }
  withEmail(email: string): UserBuilder {
    return this;
  }
  withRole(role: string): UserBuilder {
    return this;
  }
  build(): User {
    /* return user */
  }
}

// Usage:
// const user = new UserBuilder().withName('John').withEmail('john@test.com').build();
// const admin = new UserBuilder().withRole('admin').build(); // other fields have defaults
```

<details>
<summary>💡 Solution</summary>

```typescript
interface User {
  name: string;
  email: string;
  role: string;
  age: number;
  active: boolean;
}

class UserBuilder {
  private user: User = {
    name: `User_${Math.random().toString(36).substring(7)}`,
    email: `test_${Date.now()}@example.com`,
    role: "user",
    age: 25,
    active: true,
  };

  withName(name: string): UserBuilder {
    this.user.name = name;
    return this;
  }

  withEmail(email: string): UserBuilder {
    this.user.email = email;
    return this;
  }

  withRole(role: string): UserBuilder {
    this.user.role = role;
    return this;
  }

  withAge(age: number): UserBuilder {
    this.user.age = age;
    return this;
  }

  inactive(): UserBuilder {
    this.user.active = false;
    return this;
  }

  build(): User {
    return { ...this.user };
  }
}
```

**Explanation:** Builder pattern with method chaining. Default values for all fields — override only what you need. Returns a copy (spread) to prevent mutation.

</details>

---

### H5: Custom Playwright Matcher

**Problem:** Create a custom expect matcher for Playwright.

```typescript
// Goal: expect(page).toHaveMinimumItems('.item', 3)
// Checks that at least N elements matching a selector exist
```

<details>
<summary>💡 Solution</summary>

```typescript
import { expect as baseExpect } from "@playwright/test";

export const expect = baseExpect.extend({
  async toHaveMinimumItems(page: any, selector: string, minCount: number) {
    const assertionName = "toHaveMinimumItems";
    let pass: boolean;
    let count: number;

    try {
      count = await page.locator(selector).count();
      pass = count >= minCount;
    } catch (e) {
      pass = false;
      count = 0;
    }

    const message = pass
      ? () =>
          `Expected ${selector} NOT to have at least ${minCount} items, but found ${count}`
      : () =>
          `Expected ${selector} to have at least ${minCount} items, but found ${count}`;

    return {
      message,
      pass,
      name: assertionName,
      expected: minCount,
      actual: count,
    };
  },
});

// Usage:
// await expect(page).toHaveMinimumItems('.todo-item', 3);
```

**Explanation:** Extends Playwright's expect with custom logic. Returns pass/fail with descriptive messages. Very powerful for domain-specific assertions.

</details>
