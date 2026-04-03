import { test, expect } from "@playwright/test";
import * as path from "path";
import * as fs from "fs";

/**
 * 📘 Topic 14D: File Upload & Download
 *
 * File upload — input[type="file"] element pe file set karna.
 * File download — download event listen karna aur file verify karna.
 *
 * Playwright makes both very simple!
 */

test.describe("File Upload", () => {
  test("Upload a file using setInputFiles", async ({ page }) => {
    // Create a temporary test file
    const testFilePath = path.resolve(
      __dirname,
      "../../test-data/test-upload.txt",
    );
    fs.writeFileSync(testFilePath, "This is a test file for upload");

    await page.goto("https://demo.playwright.dev/todomvc");

    // Note: TodoMVC doesn't have file upload — this shows the PATTERN
    // In a real app:
    // await page.locator('input[type="file"]').setInputFiles(testFilePath);

    // You can also upload multiple files:
    // await page.locator('input[type="file"]').setInputFiles([file1, file2]);

    // Clear file input:
    // await page.locator('input[type="file"]').setInputFiles([]);

    // Verify the file was created for the test
    expect(fs.existsSync(testFilePath)).toBeTruthy();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test("Upload via file chooser dialog", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern for handling file chooser dialog:
    // const fileChooserPromise = page.waitForEvent('filechooser');
    // await page.locator('#upload-button').click(); // triggers file dialog
    // const fileChooser = await fileChooserPromise;
    // await fileChooser.setFiles('path/to/file.txt');

    await expect(page.locator("h1")).toHaveText("todos");
  });
});

test.describe("File Download", () => {
  test("Handle file download", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Pattern for handling downloads:
    // const downloadPromise = page.waitForEvent('download');
    // await page.getByRole('link', { name: 'Download' }).click();
    // const download = await downloadPromise;

    // Get the suggested filename
    // const fileName = download.suggestedFilename();

    // Save to specific location
    // await download.saveAs(`reports/downloads/${fileName}`);

    // Get the download path
    // const downloadPath = await download.path();

    // Verify file exists
    // expect(fs.existsSync(downloadPath)).toBeTruthy();

    await expect(page.locator("h1")).toHaveText("todos");
  });
});
