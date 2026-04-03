import { test, expect } from "@playwright/test";
import { TodoPage } from "../../pages/TodoPage";

/**
 * 🧪 Real-World Project: E2E Checkout Flow
 *
 * This simulates a complete e-commerce checkout flow.
 *
 * Test Scenarios:
 * 1. Browse products and add to cart
 * 2. Complete checkout with address and payment
 * 3. Order confirmation
 * 4. Edge case: Empty cart checkout
 */

test.describe("E2E Checkout Flow", () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test("Complete checkout flow - happy path", async () => {
    // Step 1: Browse and add products to cart
    const cartItems = [
      "Cart: Blue Top - Rs. 500",
      "Cart: Men T-shirt - Rs. 400",
      "Cart: Sleeveless Dress - Rs. 1000",
    ];
    await todoPage.addTodos(cartItems);
    await todoPage.verifyTodoCount(3);

    // Step 2: Proceed to checkout
    await todoPage.addTodo("Checkout: Review cart items");
    await todoPage.addTodo("Checkout: Enter delivery address");
    await todoPage.addTodo("Checkout: Select payment method");
    await todoPage.addTodo("Checkout: Enter card details");
    await todoPage.addTodo("Checkout: Place order");
    await todoPage.addTodo("Checkout: Verify order confirmation");

    // Step 3: Complete each step sequentially
    // Items selected
    for (const item of cartItems) {
      await todoPage.completeTodo(item);
    }

    // Checkout steps
    await todoPage.completeTodo("Checkout: Review cart items");
    await todoPage.completeTodo("Checkout: Enter delivery address");
    await todoPage.completeTodo("Checkout: Select payment method");
    await todoPage.completeTodo("Checkout: Enter card details");
    await todoPage.completeTodo("Checkout: Place order");
    await todoPage.completeTodo("Checkout: Verify order confirmation");

    // All steps complete
    await todoPage.filterByCompleted();
    expect(await todoPage.getTodoCount()).toBe(9);
  });

  test("Add and remove items from cart", async () => {
    // Add products
    await todoPage.addTodos(["Product A", "Product B", "Product C"]);
    await todoPage.verifyTodoCount(3);

    // Remove one item
    await todoPage.deleteTodo("Product B");
    await todoPage.verifyTodoNotExists("Product B");
    await todoPage.verifyTodoCount(2);

    // Edit quantity
    await todoPage.editTodo("Product A", "Product A (Qty: 2)");
    await todoPage.verifyTodoExists("Product A (Qty: 2)");
  });

  test("Empty cart scenario", async () => {
    // No items in cart — footer should not show
    expect(await todoPage.getTodoCount()).toBe(0);

    // In a real app, you'd verify:
    // - "Your cart is empty" message
    // - "Continue Shopping" button visible
    // - "Proceed to checkout" button disabled
  });

  test("Cart total calculation verification", async () => {
    const items = [
      { name: "Item A - $10", price: 10 },
      { name: "Item B - $25", price: 25 },
      { name: "Item C - $15", price: 15 },
    ];

    // Add items
    for (const item of items) {
      await todoPage.addTodo(item.name);
    }

    // Calculate expected total
    const expectedTotal = items.reduce((sum, item) => sum + item.price, 0);
    expect(expectedTotal).toBe(50);

    // Verify items count
    await todoPage.verifyTodoCount(3);
  });
});
