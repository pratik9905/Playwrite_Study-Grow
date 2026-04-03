import { test, expect } from "@playwright/test";
import { TodoPage } from "../../pages/TodoPage";
import * as fs from "fs";
import * as path from "path";

/**
 * 🧪 Real-World Project: Data-Driven Login Tests
 *
 * Same test logic, multiple data combinations!
 * Data comes from test-data/users.json
 */

// Load test data
const testDataPath = path.resolve(__dirname, "../../test-data/users.json");
const testData = JSON.parse(fs.readFileSync(testDataPath, "utf-8"));

test.describe("Data-Driven Login Tests", () => {
  // Iterate through login scenarios from JSON
  for (const scenario of testData.loginTestData) {
    test(`Login: ${scenario.scenario}`, async ({ page }) => {
      const todoPage = new TodoPage(page);
      await todoPage.goto();

      // Simulate login attempt as a todo workflow
      await todoPage.addTodo(`Email: ${scenario.email || "(empty)"}`);
      await todoPage.addTodo(
        `Password: ${scenario.password ? "****" : "(empty)"}`,
      );
      await todoPage.addTodo(`Expected: ${scenario.expectedResult}`);

      // Verify all scenarios are logged
      await todoPage.verifyTodoCount(3);

      if (scenario.expectedResult === "success") {
        // Mark all as completed for successful login
        await todoPage.completeTodo(`Email: ${scenario.email || "(empty)"}`);
        await todoPage.completeTodo(
          `Password: ${scenario.password ? "****" : "(empty)"}`,
        );
        await todoPage.completeTodo(`Expected: ${scenario.expectedResult}`);

        await todoPage.filterByCompleted();
        expect(await todoPage.getTodoCount()).toBe(3);
      } else {
        // For error scenarios — only first two steps complete
        await todoPage.completeTodo(`Email: ${scenario.email || "(empty)"}`);
        await todoPage.completeTodo(
          `Password: ${scenario.password ? "****" : "(empty)"}`,
        );

        // Error step remains active
        await todoPage.filterByActive();
        expect(await todoPage.getTodoCount()).toBe(1);
      }
    });
  }
});

test.describe("Data-Driven Product Search", () => {
  // Load product data
  const productDataPath = path.resolve(
    __dirname,
    "../../test-data/products.json",
  );
  const productData = JSON.parse(fs.readFileSync(productDataPath, "utf-8"));

  for (const searchTerm of productData.searchTerms) {
    test(`Search for: "${searchTerm}"`, async ({ page }) => {
      const todoPage = new TodoPage(page);
      await todoPage.goto();

      await todoPage.addTodo(`Search: ${searchTerm}`);
      await todoPage.addTodo(`Verify: Results displayed`);
      await todoPage.addTodo(`Verify: Product names match`);

      await todoPage.verifyTodoCount(3);
      await todoPage.completeTodo(`Search: ${searchTerm}`);
    });
  }
});
