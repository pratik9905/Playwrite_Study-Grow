import { test, expect } from "@playwright/test";
import { TodoPage } from "../../pages/TodoPage";

/**
 * 📘 Topic 6: Page Object Model (POM)
 *
 * POM kya hai? — Ek design pattern jisme har page ke liye ek class hoti hai.
 * Page class mein saare locators aur actions encapsulated hote hain.
 *
 * Interview Answer:
 * "POM is a design pattern where each web page is represented by a class.
 *  All page-specific locators and methods are encapsulated in that class.
 *  Tests use page object methods instead of directly interacting with locators.
 *  This makes tests more readable, maintainable, and reusable."
 *
 * Benefits:
 * ✅ Code reusability — Same page object used in many tests
 * ✅ Maintainability — Locator change = update only in page class
 * ✅ Readability — Tests read like user stories
 * ✅ Separation of concerns — Test logic ≠ page interaction logic
 */

test.describe("POM - Todo App Tests", () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test("Add a todo using POM", async () => {
    await todoPage.addTodo("Learn POM Pattern");
    await todoPage.verifyTodoExists("Learn POM Pattern");
    await todoPage.verifyTodoCount(1);
  });

  test("Add multiple todos using POM", async () => {
    await todoPage.addTodos(["Task 1", "Task 2", "Task 3"]);

    const count = await todoPage.getTodoCount();
    expect(count).toBe(3);
    await todoPage.verifyTodoCount(3);
  });

  test("Complete and filter todos using POM", async () => {
    // Add todos
    await todoPage.addTodos(["Buy milk", "Read book", "Exercise"]);

    // Complete one
    await todoPage.completeTodo("Buy milk");

    // Filter by Active
    await todoPage.filterByActive();
    expect(await todoPage.getTodoCount()).toBe(2);

    // Filter by Completed
    await todoPage.filterByCompleted();
    expect(await todoPage.getTodoCount()).toBe(1);

    // Back to All
    await todoPage.filterByAll();
    expect(await todoPage.getTodoCount()).toBe(3);
  });

  test("Delete a todo using POM", async () => {
    await todoPage.addTodos(["Keep this", "Delete this"]);

    await todoPage.deleteTodo("Delete this");

    await todoPage.verifyTodoNotExists("Delete this");
    await todoPage.verifyTodoExists("Keep this");
    await todoPage.verifyTodoCount(1);
  });

  test("Edit a todo using POM", async () => {
    await todoPage.addTodo("Original text");

    await todoPage.editTodo("Original text", "Updated text");

    await todoPage.verifyTodoExists("Updated text");
    await todoPage.verifyTodoNotExists("Original text");
  });

  test("Clear completed todos using POM", async () => {
    await todoPage.addTodos(["Task A", "Task B", "Task C"]);

    // Complete two tasks
    await todoPage.completeTodo("Task A");
    await todoPage.completeTodo("Task C");

    // Clear completed
    await todoPage.clearCompleted();

    // Only Task B should remain
    expect(await todoPage.getTodoCount()).toBe(1);
    await todoPage.verifyTodoExists("Task B");
  });

  test("Toggle all todos complete", async () => {
    await todoPage.addTodos(["Item 1", "Item 2", "Item 3"]);

    // Toggle all
    await todoPage.toggleAll();

    // All should be completed — filter shows them
    await todoPage.filterByCompleted();
    expect(await todoPage.getTodoCount()).toBe(3);
  });

  test("Full workflow - add, complete, edit, delete", async () => {
    // Step 1: Add todos
    await todoPage.addTodos([
      "Learn Playwright",
      "Build Framework",
      "Write Tests",
    ]);
    await todoPage.verifyTodoCount(3);

    // Step 2: Complete one
    await todoPage.completeTodo("Learn Playwright");

    // Step 3: Edit one
    await todoPage.editTodo("Build Framework", "Build Awesome Framework");
    await todoPage.verifyTodoExists("Build Awesome Framework");

    // Step 4: Delete one
    await todoPage.deleteTodo("Write Tests");
    await todoPage.verifyTodoNotExists("Write Tests");

    // Step 5: Verify final state
    expect(await todoPage.getTodoCount()).toBe(2);
  });
});
