# 📘 Topic 13: CI/CD Integration

## Concept Explanation

**CI/CD kya hai?**

- **CI (Continuous Integration)** — Har code push pe automatically tests run hote hain
- **CD (Continuous Deployment)** — Tests pass hone ke baad automatically deploy hota hai

**Playwright + CI = Confidence!**
Har PR pe tests run karke ensure karte hain ki new code kuch nahi toda.

**Interview Answer:**

> "For CI/CD, I integrate Playwright with GitHub Actions. Tests run automatically on every push and PR. Configuration includes installing browsers, running tests with `--shard` for speed, and uploading HTML reports as artifacts. On CI, I set retries to 2, use 1 worker, and run in headless mode."

---

## GitHub Actions Example

See: `.github/workflows/playwright.yml`

```yaml
name: Playwright Tests
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
        env:
          CI: true
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: playwright-report
          path: reports/html-report/
```

## CI Best Practices

```typescript
// playwright.config.ts — CI-specific settings
export default defineConfig({
  retries: process.env.CI ? 2 : 0, // Retry on CI
  workers: process.env.CI ? 1 : undefined, // Serial on CI
  reporter: process.env.CI
    ? [["html"], ["github"]] // GitHub annotations
    : [["list"], ["html"]],
});
```

## Sharding for Speed

```yaml
strategy:
  matrix:
    shard: [1/3, 2/3, 3/3]
steps:
  - run: npx playwright test --shard=${{ matrix.shard }}
```

---

## CI Configuration Checklist

- [ ] Install Node.js (version 18+)
- [ ] `npm ci` (deterministic install)
- [ ] `npx playwright install --with-deps` (browsers + OS deps)
- [ ] Set `CI=true` environment variable
- [ ] Upload test reports as artifacts
- [ ] Use sharding for large test suites
- [ ] Configure retries for flaky tests
- [ ] Cache node_modules for speed

---

## ❓ Interview Questions

**Q1: How do you integrate Playwright with CI/CD?**

> Use GitHub Actions (or Jenkins/GitLab CI). Install Node.js, run `npm ci`, install Playwright browsers, run tests. Upload reports as artifacts. Use sharding for speed.

**Q2: How do you handle flaky tests in CI?**

> Set `retries: 2` in config for CI. Use `trace: 'on-first-retry'` to capture debugging info. Monitor flaky tests and fix root causes. Never permanently mask flakiness.

**Q3: How do you speed up CI test runs?**

> Use sharding (`--shard=1/3`), parallel workers, cache node_modules and browser binaries, run only changed tests on PRs (using `--grep` or test tags). Block image/CSS loading in tests.
