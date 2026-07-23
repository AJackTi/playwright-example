import { test as base, expect, type Page, type APIRequestContext } from '@playwright/test';

/**
 * FINAL MISSING FEATURES — Comprehensive coverage of remaining Playwright APIs
 *
 * Features covered:
 * 1. request fixture (APIRequestContext) — HTTP requests without browser
 * 2. toPass() — retry-based assertion
 * 3. expect.poll() — polling assertion
 * 4. locator.filter() / .or() / .and() — advanced locator composition
 * 5. test.use() — per-describe configuration override
 * 6. test.beforeAll / test.afterAll — setup/teardown hooks
 * 7. page.mouse — mouse hover, dblclick, wheel
 * 8. test.info() — runtime test metadata & annotations
 * 9. toMatchSnapshot() — text/JSON snapshot testing
 * 10. page.addInitScript() — inject JS before page load
 */

// ===== 1. REQUEST FIXTURE (API Testing without browser) =====
base.describe('API Request Fixture @api', () => {
  base('should fetch page HTML via request fixture', async ({ request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');

    const body = await response.text();
    expect(body).toContain('TaskFlow');
    expect(body).toContain('Smart Todo App');
  });

  base('should fetch CSS via request fixture', async ({ request }) => {
    const response = await request.get('/styles.css');
    expect(response.status()).toBe(200);

    const css = await response.text();
    expect(css).toContain('--accent');
    expect(css).toContain('data-theme');
  });

  base('should fetch JS via request fixture', async ({ request }) => {
    const response = await request.get('/app.js');
    expect(response.status()).toBe(200);

    const js = await response.text();
    expect(js).toContain('__taskflowAPI');
    expect(js).toContain('handleLogin');
  });

  base('should return 404 for non-existent resource', async ({ request }) => {
    const response = await request.get('/api/nonexistent');
    // Static server returns 404 for missing files
    expect(response.status()).toBe(404);
  });

  base('should fetch help page for iframe', async ({ request }) => {
    const response = await request.get('/help.html');
    expect(response.status()).toBe(200);

    const html = await response.text();
    expect(html).toContain('TaskFlow Help Center');
    expect(html).toContain('faq-1');
  });
});

// ===== 2. toPass() — Retry-based assertion =====
base.describe('toPass Assertion @topass', () => {
  base('should retry until assertion passes', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');

    // toPass retries the entire block until it succeeds (or timeout)
    await expect(async () => {
      const section = page.locator('#app-section');
      expect(await section.isVisible()).toBe(true);
      expect(await page.locator('#user-name').textContent()).toBe('Demo User');
    }).toPass({ timeout: 5000 });
  });

  base('should use toPass for DOM state verification', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'toPass task');
    await page.click('#add-todo-btn');

    // Retry until stats update
    await expect(async () => {
      const total = await page.locator('#stat-total').textContent();
      expect(parseInt(total!)).toBeGreaterThan(0);
    }).toPass();
  });
});

// ===== 3. expect.poll() — Polling assertion =====
base.describe('expect.poll @poll', () => {
  base('should poll until condition is met', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Polled task');
    await page.click('#add-todo-btn');

    // Poll a function until its return value meets expectation
    await expect.poll(async () => {
      return await page.locator('#stat-total').textContent();
    }, { timeout: 5000 }).toBe('1');
  });

  base('should poll with custom intervals', async ({ page }) => {
    await page.goto('/');

    // Poll for page title
    await expect.poll(async () => {
      return await page.title();
    }, {
      message: 'waiting for page title',
      intervals: [100, 250, 500],
      timeout: 5000,
    }).toBe('TaskFlow — Smart Todo App');
  });
});

