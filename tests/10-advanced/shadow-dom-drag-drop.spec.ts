import { test, expect } from "@playwright/test";

/**
 * 📘 Topic 14H: Shadow DOM, Drag & Drop, Keyboard & Mouse Actions
 *
 * Advanced browser interactions jo interviews mein poochhe jaate hain:
 * - Shadow DOM: CSS encapsulation, Playwright automatically pierce karta hai
 * - Drag & Drop: locator.dragTo() ya manual mouse steps
 * - Keyboard shortcuts: page.keyboard.press() combinations
 * - Mouse actions: hover, double-click, right-click, wheel scroll
 *
 * Interview Answer (Shadow DOM):
 * "Playwright automatically pierces open Shadow DOMs. We can use regular locators
 *  to find elements inside shadow roots. For closed Shadow DOM, we use
 *  page.evaluate() to access shadowRoot directly."
 *
 * Interview Answer (Drag & Drop):
 * "Playwright provides locator.dragTo(target) for drag and drop. For complex
 *  scenarios, we use page.mouse with down(), move(), up() steps manually."
 */

// ==================== 1. SHADOW DOM ====================

test.describe("1. Shadow DOM Handling", () => {
  test("Playwright auto-pierces open shadow DOM", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create a custom element with open shadow DOM
    await page.evaluate(() => {
      class MyComponent extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: "open" });
          shadow.innerHTML = `
            <style>p { color: blue; }</style>
            <p id="shadow-text">Hello from Shadow DOM!</p>
            <button id="shadow-btn">Click me</button>
            <span id="shadow-result"></span>
          `;
          shadow.getElementById("shadow-btn")!.addEventListener("click", () => {
            shadow.getElementById("shadow-result")!.textContent =
              "Button clicked!";
          });
        }
      }
      customElements.define("my-component", MyComponent);
      document.body.prepend(document.createElement("my-component"));
    });

    // Playwright auto-pierces open shadow DOM — no special handling needed!
    await expect(page.locator("#shadow-text")).toHaveText(
      "Hello from Shadow DOM!",
    );
    await page.locator("#shadow-btn").click();
    await expect(page.locator("#shadow-result")).toHaveText("Button clicked!");
  });

  test("Nested shadow DOM elements", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create nested shadow DOM
    await page.evaluate(() => {
      class InnerComp extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: "open" });
          shadow.innerHTML = '<p id="inner-text">Inner shadow content</p>';
        }
      }
      class OuterComp extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: "open" });
          shadow.innerHTML =
            '<div><p id="outer-text">Outer shadow</p><inner-comp></inner-comp></div>';
        }
      }
      customElements.define("inner-comp", InnerComp);
      customElements.define("outer-comp", OuterComp);
      document.body.prepend(document.createElement("outer-comp"));
    });

    // Auto-pierces all levels of shadow DOM
    await expect(page.locator("#outer-text")).toHaveText("Outer shadow");
    await expect(page.locator("#inner-text")).toHaveText(
      "Inner shadow content",
    );
  });

  test("Access closed shadow DOM via evaluate", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create closed shadow DOM
    await page.evaluate(() => {
      const host = document.createElement("div");
      host.id = "closed-host";
      const shadow = host.attachShadow({ mode: "closed" });
      shadow.innerHTML = '<p id="closed-text">Closed shadow content</p>';
      // Store reference for access
      (host as any).__shadow = shadow;
      document.body.prepend(host);
    });

    // Closed shadow DOM cannot be auto-pierced — use evaluate
    const text = await page.evaluate(() => {
      const host = document.getElementById("closed-host") as any;
      return host.__shadow.getElementById("closed-text").textContent;
    });
    expect(text).toBe("Closed shadow content");
  });

  test("Shadow DOM with form elements", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    await page.evaluate(() => {
      class FormComp extends HTMLElement {
        constructor() {
          super();
          const shadow = this.attachShadow({ mode: "open" });
          shadow.innerHTML = `
            <input id="shadow-input" placeholder="Shadow input" />
            <select id="shadow-select">
              <option value="a">Option A</option>
              <option value="b">Option B</option>
            </select>
            <input id="shadow-checkbox" type="checkbox" />
            <label for="shadow-checkbox">Accept</label>
          `;
        }
      }
      customElements.define("form-comp", FormComp);
      document.body.prepend(document.createElement("form-comp"));
    });

    // Interact with form elements inside shadow DOM
    await page.locator("#shadow-input").fill("Hello shadow!");
    await expect(page.locator("#shadow-input")).toHaveValue("Hello shadow!");

    await page.locator("#shadow-select").selectOption("b");
    await expect(page.locator("#shadow-select")).toHaveValue("b");

    await page.locator("#shadow-checkbox").check();
    await expect(page.locator("#shadow-checkbox")).toBeChecked();
  });
});

