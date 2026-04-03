# 📘 Topic 8: Test Data Management

## Concept Explanation

**Test data kaise manage karte hain?**
Test mein data hard-code karna galat practice hai! Data ko alag rakhna chahiye taaki:

1. Same test different data ke saath run ho sake
2. Data change karne ke liye test code change na karna pade
3. Sensitive data (passwords) code mein na ho

**3 Approaches:**

1. **JSON files** — Static test data (user info, product data)
2. **Environment variables** — Sensitive/config data (.env file)
3. **Inline data** — Small, quick datasets directly in test

**Interview Answer:**

> "For test data management, I follow data-driven testing approach. Test data is separated from test logic using JSON/CSV files, environment variables for sensitive data, and parameterized tests for running same logic with different inputs. This makes tests maintainable, reusable, and secure."

---

## Implementation

See: `tests/07-data-driven/data-driven.spec.ts`

### 1. JSON Files

```json
// test-data/users.json
{
  "validUser": {
    "email": "test@example.com",
    "password": "Test@12345"
  },
  "loginTestData": [
    {
      "scenario": "valid",
      "email": "test@ex.com",
      "expectedResult": "success"
    },
    {
      "scenario": "invalid",
      "email": "wrong@ex.com",
      "expectedResult": "error"
    }
  ]
}
```

```typescript
// Load in test
import * as fs from "fs";
const testData = JSON.parse(fs.readFileSync("test-data/users.json", "utf-8"));

test("login test", async ({ page }) => {
  await loginPage.login(testData.validUser.email, testData.validUser.password);
});
```

### 2. Environment Variables

```bash
# .env file (never commit this!)
BASE_URL=https://staging.example.com
TEST_USERNAME=admin
TEST_PASSWORD=secret123
```

```typescript
// playwright.config.ts loads .env via dotenv
const baseUrl = process.env.BASE_URL || "https://default.com";
const username = process.env.TEST_USERNAME || "defaultuser";
```

### 3. Parameterized Tests (Data-Driven)

```typescript
const loginCases = [
  { email: "valid@test.com", pass: "correct", expected: "success" },
  { email: "wrong@test.com", pass: "wrong", expected: "error" },
  { email: "", pass: "", expected: "error" },
];

for (const tc of loginCases) {
  test(`Login: ${tc.email || "empty"} → ${tc.expected}`, async ({ page }) => {
    // Same test logic, different data!
    await loginPage.login(tc.email, tc.pass);
  });
}
```

---

## Best Practices

| DO ✅                        | DON'T ❌                  |
| ---------------------------- | ------------------------- |
| Store data in JSON/CSV files | Hardcode data in tests    |
| Use .env for sensitive data  | Commit passwords to git   |
| Add .env to .gitignore       | Share real credentials    |
| Provide .env.example         | Depend on production data |
| Use meaningful test data     | Use random gibberish      |

---

## 🎯 Mini Practice Task

1. Create a new JSON file `test-data/checkout-data.json` with 3 shipping addresses
2. Write a parameterized test that fills checkout form with each address
3. Run: `npx playwright test tests/07-data-driven/ --headed`

---

## ❓ Interview Questions

**Q1: What is data-driven testing?**

> Data-driven testing separates test data from test logic. Same test runs with multiple input combinations. Data comes from external sources (JSON, CSV, database). Benefits: better coverage, less code duplication, easy to add new test cases.

**Q2: How do you handle sensitive test data?**

> Use environment variables via .env file (loaded by dotenv). Never commit .env — add it to .gitignore. In CI/CD, use GitHub Secrets or vault services. Always provide .env.example as a template.

**Q3: How do you implement parameterized tests in Playwright?**

> Use a for loop over an array of test data objects, calling `test()` inside the loop. Each iteration creates a separate test with different data. The test name should describe the data scenario.

**Q4: JSON vs CSV for test data — when to use which?**

> JSON for structured/nested data (API payloads, user profiles). CSV for flat tabular data (login combos). JSON is more common in modern frameworks because it maps directly to TypeScript objects.
