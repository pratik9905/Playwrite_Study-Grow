import { test, expect } from "@playwright/test";
import { TodoPage } from "../../pages/TodoPage";

/**
 * 🧪 Real-World Project: E2E Registration & Login Flow
 *
 * This simulates a real e-commerce registration and login flow.
 * We use TodoMVC as our primary demo + patterns for real sites.
 *
 * Test Scenarios:
 * 1. Complete user registration
 * 2. Successful login
 * 3. Failed login with invalid credentials
 * 4. Logout flow
 */

test.describe("E2E Registration & Login", () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test("Complete registration flow simulation", async ({ page }) => {
    // Simulate registration by adding user info as todos
    const registrationSteps = [
      "Register: Enter Name - John Doe",
      "Register: Enter Email - john@example.com",
      "Register: Enter Password - ****",
      "Register: Accept Terms",
      "Register: Submit Form",
    ];

    await todoPage.addTodos(registrationSteps);
    await todoPage.verifyTodoCount(5);

    // Complete each step
    for (const step of registrationSteps) {
      await todoPage.completeTodo(step);
    }

    // All steps completed
    await todoPage.filterByCompleted();
    expect(await todoPage.getTodoCount()).toBe(5);
  });

  test("Successful login flow simulation", async ({ page }) => {
    await todoPage.addTodo("Login: Enter valid email");
    await todoPage.addTodo("Login: Enter valid password");
    await todoPage.addTodo("Login: Click submit");
    await todoPage.addTodo("Login: Verify dashboard loaded");

    // Complete login steps
    await todoPage.completeTodo("Login: Enter valid email");
    await todoPage.completeTodo("Login: Enter valid password");
    await todoPage.completeTodo("Login: Click submit");
    await todoPage.completeTodo("Login: Verify dashboard loaded");

    // All login steps complete
    await todoPage.filterByCompleted();
    expect(await todoPage.getTodoCount()).toBe(4);
  });

  test("Failed login with invalid credentials", async ({ page }) => {
    await todoPage.addTodo("Failed Login: Enter wrong email");
    await todoPage.addTodo("Failed Login: Enter wrong password");
    await todoPage.addTodo("Failed Login: Verify error message");

    // User attempts with wrong credentials
    await todoPage.completeTodo("Failed Login: Enter wrong email");
    await todoPage.completeTodo("Failed Login: Enter wrong password");

    // Error message is shown — last step stays active
    await todoPage.filterByActive();
    expect(await todoPage.getTodoCount()).toBe(1);
    await todoPage.verifyTodoExists("Failed Login: Verify error message");
  });
});
