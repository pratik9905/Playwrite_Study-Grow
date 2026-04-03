# 📘 Topic 9: API Testing using Playwright

## Concept Explanation

**Playwright mein API testing?**
Haan! Playwright sirf browser testing nahi, API testing bhi kar sakta hai. `request` fixture use karke GET, POST, PUT, DELETE requests bhej sakte ho — bina kisi extra library ke.

**Kyu useful hai?**

1. **Test APIs directly** — Backend validation
2. **Setup test data** — API se data create karke UI test karo
3. **Verify backend** — UI action ke baad API se verify karo
4. **Faster than UI** — API tests browser nahi kholta, bahut fast hai

**Interview Answer:**

> "Playwright has a built-in request context for API testing. We use `request.get()`, `request.post()`, etc. This is powerful because: (1) no extra library needed, (2) we can mix API and UI tests, (3) API calls can set up test data before UI tests, (4) API tests run much faster than UI tests."

---

## Implementation

See: `tests/08-api-testing/api.spec.ts`

### GET Request

```typescript
test("GET users list", async ({ request }) => {
  const response = await request.get("https://reqres.in/api/users?page=1");

  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.data[0]).toHaveProperty("email");
});
```

### POST Request

```typescript
test("POST create user", async ({ request }) => {
  const response = await request.post("https://reqres.in/api/users", {
    data: {
      name: "Playwright Tester",
      job: "SDET",
    },
  });

  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.name).toBe("Playwright Tester");
  expect(body.id).toBeTruthy();
});
```

### PUT / PATCH / DELETE

```typescript
// PUT — full update
const putResp = await request.put("https://reqres.in/api/users/2", {
  data: { name: "Updated", job: "Lead SDET" },
});

// PATCH — partial update
const patchResp = await request.patch("https://reqres.in/api/users/2", {
  data: { name: "Patched" },
});

// DELETE
const deleteResp = await request.delete("https://reqres.in/api/users/2");
expect(deleteResp.status()).toBe(204);
```

### API + UI Integration

```typescript
test("Create via API, verify in UI", async ({ page, request }) => {
  // Step 1: API call to get data
  const resp = await request.get("https://reqres.in/api/users/2");
  const userData = await resp.json();

  // Step 2: Use that data in UI test
  await page.goto("/");
  await page.locator("#search").fill(userData.data.first_name);
});
```

### Headers & Authentication

```typescript
const response = await request.post("https://api.example.com/data", {
  headers: {
    Authorization: "Bearer my-token",
    "Content-Type": "application/json",
  },
  data: { key: "value" },
});
```

---

## Response Validation Checklist

```typescript
// Status code
expect(response.status()).toBe(200);

// Status OK
expect(response.ok()).toBeTruthy();

// Headers
expect(response.headers()["content-type"]).toContain("application/json");

// Body structure
const body = await response.json();
expect(body).toHaveProperty("data");
expect(body.data).toBeInstanceOf(Array);

// Specific values
expect(body.data[0].email).toMatch(/.+@.+/);

// Response time
const start = Date.now();
const resp = await request.get(url);
expect(Date.now() - start).toBeLessThan(2000);
```

---

## 🎯 Mini Practice Task

1. Open `tests/08-api-testing/api.spec.ts`
2. Add tests for:
   - GET list of users from page 2 and verify it has different data
   - POST to create a user and verify the response has `createdAt`
   - GET a non-existent user (id=9999) and verify 404
3. Run: `npx playwright test tests/08-api-testing/`

---

## ❓ Interview Questions

**Q1: How does Playwright support API testing?**

> Playwright provides a `request` fixture with methods like get(), post(), put(), delete(). It works without launching a browser, making it fast. We can validate status codes, headers, and response body.

**Q2: How would you combine API and UI testing?**

> Use API to create test data (faster than UI setup), then verify in UI. Or perform UI actions and verify backend via API. Example: Create user via POST API → Login in browser → Verify dashboard.

**Q3: How do you validate API response schema?**

> Check response body structure using `toHaveProperty()`, verify data types, check array lengths, validate with regex for patterns (emails, dates). For strict schema validation, integrate libraries like Zod or Joi.

**Q4: How do you test authentication APIs?**

> Test login endpoint with valid/invalid credentials. Verify token is returned. Use that token in subsequent requests. Test token expiry and refresh flows.

**Q5: What HTTP methods should you test?**

> GET (read), POST (create), PUT (full update), PATCH (partial update), DELETE (remove). Also test error cases: 400, 401, 403, 404, 500 for each endpoint.