// ===== 4. Advanced Locator Composition =====
base.describe('Advanced Locators @locators-advanced', () => {
  base('locator.filter() — narrow down results', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'High priority');
    await page.selectOption('#todo-priority', 'high');
    await page.click('#add-todo-btn');

    await page.fill('#todo-input', 'Low priority');
    await page.selectOption('#todo-priority', 'low');
    await page.click('#add-todo-btn');

    // Filter todo items to only those with "high" badge
    const highPriorityItems = page.locator('.todo-item').filter({
      has: page.locator('.priority-high'),
    });
    await expect(highPriorityItems).toHaveCount(1);

    // Filter by text content
    const lowItems = page.locator('.todo-item').filter({
      hasText: 'Low priority',
    });
    await expect(lowItems).toHaveCount(1);
  });

  base('locator.or() — match either locator', async ({ page }) => {
    await page.goto('/');

    // Either login form OR register form should be visible
    const authForm = page.locator('#login-form').or(page.locator('#register-form'));
    await expect(authForm.first()).toBeVisible();
  });

  base('locator.and() — match both conditions', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Combined check');
    await page.selectOption('#todo-priority', 'high');
    await page.click('#add-todo-btn');

    // Must be a todo-item AND have "completed" class? No. Let's check it's NOT completed
    const activeItem = page.locator('.todo-item').and(page.locator(':not(.completed)'));
    await expect(activeItem).toHaveCount(1);
  });

  base('locator.nth(), .first(), .last()', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'First task');
    await page.click('#add-todo-btn');
    await page.fill('#todo-input', 'Second task');
    await page.click('#add-todo-btn');
    await page.fill('#todo-input', 'Third task');
    await page.click('#add-todo-btn');

    const items = page.locator('.todo-item');
    // .first() = newest (Third), .last() = oldest (First)
    await expect(items.first().locator('.todo-text')).toHaveText('Third task');
    await expect(items.last().locator('.todo-text')).toHaveText('First task');
    await expect(items.nth(1).locator('.todo-text')).toHaveText('Second task');
  });
});

// ===== 5. test.use() — Per-describe configuration =====
base.describe('Per-describe Config @testuse', () => {
  base.use({
    viewport: { width: 1024, height: 768 },
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  });

  base('should use overridden viewport', async ({ page }) => {
    await page.goto('/');
    const size = page.viewportSize();
    expect(size?.width).toBe(1024);
    expect(size?.height).toBe(768);
  });

  base('should use overridden locale', async ({ page }) => {
    await page.goto('/');
    const locale = await page.evaluate(() => navigator.language);
    expect(locale).toBe('vi-VN');
  });

  base('should use overridden timezone', async ({ page }) => {
    await page.goto('/');
    const tz = await page.evaluate(() =>
      Intl.DateTimeFormat().resolvedOptions().timeZone
    );
    // Browsers may normalize to either form
    expect(['Asia/Ho_Chi_Minh', 'Asia/Saigon']).toContain(tz);
  });
});

// ===== 6. test.beforeAll / test.afterAll =====
base.describe('Lifecycle Hooks @hooks', () => {
  let sharedData: string[];

  base.beforeAll(async () => {
    // Runs once before all tests in this describe block
    sharedData = ['beforeAll initialized'];
  });

  base.afterAll(async () => {
    // Runs once after all tests
    sharedData = [];
  });

  base.beforeEach(async ({ page }) => {
    // Runs before each test
    await page.goto('/');
  });

  base.afterEach(async ({}, testInfo) => {
    // Runs after each test — can check test result
    if (testInfo.status === 'passed') {
      sharedData.push(`${testInfo.title}: passed`);
    }
  });

  base('beforeAll should have initialized data', async () => {
    expect(sharedData).toContain('beforeAll initialized');
  });

  base('beforeEach should have navigated to page', async ({ page }) => {
    await expect(page.locator('#auth-section')).toBeVisible();
  });
});

// ===== 7. page.mouse — Mouse actions =====
base.describe('Mouse Actions @mouse', () => {
  base('should hover to reveal action buttons', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Hover me');
    await page.click('#add-todo-btn');

    const item = page.locator('.todo-item').first();
    const actions = item.locator('.todo-actions');

    // Actions are hidden by default (opacity: 0)
    // Hover to reveal
    await item.hover();

    // After hover, actions should be visible
    await expect(actions).toBeVisible();
  });

  base('should double-click to select text', async ({ page }) => {
    await page.goto('/');

    // Double-click on the title to select text
    await page.dblclick('.auth-logo h1');

    // Verify text was selected
    const selectedText = await page.evaluate(() => window.getSelection()?.toString());
    expect(selectedText).toBe('TaskFlow');
  });

  base('should use mouse.move and mouse.click at coordinates', async ({ page }) => {
    await page.goto('/');

    // Get login button position
    const btn = page.locator('#login-btn');
    const box = await btn.boundingBox();
    expect(box).not.toBeNull();

    // Click at exact coordinates using mouse
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    // Should trigger validation errors (empty fields)
    await expect(page.locator('#login-email-error')).toHaveText('Email is required');
  });
});

