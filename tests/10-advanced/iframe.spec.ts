import { test, expect, FrameLocator } from "@playwright/test";

/**
 * 📘 Topic 14E: iFrame & Frame Handling — Complete Guide
 *
 * iFrame — ek page ke andar dusra page hota hai.
 * Playwright mein Selenium ki tarah switchTo().frame() ki zaroorat NAHI hai!
 * Yahan frameLocator() use karte hain jo automatically scope karta hai.
 *
 * Key Concepts:
 * - page.frameLocator(selector) — CSS selector se frame select karo
 * - page.frame({ name }) — frame name se access karo
 * - page.frame({ url }) — frame URL se access karo
 * - page.frames() — sabhi frames ki list lo
 * - Nested frames — frameLocator().frameLocator() chain karo
 *
 * frameLocator vs frame():
 * - frameLocator() returns a FrameLocator — better for locator-based actions (recommended)
 * - frame() returns a Frame object — useful for frame-level operations (URL, name, evaluate)
 *
 * Interview Answer:
 * "In Playwright, we use page.frameLocator() to interact with iframe elements.
 *  Unlike Selenium's switchTo().frame(), Playwright doesn't require switching —
 *  frameLocator scopes all locator actions to that frame automatically.
 *  For nested frames, we chain frameLocators. We can also use page.frame()
 *  to access frames by name or URL for frame-level operations."
 */

// ==================== 1. BASIC IFRAME INTERACTION ====================

test.describe("1. Basic iFrame Interaction with frameLocator", () => {
  test("Interact with TinyMCE editor inside iframe", async ({ page }) => {
    // The-Internet has a real iframe with a TinyMCE editor
    await page.goto("https://the-internet.herokuapp.com/iframe", {
      timeout: 30000,
    });

    // Verify the page heading
    await expect(page.locator("h3")).toHaveText(
      "An iFrame containing the TinyMCE WYSIWYG Editor",
    );

    // Dismiss any TinyMCE overlay/notification that may block interaction
    const closeBtn = page.locator('.tox-notification__dismiss, .tox-dialog__footer button:has-text("Ok"), .tox-notification--dismiss');
    if (await closeBtn.first().isVisible({ timeout: 3000 }).catch(() => false)) {
      await closeBtn.first().click();
    }

    // Access the iframe using frameLocator
    const editorFrame = page.frameLocator("#mce_0_ifr");

    // Interact with elements inside the iframe
    const editorBody = editorFrame.locator("#tinymce");
    await expect(editorBody).toBeVisible();

    // Clear existing content and type new content — use force to bypass any remaining overlay
    await editorBody.click({ force: true });
    await page.keyboard.press("Control+A");
    await page.keyboard.type("Hello from Playwright!");

    // Verify the content was typed
    await expect(editorBody).toContainText("Hello from Playwright!");
  });

  test("Access iframe by CSS attribute selector", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/iframe");

    // Different ways to select an iframe via CSS
    // By id:
    const byId = page.frameLocator("#mce_0_ifr");
    // By tag attribute:
    const byAttr = page.frameLocator('iframe[id="mce_0_ifr"]');

    // Both point to the same iframe
    await expect(byId.locator("#tinymce")).toBeVisible();
    await expect(byAttr.locator("#tinymce")).toBeVisible();
  });

  test("Interact with parent page and iframe in same test", async ({
    page,
  }) => {
    await page.goto("https://the-internet.herokuapp.com/iframe", {
      timeout: 30000,
    });

    // Dismiss any TinyMCE notification overlay
    const closeBtn = page.locator('.tox-notification__dismiss, .tox-dialog__footer button:has-text("Ok"), .tox-notification--dismiss');
    if (await closeBtn.first().isVisible({ timeout: 3000 }).catch(() => false)) {
      await closeBtn.first().click();
    }

    // Interact with parent page elements
    await expect(page.locator("h3")).toBeVisible();

    // Interact with iframe elements
    const frame = page.frameLocator("#mce_0_ifr");
    await expect(frame.locator("#tinymce")).toBeVisible();

    // No switching needed! Both are accessible simultaneously
    // Click toolbar button on parent page
    const boldButton = page.locator(
      'button[aria-label="Bold"], button[title="Bold"]',
    );
    if (await boldButton.isVisible()) {
      await boldButton.click();
    }

    // Back to iframe — type text (force to bypass any remaining overlay)
    await frame.locator("#tinymce").click({ force: true });
    await page.keyboard.type("Bold text");
  });
});

