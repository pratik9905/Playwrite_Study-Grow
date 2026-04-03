import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * CartPage — Page Object for Automation Exercise cart page
 * URL: https://automationexercise.com/view_cart
 */
export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly emptyCartMessage: Locator;
  readonly quantityInputs: Locator;
  readonly deleteButtons: Locator;
  readonly cartPrices: Locator;
  readonly cartTotal: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator("#cart_info_table tbody tr");
    this.proceedToCheckoutButton = page.locator(".check_out");
    this.emptyCartMessage = page.locator("#empty_cart");
    this.quantityInputs = page.locator(".cart_quantity");
    this.deleteButtons = page.locator(".cart_quantity_delete");
    this.cartPrices = page.locator(".cart_price");
    this.cartTotal = page.locator(".cart_total_price");
  }

  /** Navigate to cart page */
  async goto() {
    await this.page.goto("https://automationexercise.com/view_cart");
  }

  /** Get number of items in cart */
  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /** Proceed to checkout */
  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }

  /** Remove item from cart by index */
  async removeItem(index: number) {
    await this.deleteButtons.nth(index).click();
  }

  /** Verify cart is empty */
  async verifyCartEmpty() {
    await expect(this.emptyCartMessage).toBeVisible();
  }

  /** Verify cart has expected number of items */
  async verifyCartItemCount(expectedCount: number) {
    await expect(this.cartItems).toHaveCount(expectedCount);
  }

  /** Verify product is in cart by name */
  async verifyProductInCart(productName: string) {
    await expect(this.page.locator(`#cart_info_table`)).toContainText(
      productName,
    );
  }
}
