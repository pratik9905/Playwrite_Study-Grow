import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * HomePage — Page Object for Automation Exercise home page
 * URL: https://automationexercise.com
 *
 * Used in the real-world project section.
 */
export class HomePage extends BasePage {
  // Navigation
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly loginLink: Locator;
  readonly logoutLink: Locator;
  readonly contactUsLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInUser: Locator;

  // Page content
  readonly sliderCarousel: Locator;
  readonly featuredItems: Locator;
  readonly categorySection: Locator;

  constructor(page: Page) {
    super(page);
    // Navigation links
    this.homeLink = page.locator('a[href="/"]').first();
    this.productsLink = page.locator('a[href="/products"]');
    this.cartLink = page.locator('a[href="/view_cart"]');
    this.loginLink = page.locator('a[href="/login"]');
    this.logoutLink = page.locator('a[href="/logout"]');
    this.contactUsLink = page.locator('a[href="/contact_us"]');
    this.deleteAccountLink = page.locator('a[href="/delete_account"]');
    this.loggedInUser = page.locator('a:has-text("Logged in as")');

    // Content
    this.sliderCarousel = page.locator("#slider-carousel");
    this.featuredItems = page.locator(".features_items");
    this.categorySection = page.locator(".left-sidebar");
  }

  /** Navigate to home page */
  async goto() {
    await this.page.goto("https://automationexercise.com");
  }

  /** Navigate to login/signup page */
  async goToLogin() {
    await this.loginLink.click();
  }

  /** Navigate to products page */
  async goToProducts() {
    await this.productsLink.click();
  }

  /** Navigate to cart */
  async goToCart() {
    await this.cartLink.click();
  }

  /** Navigate to contact us */
  async goToContactUs() {
    await this.contactUsLink.click();
  }

  /** Logout */
  async logout() {
    await this.logoutLink.click();
  }

  /** Verify user is logged in */
  async verifyLoggedIn(username: string) {
    await expect(this.loggedInUser).toContainText(username);
  }

  /** Verify home page is loaded */
  async verifyHomePageVisible() {
    await expect(this.sliderCarousel).toBeVisible();
    await expect(this.featuredItems).toBeVisible();
  }

  /** Delete account */
  async deleteAccount() {
    await this.deleteAccountLink.click();
  }
}