// ==================== 2. FRAME ACCESS BY NAME AND URL ====================

test.describe("2. Access Frames by Name and URL", () => {
  test("Access frame by name using page.frame()", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    // Access frame by name — frame() returns a Frame object
    const topFrame = page.frame({ name: "frame-top" });
    expect(topFrame).not.toBeNull();

    // Frame object gives access to frame-level info
    if (topFrame) {
      expect(topFrame.name()).toBe("frame-top");
    }
  });

  test("Access frame by URL pattern using page.frame()", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    // Access frame by URL (supports regex)
    const bottomFrame = page.frame({ url: /.*frame-bottom.*/ });

    if (bottomFrame) {
      // Frame object can get text content
      const text = await bottomFrame.locator("body").textContent();
      expect(text?.trim()).toBe("BOTTOM");
    }
  });

  test("List all frames on a page", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    // Get all frames (including main frame)
    const allFrames = page.frames();
    console.log(`Total frames: ${allFrames.length}`);

    // Print all frame names and URLs
    for (const frame of allFrames) {
      console.log(`  Frame: name="${frame.name()}", url="${frame.url()}"`);
    }

    // nested_frames has: main frame, frame-top, frame-left, frame-middle, frame-right, frame-bottom
    // That's at least 6 frames
    expect(allFrames.length).toBeGreaterThanOrEqual(3);
  });
});

// ==================== 3. NESTED FRAMES ====================

test.describe("3. Nested Frames Handling", () => {
  test("Access nested frames using chained frameLocator", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    // The page structure:
    //   frameset
    //     frame[name="frame-top"] (contains another frameset)
    //       frame[name="frame-left"]    -> "LEFT"
    //       frame[name="frame-middle"]  -> "MIDDLE"
    //       frame[name="frame-right"]   -> "RIGHT"
    //     frame[name="frame-bottom"]    -> "BOTTOM"

    // Access the bottom frame directly
    const bottomFrame = page.frameLocator('[name="frame-bottom"]');
    await expect(bottomFrame.locator("body")).toContainText("BOTTOM");

    // Access the nested top > middle frame
    const topFrame = page.frameLocator('[name="frame-top"]');
    const middleFrame = topFrame.frameLocator('[name="frame-middle"]');
    await expect(middleFrame.locator("body")).toContainText("MIDDLE");

    // Access left and right frames
    const leftFrame = topFrame.frameLocator('[name="frame-left"]');
    const rightFrame = topFrame.frameLocator('[name="frame-right"]');
    await expect(leftFrame.locator("body")).toContainText("LEFT");
    await expect(rightFrame.locator("body")).toContainText("RIGHT");
  });

  test("Verify all nested frame contents", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    const expectedFrames = [
      {
        parent: '[name="frame-top"]',
        child: '[name="frame-left"]',
        text: "LEFT",
      },
      {
        parent: '[name="frame-top"]',
        child: '[name="frame-middle"]',
        text: "MIDDLE",
      },
      {
        parent: '[name="frame-top"]',
        child: '[name="frame-right"]',
        text: "RIGHT",
      },
    ];

    for (const { parent, child, text } of expectedFrames) {
      const frame = page.frameLocator(parent).frameLocator(child);
      await expect(frame.locator("body")).toContainText(text);
    }

    // Also check bottom (direct child, not nested)
    await expect(
      page.frameLocator('[name="frame-bottom"]').locator("body"),
    ).toContainText("BOTTOM");
  });
});

// ==================== 4. FRAME OPERATIONS ====================