// ==================== 2. DRAG AND DROP ====================

test.describe("2. Drag and Drop", () => {
  test("Basic drag and drop using dragTo()", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/drag_and_drop");

    const columnA = page.locator("#column-a");
    const columnB = page.locator("#column-b");

    // Verify initial state
    await expect(columnA.locator("header")).toHaveText("A");
    await expect(columnB.locator("header")).toHaveText("B");

    // Drag A to B
    await columnA.dragTo(columnB);

    // After drag, positions should swap
    await expect(columnA.locator("header")).toHaveText("B");
    await expect(columnB.locator("header")).toHaveText("A");
  });

  test("Drag and drop using manual mouse steps", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/drag_and_drop");

    // Manual approach for complex drag scenarios
    const source = page.locator("#column-a");
    const target = page.locator("#column-b");

    const sourceBox = await source.boundingBox();
    const targetBox = await target.boundingBox();

    if (sourceBox && targetBox) {
      // Move to source center, press, drag to target center, release
      await page.mouse.move(
        sourceBox.x + sourceBox.width / 2,
        sourceBox.y + sourceBox.height / 2,
      );
      await page.mouse.down();
      await page.mouse.move(
        targetBox.x + targetBox.width / 2,
        targetBox.y + targetBox.height / 2,
        { steps: 10 }, // Smooth drag with intermediate steps
      );
      await page.mouse.up();
    }
  });

  test("Drag to specific coordinates", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create a draggable element
    await page.evaluate(() => {
      const div = document.createElement("div");
      div.id = "draggable";
      div.textContent = "Drag me!";
      div.style.cssText =
        "width:100px;height:100px;background:coral;position:absolute;left:50px;top:100px;cursor:grab;user-select:none;display:flex;align-items:center;justify-content:center;border-radius:8px;";
      div.draggable = true;

      let offsetX = 0,
        offsetY = 0;
      div.addEventListener("mousedown", (e) => {
        offsetX = e.offsetX;
        offsetY = e.offsetY;
        const onMove = (ev: MouseEvent) => {
          div.style.left = ev.clientX - offsetX + "px";
          div.style.top = ev.clientY - offsetY + "px";
        };
        const onUp = () => {
          document.removeEventListener("mousemove", onMove);
          document.removeEventListener("mouseup", onUp);
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
      });

      document.body.appendChild(div);
    });

    const draggable = page.locator("#draggable");
    const box = await draggable.boundingBox();

    if (box) {
      // Drag from current position to a new position
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(300, 300, { steps: 5 });
      await page.mouse.up();

      // Verify element moved
      const newBox = await draggable.boundingBox();
      expect(newBox!.x).not.toBe(box.x);
    }
  });
});

// ==================== 3. KEYBOARD ACTIONS ====================

test.describe("3. Keyboard Actions", () => {
  test("Type text and use keyboard shortcuts", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    const input = page.getByPlaceholder("What needs to be done?");

    // Type text
    await input.fill("Hello World");

    // Select all + copy
    await input.press("Control+A");
    await input.press("Control+C");

    // Clear and paste
    await input.fill("");
    await input.press("Control+V");
    await expect(input).toHaveValue("Hello World");

    // Submit with Enter
    await input.press("Enter");
    await expect(page.getByTestId("todo-item")).toHaveText("Hello World");
  });

  test("Arrow keys and Tab navigation", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/inputs");

    const input = page.locator('input[type="number"]');
    await input.click();

    // Type a number
    await input.fill("50");
    await expect(input).toHaveValue("50");

    // Arrow keys to increment/decrement
    await input.press("ArrowUp");
    await expect(input).toHaveValue("51");

    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await expect(input).toHaveValue("49");
  });

  test("Hold modifier keys while clicking", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add multiple todos
    const input = page.getByPlaceholder("What needs to be done?");
    for (const task of ["Task 1", "Task 2", "Task 3"]) {
      await input.fill(task);
      await input.press("Enter");
    }

    // Verify all 3 are added
    await expect(page.getByTestId("todo-item")).toHaveCount(3);

    // Escape key to cancel editing
    await page.getByTestId("todo-item").first().dblclick();
    await page.keyboard.press("Escape");
  });

  test("Shortcut key combinations", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Common keyboard shortcuts
    await page.getByPlaceholder("What needs to be done?").fill("Test");
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    // Focus management
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");

    // Page-level shortcuts
    await page.keyboard.press("Home"); // Scroll to top
    await page.keyboard.press("End"); // Scroll to bottom
  });
});

