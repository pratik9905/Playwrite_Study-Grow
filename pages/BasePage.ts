import { Page, Locator } from "@playwright/test";

/**
 * BasePage — Parent class for all Page Objects
 * Contains common methods shared across all pages
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Navigate to a URL path (appended to baseURL) */
  async navigate(path: string = "/") {
    await this.page.goto(path);
  }

  /** Get the page title */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Get the current URL */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /** Wait for page to reach a specific load state */
  async waitForPageLoad(
    state: "load" | "domcontentloaded" | "networkidle" = "load",
  ) {
    await this.page.waitForLoadState(state);
  }

  /** Take a screenshot */
  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `reports/screenshots/${name}.png` });
  }

  /** Check if an element is visible */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  /** Scroll to bottom of the page */
  async scrollToBottom() {
    await this.page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight),
    );
  }

  /** Accept or dismiss a dialog (alert, confirm, prompt) */
  async handleDialog(accept: boolean = true) {
    this.page.on("dialog", async (dialog) => {
      if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
  }
}
