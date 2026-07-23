import { test as base, expect } from '@playwright/test';

/**
 * Auto Fixtures, Accessibility, Media Emulation, Multi-tab, Element Screenshots
 * Playwright Features:
 * - test.extend with { auto: true } fixtures
 * - toHaveAccessibleName(), toHaveAccessibleDescription()
 * - page.emulateMedia() — print, reduced-motion, forced-colors
 * - page.waitForEvent('popup') — multi-tab handling
 * - locator.screenshot() — element-level screenshots
 * - test.setTimeout() — dynamic timeout
 * - locator.evaluate() — evaluate in element context
 * - locator.scrollIntoViewIfNeeded()
 * - page.setContent() — set HTML directly
 */

// ===== AUTO FIXTURE =====
// Auto fixtures run automatically for every test — no need to destructure
const test = base.extend<{ autoLog: void }>({
  autoLog: [async ({}, use, testInfo) => {
    // Runs BEFORE each test automatically
    const startTime = Date.now();

    await use();

    // Runs AFTER each test automatically
    const duration = Date.now() - startTime;
    if (duration > 5000) {
      console.log(`⚠️ Slow test: "${testInfo.title}" took ${duration}ms`);
    }
  }, { auto: true }],  // ← auto: true makes this run for every test
});

// ===== ACCESSIBILITY ASSERTIONS =====
test.describe('Accessibility Assertions @a11y', () => {
  test('should verify accessible names on buttons', async ({ page }) => {
    await page.goto('/');

    // Login button should have accessible name
    const loginBtn = page.locator('#login-btn');
    await expect(loginBtn).toHaveAccessibleName('Sign In');
  });

  test('should verify accessible names on form inputs', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Todo input should have accessible name from aria-label
    const todoInput = page.locator('#todo-input');
    await expect(todoInput).toHaveAccessibleName('New task');
  });

  test('should verify ARIA roles and attributes', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Filter tabs should have role="tab"
    const filterTab = page.locator('.filter-tab[data-filter="all"]');
    await expect(filterTab).toHaveAttribute('role', 'tab');
    await expect(filterTab).toHaveAttribute('aria-selected', 'true');

    // Todo list should have role="list"
    await expect(page.locator('#todo-list')).toHaveAttribute('role', 'list');
    await expect(page.locator('#todo-list')).toHaveAttribute('aria-label', 'Task list');

    // Confirm dialog should have aria-modal
    await expect(page.locator('#confirm-dialog')).toHaveAttribute('aria-modal', 'true');
  });

  test('should verify accessible name on action buttons', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Export button
    await page.fill('#todo-input', 'Accessibility task');
    await page.click('#add-todo-btn');

    const exportBtn = page.locator('#export-btn');
    await expect(exportBtn).toHaveAccessibleName('Export tasks');

    // Clear all button
    const clearAllBtn = page.locator('#clear-all-btn');
    await expect(clearAllBtn).toHaveAccessibleName('Clear all tasks');
  });
});

// ===== MEDIA EMULATION =====
test.describe('Media Emulation @media', () => {
  test('should emulate print media', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const media = await page.evaluate(() => window.matchMedia('print').matches);
    expect(media).toBe(true);
  });

  test('should emulate reduced-motion', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const prefersReduced = await page.evaluate(() =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    expect(prefersReduced).toBe(true);
  });

  test('should emulate forced-colors', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ forcedColors: 'active' });

    const forcedColors = await page.evaluate(() =>
      window.matchMedia('(forced-colors: active)').matches
    );
    expect(forcedColors).toBe(true);
  });

  test('should emulate prefers-color-scheme', async ({ page }) => {
    await page.goto('/');

    // Force light scheme
    await page.emulateMedia({ colorScheme: 'light' });
    let light = await page.evaluate(() =>
      window.matchMedia('(prefers-color-scheme: light)').matches
    );
    expect(light).toBe(true);

    // Force dark scheme
    await page.emulateMedia({ colorScheme: 'dark' });
    let dark = await page.evaluate(() =>
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    expect(dark).toBe(true);
  });
});

