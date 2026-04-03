# 📘 Topic 11: Parallel Execution

## Concept Explanation

**Parallel execution kya hai?**
Multiple tests ko ek saath run karna — time bachta hai! Agar 100 tests hain aur har test 10 seconds leta hai, sequential mein 1000 seconds lagenge. 4 parallel workers se ~250 seconds lagenge.

**Playwright parallel by default hai!**
`fullyParallel: true` set karo config mein, Playwright automatically tests ko multiple workers mein distribute karta hai.

**Interview Answer:**

> "Playwright supports parallel execution via workers. In config, set `fullyParallel: true` and `workers: 4` (or percentage like '50%'). Each worker gets its own browser instance, ensuring test isolation. We can also shard across CI machines for even faster execution."

---

## Configuration

```typescript
// playwright.config.ts
export default defineConfig({
  fullyParallel: true, // Run tests in files in parallel
  workers: process.env.CI ? 1 : undefined, // Auto-detect locally, 1 on CI
});
```

## Commands

```bash
# Run with default workers (auto-detect)
npx playwright test

# Run with specific number of workers
npx playwright test --workers=4

# Run serially (1 worker)
npx playwright test --workers=1

# Shard across CI machines
npx playwright test --shard=1/3  # Machine 1
npx playwright test --shard=2/3  # Machine 2
npx playwright test --shard=3/3  # Machine 3
```

## Control Parallelism

```typescript
// Run tests in this file serially
test.describe.configure({ mode: "serial" });

// Run tests in this file in parallel (default)
test.describe.configure({ mode: "parallel" });
```

---

## Best Practices

| DO ✅                    | DON'T ❌                          |
| ------------------------ | --------------------------------- |
| Make tests independent   | Share state between tests         |
| Use fresh data per test  | Rely on test execution order      |
| Use beforeEach for setup | Use global variables across tests |
| Use sharding in CI       | Run 100 workers (resource limits) |

---

## ❓ Interview Questions

**Q1: How does parallel execution work in Playwright?**

> Playwright uses workers — separate processes running tests concurrently. Each worker has its own browser instance. Tests are distributed across workers. `fullyParallel: true` runs all tests in parallel.

**Q2: How do you handle tests that must run in order?**

> Use `test.describe.configure({ mode: 'serial' })` for ordered tests. But avoid this pattern — make tests independent when possible.

**Q3: What is sharding and when do you use it?**

> Sharding splits tests across multiple CI machines. Each machine runs a portion: `--shard=1/3`, `--shard=2/3`, `--shard=3/3`. Use when test suite is very large and you need faster CI runs.
