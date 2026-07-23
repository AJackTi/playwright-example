import { test as base, expect, Page } from '@playwright/test';

// ===== FIXTURES =====
type TestFixtures = {
  /** Navigate to the app and ensure auth section is visible */
  authPage: Page;
  /** Login with demo user and land on the app dashboard */
  loggedInPage: Page;
};

export const test = base.extend<TestFixtures>({
  authPage: async ({ page }, use) => {
    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();
    await use(page);
  },

  loggedInPage: async ({ page }, use) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();
    await use(page);
  },
});

export { expect };

// ===== HELPERS =====
export async function login(page: Page, email: string, password: string) {
  await page.fill('#login-email', email);
  await page.fill('#login-password', password);
  await page.click('#login-btn');
}

export async function register(
  page: Page,
  name: string,
  email: string,
  password: string,
  confirm?: string
) {
  await page.click('#show-register');
  await page.fill('#register-name', name);
  await page.fill('#register-email', email);
  await page.fill('#register-password', password);
  await page.fill('#register-confirm', confirm ?? password);
  await page.click('#register-btn');
}

export async function addTodo(page: Page, text: string, priority: 'low' | 'medium' | 'high' = 'medium') {
  await page.fill('#todo-input', text);
  await page.selectOption('#todo-priority', priority);
  await page.click('#add-todo-btn');
}

export async function waitForToast(page: Page, text: string) {
  await expect(page.locator('.toast', { hasText: text })).toBeVisible();
}
