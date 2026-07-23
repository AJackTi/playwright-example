import { test, expect } from './helpers';

/**
 * Geolocation & Permissions Emulation Tests
 * Playwright Features: geolocation context option, permissions
 */
test.describe('Geolocation Emulation @geo', () => {
  test('should show greeting with mocked location', async ({ browser }) => {
    // Create context with geolocation
    const context = await browser.newContext({
      geolocation: { latitude: 10.8, longitude: 106.7 }, // Ho Chi Minh City
      permissions: ['geolocation'],
    });
    const page = await context.newPage();
    await page.goto('/');

    // Login
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Verify greeting contains coordinates
    const greeting = page.locator('#geo-greeting');
    await expect(greeting).toContainText('10.8');
    await expect(greeting).toContainText('106.7');

    await context.close();
  });

  test('should show fallback greeting when geolocation denied', async ({ browser }) => {
    const context = await browser.newContext({
      permissions: [], // No geolocation permission
    });
    const page = await context.newPage();
    await page.goto('/');

    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Should fall back to "Hello"
    const greeting = page.locator('#geo-greeting');
    await expect(greeting).toHaveText('Hello');

    await context.close();
  });

  test('should show different greetings based on location', async ({ browser }) => {
    // Tokyo coordinates
    const context = await browser.newContext({
      geolocation: { latitude: 35.7, longitude: 139.7 },
      permissions: ['geolocation'],
    });
    const page = await context.newPage();
    await page.goto('/');

    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    const greeting = page.locator('#geo-greeting');
    await expect(greeting).toContainText('35.7');

    await context.close();
  });
});
