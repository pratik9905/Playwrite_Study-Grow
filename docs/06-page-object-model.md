# 📘 Topic 6: Page Object Model (POM)

## Concept Explanation

**POM kya hai?**
Page Object Model ek design pattern hai jismein har web page ke liye ek separate class hoti hai. Us class mein us page ke saare locators aur methods hote hain. Tests directly elements se interact nahi karte — POM methods call karte hain.

**Real-life analogy:**
Imagine a TV remote. Aap directly TV ke circuits se nahi khelke, remote ke "Volume Up" button se volume badhate ho. POM wahi hai — locators = circuits (hidden), methods = buttons (exposed).

**Interview Answer:**

> "Page Object Model is a design pattern where each page of the application is represented by a class. All page-specific locators and interaction methods are encapsulated in that class. Tests use these methods instead of directly interacting with elements. Benefits: code reusability, maintainability (locator change = change in one place), readability (tests read like user stories), and separation of concerns."

---

## POM Structure

```
pages/
├── BasePage.ts         ← Common methods (navigate, screenshot)
├── TodoPage.ts         ← TodoMVC page (locators + methods)
├── LoginPage.ts        ← Login page
├── HomePage.ts         ← Home page
├── ProductPage.ts      ← Product listing
└── CartPage.ts         ← Shopping cart
```

---

## Implementation

See: `pages/TodoPage.ts` and `tests/05-pom/todo-pom.spec.ts`

### Step 1: Create Page Class

```typescript
// pages/TodoPage.ts
import { Page, Locator, expect } from "@playwright/test";

export class TodoPage {
  readonly page: Page;
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByPlaceholder("What needs to be done?");
    this.todoItems = page.getByTestId("todo-item");
  }

  async goto() {
    await this.page.goto("/");
  }

  async addTodo(text: string) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press("Enter");
  }

  async verifyTodoExists(text: string) {
    await expect(this.todoItems.filter({ hasText: text })).toBeVisible();
  }
}
```

### Step 2: Use in Tests

```typescript
// tests/05-pom/todo-pom.spec.ts
import { test, expect } from "@playwright/test";
import { TodoPage } from "../../pages/TodoPage";

test("Add a todo using POM", async ({ page }) => {
  const todoPage = new TodoPage(page);
  await todoPage.goto();
  await todoPage.addTodo("Learn POM");
  await todoPage.verifyTodoExists("Learn POM");
});
```

### Step 3: BasePage for Common Methods

```typescript
// pages/BasePage.ts
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(path: string) {
    await this.page.goto(path);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}

// TodoPage extends BasePage
export class TodoPage extends BasePage {
  constructor(page: Page) {
    super(page);
    // ... locators
  }
}
```

---

## POM Best Practices

| DO ✅                                | DON'T ❌                                   |
| ------------------------------------ | ------------------------------------------ |
| One class per page                   | Put locators directly in tests             |
| Use readonly for locators            | Make locators public & modify them         |
| Return data when needed              | Use assertions in page objects (debatable) |
| Keep methods focused (single action) | Giant methods doing many things            |
| Use BasePage for shared logic        | Duplicate code in every page               |
| Use descriptive method names         | `click1()`, `button2()`                    |

---

## 🎯 Mini Practice Task

1. Create a new page object `ContactPage.ts` in `pages/` with:
   - Locators: name input, email input, submit button, success message
   - Methods: `fillName()`, `fillEmail()`, `submit()`, `verifySuccess()`
2. Create a test in `tests/05-pom/` that uses the ContactPage
3. Run: `npx playwright test tests/05-pom/ --headed`

---

## ❓ Interview Questions

**Q1: What is the Page Object Model and why do we use it?**

> POM is a design pattern where each web page has a corresponding class containing locators and methods. We use it for: maintainability (change locator in one place), reusability (same page object in many tests), readability (tests read like user stories), and separation of concerns.

**Q2: Should assertions be in Page Object or Test?**

> This is debatable. Some teams put assertions in page objects (e.g., `verifyLoginSuccess()`), and some keep them only in tests. I prefer putting common verification methods in page objects for reusability, but keeping test-specific assertions in tests.

**Q3: How do you handle common actions across multiple pages?**

> Create a `BasePage` class with common methods (navigate, getTitle, takeScreenshot). Other page classes extend BasePage. This avoids code duplication.

**Q4: How do you handle page transitions in POM?**

> When an action navigates to a new page, the method can return the new page object. Example: `async login(): Promise<DashboardPage> { ... return new DashboardPage(this.page); }`

**Q5: How would you refactor tests that have locators hardcoded?**

> 1. Create a page class for each page
> 2. Move all locators to the constructor
> 3. Create methods for each action
> 4. Replace hardcoded locators in tests with method calls
> 5. Verify tests still pass after refactoring
