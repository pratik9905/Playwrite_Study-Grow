import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14G: Dialog Handling — Alerts, Confirms, Prompts
 *
 * Browser dialogs — JavaScript ke alert(), confirm(), prompt() handle karna.
 * Playwright mein dialogs automatically dismiss hoti hain unless you listen for them.
 *
 * Key Concepts:
 * - page.on('dialog') — dialog event listener lagao
 * - dialog.accept() — OK click karo (optional text for prompt)
 * - dialog.dismiss() — Cancel click karo
 * - dialog.message() — dialog ka text padho
 * - dialog.type() — 'alert', 'confirm', 'prompt', 'beforeunload'
 *
 * IMPORTANT: Listener MUST be set BEFORE the action that triggers the dialog!
 *
 * Interview Answer:
 * "In Playwright, we handle JavaScript dialogs using page.on('dialog') event listener.
 *  We must register the listener BEFORE triggering the dialog. We can accept, dismiss,
 *  read the message, or provide input text for prompts. Dialogs are auto-dismissed
 *  if no listener is set."
 */

// ==================== 1. ALERT DIALOGS ====================

test.describe("1. Alert Dialog Handling", () => {
  test("Handle simple alert dialog", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    // Set up dialog listener BEFORE triggering it
    page.on("dialog", async (dialog) => {
      expect(dialog.type()).toBe("alert");
      expect(dialog.message()).toBe("I am a JS Alert");
      await dialog.accept();
    });

    // Click button that triggers alert
    await page.getByText("Click for JS Alert").click();

    // Verify the result
    await expect(page.locator("#result")).toHaveText(
      "You successfully clicked an alert",
    );
  });

  test("Handle alert using once listener (single dialog)", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    // page.once — fires only for the first dialog, then auto-removes
    page.once("dialog", async (dialog) => {
      await dialog.accept();
    });

    await page.getByText("Click for JS Alert").click();
    await expect(page.locator("#result")).toHaveText(
      "You successfully clicked an alert",
    );
  });
});

// ==================== 2. CONFIRM DIALOGS ====================

test.describe("2. Confirm Dialog Handling", () => {
  test("Accept a confirm dialog (click OK)", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("confirm");
      expect(dialog.message()).toBe("I am a JS Confirm");
      await dialog.accept(); // Click OK
    });

    await page.getByText("Click for JS Confirm").click();
    await expect(page.locator("#result")).toHaveText("You clicked: Ok");
  });

  test("Dismiss a confirm dialog (click Cancel)", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("confirm");
      await dialog.dismiss(); // Click Cancel
    });

    await page.getByText("Click for JS Confirm").click();
    await expect(page.locator("#result")).toHaveText("You clicked: Cancel");
  });
});

// ==================== 3. PROMPT DIALOGS ====================

test.describe("3. Prompt Dialog Handling", () => {
  test("Accept prompt with input text", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("prompt");
      expect(dialog.message()).toBe("I am a JS prompt");
      // Accept with a text value
      await dialog.accept("Playwright User");
    });

    await page.getByText("Click for JS Prompt").click();
    await expect(page.locator("#result")).toHaveText(
      "You entered: Playwright User",
    );
  });

  test("Dismiss prompt (click Cancel)", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("prompt");
      await dialog.dismiss();
    });

    await page.getByText("Click for JS Prompt").click();
    await expect(page.locator("#result")).toHaveText("You entered: null");
  });

  test("Accept prompt with empty string", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    page.once("dialog", async (dialog) => {
      await dialog.accept(""); // Empty string
    });

    await page.getByText("Click for JS Prompt").click();
    await expect(page.locator("#result")).toHaveText("You entered:");
  });
});

// ==================== 4. MULTIPLE SEQUENTIAL DIALOGS ====================

test.describe("4. Handling Multiple Dialogs", () => {
  test("Handle different dialog types sequentially", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    const dialogResults: string[] = [];

    // Handle alert
    page.once("dialog", async (dialog) => {
      dialogResults.push(`alert: ${dialog.message()}`);
      await dialog.accept();
    });
    await page.getByText("Click for JS Alert").click();
    await expect(page.locator("#result")).toHaveText(
      "You successfully clicked an alert",
    );

    // Handle confirm
    page.once("dialog", async (dialog) => {
      dialogResults.push(`confirm: ${dialog.message()}`);
      await dialog.accept();
    });
    await page.getByText("Click for JS Confirm").click();
    await expect(page.locator("#result")).toHaveText("You clicked: Ok");

    // Handle prompt
    page.once("dialog", async (dialog) => {
      dialogResults.push(`prompt: ${dialog.message()}`);
      await dialog.accept("Test");
    });
    await page.getByText("Click for JS Prompt").click();
    await expect(page.locator("#result")).toHaveText("You entered: Test");

    // Verify all dialogs were handled
    expect(dialogResults).toEqual([
      "alert: I am a JS Alert",
      "confirm: I am a JS Confirm",
      "prompt: I am a JS prompt",
    ]);
  });

  test("Handle multiple dialogs with page.on (persistent listener)", async ({
    page,
  }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    let dialogCount = 0;

    // Persistent listener — handles ALL dialogs
    page.on("dialog", async (dialog) => {
      dialogCount++;
      await dialog.accept();
    });

    // Trigger 3 different dialogs
    await page.getByText("Click for JS Alert").click();
    await page.waitForTimeout(500);
    await page.getByText("Click for JS Confirm").click();
    await page.waitForTimeout(500);
    await page.getByText("Click for JS Prompt").click();
    await page.waitForTimeout(500);

    expect(dialogCount).toBe(3);
  });
});

// ==================== 5. DIALOG WITH CUSTOM ACTIONS ====================

test.describe("5. Advanced Dialog Patterns", () => {
  test("Conditional dialog handling based on message", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

    // Accept/dismiss based on message content
    page.on("dialog", async (dialog) => {
      if (dialog.message().includes("Confirm")) {
        await dialog.dismiss(); // Cancel confirms
      } else if (dialog.type() === "prompt") {
        await dialog.accept("Auto-filled");
      } else {
        await dialog.accept(); // Accept everything else
      }
    });

    // Test alert — should be accepted
    await page.getByText("Click for JS Alert").click();
    await expect(page.locator("#result")).toHaveText(
      "You successfully clicked an alert",
    );

    // Test confirm — should be dismissed
    await page.getByText("Click for JS Confirm").click();
    await expect(page.locator("#result")).toHaveText("You clicked: Cancel");

    // Test prompt — should be auto-filled
    await page.getByText("Click for JS Prompt").click();
    await expect(page.locator("#result")).toHaveText(
      "You entered: Auto-filled",
    );
  });

  test("dialog.defaultValue() for prompts", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create a prompt with a default value
    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("prompt");
      // defaultValue() returns the pre-filled text of a prompt
      expect(dialog.defaultValue()).toBe("default text");
      await dialog.accept();
    });

    // Trigger a prompt with default value via JS
    await page.evaluate(() => {
      window.prompt("Enter something:", "default text");
    });
  });

  test("Handle beforeunload dialog", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add beforeunload handler
    await page.evaluate(() => {
      window.addEventListener("beforeunload", (e) => {
        e.preventDefault();
        e.returnValue = "Are you sure?";
      });
    });

    // Listen for beforeunload dialog
    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("beforeunload");
      await dialog.accept(); // Allow navigation
    });

    // Navigate away triggers beforeunload
    await page.goto("https://the-internet.herokuapp.com/");
    await expect(page.locator("h1")).toBeVisible();
  });
});