// ==================== 4. MOUSE ACTIONS ====================

test.describe("4. Mouse Actions", () => {
  test("Hover to reveal hidden elements", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/hovers");

    // Hover over first avatar
    const figures = page.locator(".figure");
    await figures.first().hover();

    // Hidden info becomes visible on hover
    await expect(figures.first().locator(".figcaption")).toBeVisible();
    await expect(figures.first().locator(".figcaption h5")).toContainText(
      "user1",
    );
  });

  test("Right-click (context menu)", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/context_menu");

    // Right-click on the hot spot area
    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toContain("You selected a context menu");
      await dialog.accept();
    });

    await page.locator("#hot-spot").click({ button: "right" });
  });

  test("Double-click action", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Add a todo
    await page
      .getByPlaceholder("What needs to be done?")
      .fill("Double click me");
    await page.getByPlaceholder("What needs to be done?").press("Enter");

    // Double-click to edit
    await page.getByTestId("todo-item").dblclick();

    // Editing input should appear
    const editInput = page.getByTestId("todo-item").locator(".edit");
    await expect(editInput).toBeVisible();

    // Edit the text
    await editInput.fill("Edited task");
    await editInput.press("Enter");

    await expect(page.getByTestId("todo-item")).toHaveText("Edited task");
  });

  test("Click at specific position within element", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    const input = page.getByPlaceholder("What needs to be done?");
    await input.fill("Position click test");
    await input.press("Enter");

    // Click at specific position (useful for canvas, map, etc.)
    const todoItem = page.getByTestId("todo-item").first();

    // Click at exact coordinates within the element
    await todoItem.click({ position: { x: 5, y: 5 } }); // Top-left area
  });

  test("Mouse wheel scroll", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/");

    // Get initial scroll position
    const initialScroll = await page.evaluate(() => window.scrollY);

    // Scroll down using mouse wheel
    await page.mouse.wheel(0, 500);

    // Wait for scroll to complete
    await page.waitForTimeout(500);

    // Verify scroll happened
    const newScroll = await page.evaluate(() => window.scrollY);
    expect(newScroll).toBeGreaterThan(initialScroll);
  });
});

// ==================== 5. CLIPBOARD OPERATIONS ====================

test.describe("5. Clipboard Operations", () => {
  test("Copy and paste text between elements", async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("https://demo.playwright.dev/todomvc");

    const input = page.getByPlaceholder("What needs to be done?");

    // Type and select text
    await input.fill("Copy this text");
    await input.press("Control+A");
    await input.press("Control+C");

    // Create new todo, paste the text
    await input.fill("");
    await input.press("Control+V");

    await expect(input).toHaveValue("Copy this text");
    await input.press("Enter");
    await expect(page.getByTestId("todo-item")).toHaveText("Copy this text");
  });
});

// ==================== 6. TOOLTIP AND HOVER PATTERNS ====================

test.describe("6. Tooltip and Hover Patterns", () => {
  test("Verify tooltip text on hover", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/hovers");

    const figures = page.locator(".figure");

    // Check each user avatar
    for (let i = 0; i < 3; i++) {
      await figures.nth(i).hover();
      await expect(figures.nth(i).locator(".figcaption")).toBeVisible();
      await expect(figures.nth(i).locator(".figcaption h5")).toContainText(
        `user${i + 1}`,
      );
    }
  });

  test("Hover chain — hover parent then click child", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/hovers");

    // Hover to reveal, then click the revealed link
    const firstFigure = page.locator(".figure").first();
    await firstFigure.hover();

    // The "View profile" link is now visible
    const profileLink = firstFigure.locator("a");
    await expect(profileLink).toBeVisible();
    await profileLink.click();

    // Should navigate to user profile
    expect(page.url()).toContain("/users/");
  });
});
