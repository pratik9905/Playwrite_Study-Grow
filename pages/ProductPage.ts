import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * ProductPage — Page Object for Automation Exercise products page
 * URL: https://automationexercise.com/products
 */
export class ProductPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productList: Locator;
  readonly allProducts: Locator;
  readonly addToCartButtons: Locator;
  readonly viewProductLinks: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator("#search_product");
    this.searchButton = page.locator("#submit_search");
    this.productList = page.locator(".features_items");
    this.allProducts = page.locator(".productinfo");
    this.addToCartButtons = page.locator(".add-to-cart");
    this.viewProductLinks = page.locator('a[href^="/product_details/"]');
    this.continueShoppingButton = page.getByRole("button", {
      name: "Continue Shopping",
    });
    this.viewCartLink = page.locator('a[href="/view_cart"]').last();
  }

  /** Navigate to products page */
  async goto() {
    await this.page.goto("https://automationexercise.com/products");
  }

  /** Search for a product */
  async searchProduct(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  /** Add first product to cart */
  async addFirstProductToCart() {
    await this.allProducts.first().hover();
    await this.addToCartButtons.first().click();
  }

  /** Add product to cart by index (0-based) */
  async addProductToCartByIndex(index: number) {
    const product = this.allProducts.nth(index);
    await product.hover();
    await product.locator(".add-to-cart").click();
  }

  /** Click continue shopping after adding to cart */
  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  /** Click view cart */
  async goToCart() {
    await this.viewCartLink.click();
  }

  /** Verify search results contain text */
  async verifySearchResults(expectedText: string) {
    await expect(this.productList).toContainText(expectedText);
  }

  /** Get count of visible products */
  async getProductCount(): Promise<number> {
    return this.allProducts.count();
  }

  /** View product details by index */
  async viewProductDetails(index: number) {
    await this.viewProductLinks.nth(index).click();
  }
}
