import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * LoginPage — Page Object for Automation Exercise login page
 * URL: https://automationexercise.com/login
 *
 * Used in the real-world project section.
 */
export class LoginPage extends BasePage {
  // Locators
  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginButton: Locator;
  readonly signupName: Locator;
  readonly signupEmail: Locator;
  readonly signupButton: Locator;
  readonly loginErrorMessage: Locator;
  readonly signupErrorMessage: Locator;
  readonly loginHeader: Locator;
  readonly signupHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.loginEmail = page.locator('[data-qa="login-email"]');
    this.loginPassword = page.locator('[data-qa="login-password"]');
    this.loginButton = page.locator('[data-qa="login-button"]');
    this.signupName = page.locator('[data-qa="signup-name"]');
    this.signupEmail = page.locator('[data-qa="signup-email"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.loginErrorMessage = page.locator(".login-form p");
    this.signupErrorMessage = page.locator(".signup-form p");
    this.loginHeader = page.getByText("Login to your account");
    this.signupHeader = page.getByText("New User Signup!");
  }

  /** Navigate to login page */
  async goto() {
    await this.page.goto("https://automationexercise.com/login");
  }

  /** Perform login with email and password */
  async login(email: string, password: string) {
    await this.loginEmail.fill(email);
    await this.loginPassword.fill(password);
    await this.loginButton.click();
  }

  /** Fill signup form with name and email */
  async signup(name: string, email: string) {
    await this.signupName.fill(name);
    await this.signupEmail.fill(email);
    await this.signupButton.click();
  }

  /** Verify login page is visible */
  async verifyLoginPageVisible() {
    await expect(this.loginHeader).toBeVisible();
    await expect(this.signupHeader).toBeVisible();
  }

  /** Verify login error message */
  async verifyLoginError(expectedMessage: string) {
    await expect(this.loginErrorMessage).toContainText(expectedMessage);
  }

  /** Verify signup error message */
  async verifySignupError(expectedMessage: string) {
    await expect(this.signupErrorMessage).toContainText(expectedMessage);
  }
}
