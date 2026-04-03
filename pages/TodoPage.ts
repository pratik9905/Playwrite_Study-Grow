import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * TodoPage — Page Object for the TodoMVC application
 * URL: https://demo.playwright.dev/todomvc
 *
 * This is used for learning examples throughout the framework.
 */
export class TodoPage extends BasePage {
  // Locators
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;
  readonly todoCount: Locator;
  readonly clearCompletedButton: Locator;
  readonly toggleAllCheckbox: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;

  constructor(page: Page) {
    super(page);
    this.newTodoInput = page.getByPlaceholder("What needs to be done?");
    this.todoItems = page.getByTestId("todo-item");
    this.todoCount = page.getByTestId("todo-count");
    this.clearCompletedButton = page.getByRole("button", {
      name: "Clear completed",
    });
    this.toggleAllCheckbox = page.getByLabel("Toggle All Input");
    this.filterAll = page.getByRole("link", { name: "All" });
    this.filterActive = page.getByRole("link", { name: "Active" });
    this.filterCompleted = page.getByRole("link", { name: "Completed" });
  }

  /** Navigate to the TodoMVC app */
  async goto() {
    await this.navigate("/");
  }

  /** Add a new todo item */
  async addTodo(text: string) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press("Enter");
  }

  /** Add multiple todo items */
  async addTodos(items: string[]) {
    for (const item of items) {
      await this.addTodo(item);
    }
  }

  /** Get the count of todo items displayed */
  async getTodoCount(): Promise<number> {
    return this.todoItems.count();
  }

  /** Get text of the todo count label (e.g., "3 items left") */
  async getTodoCountText(): Promise<string> {
    return (await this.todoCount.textContent()) || "";
  }

  /** Mark a todo item as completed by its text */
  async completeTodo(text: string) {
    const todoItem = this.todoItems.filter({ hasText: text });
    await todoItem.getByRole("checkbox").check();
  }

  /** Unmark a completed todo item */
  async uncompleteTodo(text: string) {
    const todoItem = this.todoItems.filter({ hasText: text });
    await todoItem.getByRole("checkbox").uncheck();
  }

  /** Delete a todo item by its text (hover to reveal delete button) */
  async deleteTodo(text: string) {
    const todoItem = this.todoItems.filter({ hasText: text });
    await todoItem.hover();
    await todoItem.getByRole("button", { name: "Delete" }).click();
  }

  /** Edit a todo item by double-clicking */
  async editTodo(oldText: string, newText: string) {
    const todoItem = this.todoItems.filter({ hasText: oldText });
    await todoItem.dblclick();
    const editInput = todoItem.getByRole("textbox");
    await editInput.fill(newText);
    await editInput.press("Enter");
  }

  /** Filter todos by clicking filter links */
  async filterByAll() {
    await this.filterAll.click();
  }

  async filterByActive() {
    await this.filterActive.click();
  }

  async filterByCompleted() {
    await this.filterCompleted.click();
  }

  /** Clear all completed todos */
  async clearCompleted() {
    await this.clearCompletedButton.click();
  }

  /** Toggle all todos complete/incomplete */
  async toggleAll() {
    await this.toggleAllCheckbox.check();
  }

  /** Verify the todo count text */
  async verifyTodoCount(expectedCount: number) {
    const expectedText =
      expectedCount === 1 ? "1 item left" : `${expectedCount} items left`;
    await expect(this.todoCount).toContainText(expectedText);
  }

  /** Verify a todo item exists */
  async verifyTodoExists(text: string) {
    await expect(this.todoItems.filter({ hasText: text })).toBeVisible();
  }

  /** Verify a todo item does NOT exist */
  async verifyTodoNotExists(text: string) {
    await expect(this.todoItems.filter({ hasText: text })).toHaveCount(0);
  }
}