// ===== MULTI-TAB / POPUP =====
test.describe('Multi-tab / Popup @popup', () => {
  test('should handle window.open popup', async ({ page, context }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Open a new tab via JavaScript
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.evaluate(() => window.open('/help.html', '_blank')),
    ]);

    await popup.waitForLoadState();
    await expect(popup.locator('h1')).toHaveText('TaskFlow Help Center');

    // Both pages exist simultaneously
    await expect(page.locator('#app-section')).toBeVisible();
    await expect(popup.locator('#help-search')).toBeVisible();

    await popup.close();
  });

  test('should interact across multiple tabs', async ({ page, context }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Open help page in new tab
    const [helpPage] = await Promise.all([
      context.waitForEvent('page'),
      page.evaluate(() => window.open('/help.html', '_blank')),
    ]);
    await helpPage.waitForLoadState();

    // Search in help tab
    await helpPage.fill('#help-search', 'task');
    await expect(helpPage.locator('#faq-1')).toBeVisible();

    // Switch back to main tab and add a task
    await page.bringToFront();
    await page.fill('#todo-input', 'From main tab');
    await page.click('#add-todo-btn');
    await expect(page.locator('#stat-total')).toHaveText('1');

    await helpPage.close();
  });
});

// ===== ELEMENT SCREENSHOTS =====
test.describe('Element Screenshots @element-screenshot', () => {
  test('should take element-level screenshot', async ({ page }) => {
    await page.goto('/');

    // Take screenshot of just the auth card
    const authCard = page.locator('.auth-card');
    const screenshot = await authCard.screenshot();
    expect(screenshot).toBeInstanceOf(Buffer);
    expect(screenshot.length).toBeGreaterThan(0);
  });

  test('should take full-page screenshot', async ({ page }) => {
    await page.goto('/');

    const screenshot = await page.screenshot({ fullPage: true });
    expect(screenshot).toBeInstanceOf(Buffer);
    expect(screenshot.length).toBeGreaterThan(1000);
  });

  test('should take screenshot with custom clip region', async ({ page }) => {
    await page.goto('/');

    // Capture specific region
    const screenshot = await page.screenshot({
      clip: { x: 0, y: 0, width: 400, height: 300 },
    });
    expect(screenshot).toBeInstanceOf(Buffer);
  });
});

// ===== DYNAMIC TIMEOUT =====
test.describe('Dynamic Timeout @timeout', () => {
  test('should adjust timeout dynamically', async ({ page }, testInfo) => {
    // Double the default timeout for this specific test
    test.setTimeout(testInfo.timeout * 2);

    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();

    // Verify timeout was adjusted
    expect(testInfo.timeout).toBeGreaterThan(0);
  });
});

// ===== LOCATOR.EVALUATE =====
test.describe('Locator Evaluate @locator-eval', () => {
  test('should evaluate in element context', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Evaluate test');
    await page.click('#add-todo-btn');

    // Evaluate a function in the context of the matched element
    const text = await page.locator('.todo-text').first().evaluate(
      (el) => el.textContent
    );
    expect(text).toBe('Evaluate test');

    // evaluateAll — runs on ALL matching elements
    const allTexts = await page.locator('.todo-text').evaluateAll(
      (elements) => elements.map(el => el.textContent)
    );
    expect(allTexts).toContain('Evaluate test');
  });
});

// ===== PAGE.setContent() =====
test.describe('setContent @setcontent', () => {
  test('should render custom HTML directly', async ({ page }) => {
    // Set HTML content without navigating to a URL
    await page.setContent(`
      <html>
        <body>
          <h1 id="custom-title">Custom Content</h1>
          <button id="custom-btn">Click Me</button>
          <p id="result"></p>
          <script>
            document.getElementById('custom-btn').addEventListener('click', () => {
              document.getElementById('result').textContent = 'Button clicked!';
            });
          </script>
        </body>
      </html>
    `);

    await expect(page.locator('#custom-title')).toHaveText('Custom Content');

    await page.click('#custom-btn');
    await expect(page.locator('#result')).toHaveText('Button clicked!');
  });
});

// ===== scrollIntoViewIfNeeded =====
test.describe('Scroll @scroll', () => {
  test('should scroll element into view', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Navigate to help page which has scrollable content
    await page.click('#nav-help');
    const iframe = page.frameLocator('#help-iframe');

    // Scroll FAQ item into view
    const faq = iframe.locator('#faq-3');
    await faq.scrollIntoViewIfNeeded();
    await expect(faq).toBeVisible();
  });
});