test.describe("4. Frame-Level Operations", () => {
  test("Execute JavaScript inside a frame", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/iframe");

    // Use frame() to get a Frame object for evaluate()
    const frame = page.frame({ name: "mce_0_ifr" });

    if (frame) {
      // Execute JS inside the frame context
      const bodyText = await frame.evaluate(() => {
        return document.body.innerText;
      });
      expect(typeof bodyText).toBe("string");

      // Set content via JS
      await frame.evaluate(() => {
        document.getElementById("tinymce")!.innerHTML = "<p>Set via JS</p>";
      });

      // Verify using frameLocator
      await expect(
        page.frameLocator("#mce_0_ifr").locator("#tinymce"),
      ).toContainText("Set via JS");
    }
  });

  test("Get frame URL and name", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    const frames = page.frames();

    // Filter out the main frame
    const childFrames = frames.filter((f) => f !== page.mainFrame());

    for (const frame of childFrames) {
      const name = frame.name();
      const url = frame.url();
      console.log(`Frame: ${name} -> ${url}`);
      // Every frame should have some URL
      expect(url).toBeTruthy();
    }
  });

  test("Wait for frame to appear dynamically", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Simulate dynamically added iframe
    await page.evaluate(() => {
      const iframe = document.createElement("iframe");
      iframe.id = "dynamic-frame";
      iframe.srcdoc =
        '<html><body><p id="loaded">Frame Loaded!</p></body></html>';
      document.body.appendChild(iframe);
    });

    // frameLocator auto-waits for the frame to appear
    const dynamicFrame = page.frameLocator("#dynamic-frame");
    await expect(dynamicFrame.locator("#loaded")).toHaveText("Frame Loaded!");
  });

  test("Handle frame with srcdoc attribute", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create an iframe with inline HTML content via srcdoc
    await page.evaluate(() => {
      const iframe = document.createElement("iframe");
      iframe.id = "srcdoc-frame";
      iframe.srcdoc = `
        <html>
          <body>
            <h1>Hello from srcdoc</h1>
            <input id="name-input" placeholder="Enter name" />
            <button id="submit-btn">Submit</button>
            <p id="result"></p>
            <script>
              document.getElementById('submit-btn').addEventListener('click', () => {
                const name = document.getElementById('name-input').value;
                document.getElementById('result').textContent = 'Hello, ' + name + '!';
              });
            </script>
          </body>
        </html>
      `;
      document.body.appendChild(iframe);
    });

    const frame = page.frameLocator("#srcdoc-frame");

    // Interact with elements inside srcdoc iframe
    await expect(frame.locator("h1")).toHaveText("Hello from srcdoc");
    await frame.locator("#name-input").fill("Playwright");
    await frame.locator("#submit-btn").click();
    await expect(frame.locator("#result")).toHaveText("Hello, Playwright!");
  });
});

// ==================== 5. FRAMELOCATOR VS FRAME ====================

test.describe("5. frameLocator() vs frame() — When to Use Which", () => {
  /**
   * frameLocator() — returns FrameLocator
   *   ✅ Best for: clicking, filling, assertions on elements inside iframe
   *   ✅ Auto-waits for frame to appear
   *   ✅ Chainable for nested frames
   *   ❌ Cannot: evaluate JS, get URL, get name
   *
   * frame() — returns Frame | null
   *   ✅ Best for: JS evaluate, getting frame URL/name, frame metadata
   *   ✅ Has locator() method for element interactions
   *   ❌ Does NOT auto-wait for frame
   *   ❌ Returns null if frame not found
   */

  test("frameLocator for element interactions (recommended)", async ({
    page,
  }) => {
    await page.goto("https://the-internet.herokuapp.com/iframe", {
      timeout: 30000,
    });

    // Dismiss any TinyMCE notification overlay
    const closeBtn = page.locator('.tox-notification__dismiss, .tox-dialog__footer button:has-text("Ok"), .tox-notification--dismiss');
    if (await closeBtn.first().isVisible({ timeout: 3000 }).catch(() => false)) {
      await closeBtn.first().click();
    }

    // frameLocator — scoped, auto-waiting, chainable
    const frame = page.frameLocator("#mce_0_ifr");

    // Direct locator access inside frame
    await expect(frame.locator("#tinymce")).toBeVisible();
    await frame.locator("#tinymce").click({ force: true });
  });

  test("frame() for JS execution and metadata", async ({ page }) => {
    await page.goto("https://the-internet.herokuapp.com/nested_frames");

    // frame() — for metadata and evaluate
    const bottomFrame = page.frame({ name: "frame-bottom" });
    expect(bottomFrame).not.toBeNull();

    if (bottomFrame) {
      // Get frame name
      expect(bottomFrame.name()).toBe("frame-bottom");

      // Execute JS in frame context
      const text = await bottomFrame.evaluate(() => document.body.textContent);
      expect(text?.trim()).toBe("BOTTOM");

      // frame() also has locator() for element access
      await expect(bottomFrame.locator("body")).toContainText("BOTTOM");
    }
  });
});