// ===== 8. test.info() — Runtime test metadata =====
base.describe('Test Info & Metadata @testinfo', () => {
  base('should access test info at runtime', async ({}, testInfo) => {
    // Test metadata
    expect(testInfo.title).toBe('should access test info at runtime');
    expect(testInfo.file).toContain('remaining-features.spec.ts');
    expect(typeof testInfo.timeout).toBe('number');
    expect(testInfo.retry).toBe(0); // First attempt
  });

  base('should add runtime annotations', async ({}, testInfo) => {
    // Add custom annotations at runtime
    testInfo.annotations.push({
      type: 'issue',
      description: 'https://github.com/example/issues/123',
    });

    testInfo.annotations.push({
      type: 'category',
      description: 'smoke',
    });

    expect(testInfo.annotations.length).toBeGreaterThanOrEqual(2);
  });

  base('should attach data to test report', async ({ page }, testInfo) => {
    await page.goto('/');

    // Take a screenshot and attach it to the test report
    const screenshot = await page.screenshot();
    await testInfo.attach('login-page', {
      body: screenshot,
      contentType: 'image/png',
    });

    // Attach text data
    await testInfo.attach('test-metadata', {
      body: JSON.stringify({ timestamp: new Date().toISOString(), browser: 'chromium' }),
      contentType: 'application/json',
    });

    // Verify the attachments were added
    expect(testInfo.attachments.length).toBe(2);
  });
});

// ===== 9. toMatchSnapshot() — Text/JSON snapshot testing =====
base.describe('Text Snapshots @snapshot', () => {
  base('should match page title snapshot', async ({ page }) => {
    await page.goto('/');
    const title = await page.title();
    expect(title).toMatchSnapshot('page-title.txt');
  });

  base('should match HTML structure snapshot', async ({ page }) => {
    await page.goto('/');
    // Get the auth card structure
    const authCard = await page.locator('.auth-logo').innerHTML();
    expect(authCard).toMatchSnapshot('auth-logo-html.txt');
  });

  base('should match API response snapshot', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Add predictable todos
    await page.evaluate(() => {
      (window as any).__taskflowAPI.addTodo('Snapshot task 1', 'high');
      (window as any).__taskflowAPI.addTodo('Snapshot task 2', 'low');
    });

    const stats = await page.evaluate(() => (window as any).__taskflowAPI.getStats());

    // Snapshot the stats structure (ignoring dynamic values)
    expect(JSON.stringify(stats.data, null, 2)).toMatchSnapshot('api-stats.txt');
  });
});

// ===== 10. page.addInitScript() — Inject JS before page load =====
base.describe('addInitScript @initscript', () => {
  base('should inject script that runs before page load', async ({ page }) => {
    // This script runs BEFORE any page script
    await page.addInitScript(() => {
      (window as any).__injectedFlag = 'playwright-was-here';
      (window as any).__loadTimestamp = Date.now();
    });

    await page.goto('/');

    // Verify the injected values exist
    const flag = await page.evaluate(() => (window as any).__injectedFlag);
    expect(flag).toBe('playwright-was-here');

    const timestamp = await page.evaluate(() => (window as any).__loadTimestamp);
    expect(timestamp).toBeGreaterThan(0);
  });

  base('should override navigator properties via init script', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'platform', {
        get: () => 'TestPlatform',
      });
    });

    await page.goto('/');

    const platform = await page.evaluate(() => navigator.platform);
    expect(platform).toBe('TestPlatform');
  });

  base('should mock window.alert via init script', async ({ page }) => {
    const alerts: string[] = [];

    await page.addInitScript(() => {
      (window as any).__alertCalls = [];
      window.alert = (msg: string) => {
        (window as any).__alertCalls.push(msg);
      };
    });

    await page.goto('/');

    // Trigger an alert via evaluate
    await page.evaluate(() => window.alert('Test alert'));

    const alertCalls = await page.evaluate(() => (window as any).__alertCalls);
    expect(alertCalls).toContain('Test alert');
  });
});
