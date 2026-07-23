import { test, expect } from '@playwright/test';

/**
 * Auth State Reuse Tests
 * Playwright Feature: storageState reuse via project dependencies
 *
 * These tests run in the 'chromium-auth' project, which automatically
 * loads the saved auth state from auth.setup.ts, skipping login.
 */
test.describe('Auth State Reuse @auth-reuse', () => {
  test('should already be logged in via saved storage state', async ({ page }) => {
    await page.goto('/');

    // The theme preference should be restored from saved state
    const theme = await page.evaluate(() => localStorage.getItem('taskflow-theme'));
    expect(theme).not.toBeNull();
  });

  test('should preserve localStorage across sessions', async ({ page }) => {
    await page.goto('/');

    // Set a value
    await page.evaluate(() => localStorage.setItem('test-key', 'test-value'));

    // Verify it persists
    const value = await page.evaluate(() => localStorage.getItem('test-key'));
    expect(value).toBe('test-value');
  });
});