// ==================== 6. REAL-WORLD IFRAME PATTERNS ====================

test.describe("6. Real-World iFrame Patterns", () => {
  test("Handle iframe that loads slowly", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Simulate a slow-loading iframe
    await page.evaluate(() => {
      const iframe = document.createElement("iframe");
      iframe.id = "slow-iframe";
      // srcdoc loads synchronously, but we add a delay simulation
      document.body.appendChild(iframe);

      // Simulate delayed content load
      setTimeout(() => {
        iframe.srcdoc =
          '<html><body><p id="delayed-content">Finally loaded!</p></body></html>';
      }, 1000);
    });

    // frameLocator auto-waits for content
    const frame = page.frameLocator("#slow-iframe");
    await expect(frame.locator("#delayed-content")).toHaveText(
      "Finally loaded!",
      { timeout: 5000 },
    );
  });

  test("Multiple iframes on same page", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create multiple iframes
    await page.evaluate(() => {
      for (let i = 1; i <= 3; i++) {
        const iframe = document.createElement("iframe");
        iframe.id = `frame-${i}`;
        iframe.srcdoc = `<html><body><p class="content">Frame ${i} Content</p></body></html>`;
        iframe.style.cssText =
          "width:200px;height:100px;border:1px solid #ccc;margin:5px;";
        document.body.appendChild(iframe);
      }
    });

    // Interact with each iframe independently
    for (let i = 1; i <= 3; i++) {
      const frame = page.frameLocator(`#frame-${i}`);
      await expect(frame.locator(".content")).toHaveText(`Frame ${i} Content`);
    }
  });

  test("iframe with form submission", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create iframe with a form
    await page.evaluate(() => {
      const iframe = document.createElement("iframe");
      iframe.id = "form-frame";
      iframe.srcdoc = `
        <html>
          <body>
            <form id="myForm">
              <input id="email" type="email" placeholder="Email" />
              <input id="password" type="password" placeholder="Password" />
              <select id="role">
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
              <button type="button" id="loginBtn">Login</button>
              <div id="status"></div>
            </form>
            <script>
              document.getElementById('loginBtn').addEventListener('click', () => {
                const email = document.getElementById('email').value;
                const role = document.getElementById('role').value;
                document.getElementById('status').textContent =
                  'Logged in as ' + role + ': ' + email;
              });
            </script>
          </body>
        </html>
      `;
      document.body.appendChild(iframe);
    });

    const frame = page.frameLocator("#form-frame");

    // Fill the form inside iframe
    await frame.locator("#email").fill("admin@test.com");
    await frame.locator("#password").fill("secret123");
    await frame.locator("#role").selectOption("admin");
    await frame.locator("#loginBtn").click();

    // Verify result
    await expect(frame.locator("#status")).toHaveText(
      "Logged in as admin: admin@test.com",
    );
  });

  test("Communicate between parent page and iframe", async ({ page }) => {
    await page.goto("https://demo.playwright.dev/todomvc");

    // Create an iframe that communicates via postMessage
    await page.evaluate(() => {
      const iframe = document.createElement("iframe");
      iframe.id = "message-frame";
      iframe.srcdoc = `
        <html>
          <body>
            <p id="received">Waiting...</p>
            <script>
              window.addEventListener('message', (event) => {
                document.getElementById('received').textContent = 'Got: ' + event.data;
              });
            </script>
          </body>
        </html>
      `;
      document.body.appendChild(iframe);
    });

    const frame = page.frameLocator("#message-frame");

    // Wait for iframe to be ready
    await expect(frame.locator("#received")).toHaveText("Waiting...");

    // Send message from parent to iframe
    await page.evaluate(() => {
      const iframe = document.querySelector(
        "#message-frame",
      ) as HTMLIFrameElement;
      iframe.contentWindow!.postMessage("Hello from parent!", "*");
    });

    // Verify iframe received the message
    await expect(frame.locator("#received")).toHaveText(
      "Got: Hello from parent!",
    );
  });
});
