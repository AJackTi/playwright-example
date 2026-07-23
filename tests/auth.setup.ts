import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Global Setup Project — Auth State Persistence
 * Playwright Feature: storageState, project dependencies
 *
 * This runs BEFORE all other projects, saves authenticated state to a file,
 * so subsequent tests can reuse the logged-in session without re-logging in.
 */

const authFile = path.join(__dirname, '..', '.auth', 'user.json');

setup('authenticate and save state', async ({ page }) => {
  // Ensure .auth directory exists
  const dir = path.dirname(authFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  // Navigate to app — use domcontentloaded since load may be delayed by subresources
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await expect(page.locator('#auth-section')).toBeVisible({ timeout: 10000 });

  // Perform login
  await page.fill('#login-email', 'demo@taskflow.com');
  await page.fill('#login-password', 'demo123');
  await page.click('#login-btn');

  // Wait for app to fully load
  await expect(page.locator('#app-section')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('#user-name')).toHaveText('Demo User');

  // Save authentication state (localStorage, cookies, etc.)
  await page.context().storageState({ path: authFile });
});
