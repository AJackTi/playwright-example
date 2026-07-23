import { test as base, expect, devices } from '@playwright/test';

/**
 * Device Emulation Tests
 * Playwright Features: devices, viewport, colorScheme, locale, timezoneId
 */
const test = base;

test.describe('Emulation @emulation', () => {
  test('should render correctly on mobile viewport', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['iPhone 13'],
    });
    const page = await context.newPage();
    await page.goto('/');

    // Login page should fit mobile
    await expect(page.locator('#auth-section')).toBeVisible();
    await expect(page.locator('.auth-card')).toBeVisible();

    // Viewport should be mobile size
    const viewport = page.viewportSize();
    expect(viewport?.width).toBeLessThan(500);

    await context.close();
  });

  test('should hide username on mobile', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['Pixel 5'],
    });
    const page = await context.newPage();
    await page.goto('/');

    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // On mobile, username should be hidden via CSS
    await expect(page.locator('#user-name')).toBeHidden();

    await context.close();
  });

  test('should respect dark color scheme', async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme: 'dark',
    });
    const page = await context.newPage();
    await page.goto('/');

    // Page should have dark theme by default
    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme')
    );
    expect(theme).toBe('dark');

    await context.close();
  });

  test('should toggle to light theme', async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme: 'light',
    });
    const page = await context.newPage();
    await page.goto('/');

    // Login first
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Toggle to light
    await page.click('#theme-toggle');

    const theme = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme')
    );
    expect(theme).toBe('light');

    // Toggle back to dark
    await page.click('#theme-toggle');
    const theme2 = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme')
    );
    expect(theme2).toBe('dark');

    await context.close();
  });

  test('should emulate locale and timezone', async ({ browser }) => {
    const context = await browser.newContext({
      locale: 'ja-JP',
      timezoneId: 'Asia/Tokyo',
    });
    const page = await context.newPage();
    await page.goto('/');

    // Verify locale is set
    const locale = await page.evaluate(() => navigator.language);
    expect(locale).toBe('ja-JP');

    // Verify timezone
    const tz = await page.evaluate(() =>
      Intl.DateTimeFormat().resolvedOptions().timeZone
    );
    expect(tz).toBe('Asia/Tokyo');

    await context.close();
  });

  test('should emulate iPad viewport', async ({ browser }) => {
    const context = await browser.newContext({
      ...devices['iPad (gen 7)'],
    });
    const page = await context.newPage();
    await page.goto('/');

    const viewport = page.viewportSize();
    expect(viewport?.width).toBe(810);

    await context.close();
  });
});
