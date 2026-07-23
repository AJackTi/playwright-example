import { test as base, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { AppPage } from './pages/app.page';

/**
 * Web-first Locators Tests
 * Playwright Features: getByRole(), getByLabel(), getByText(), getByPlaceholder(), getByTestId()
 * These are the RECOMMENDED locator strategies in Playwright
 */
base.describe('Web-first Locators @locators', () => {
  base('getByRole: find buttons by role', async ({ page }) => {
    await page.goto('/');
    // Find the login button by role
    const signInBtn = page.getByRole('button', { name: 'Sign In' });
    await expect(signInBtn).toBeVisible();
  });

  base('getByLabel: find inputs by label', async ({ page }) => {
    await page.goto('/');
    // Find inputs by their associated labels
    const emailInput = page.getByLabel('Email', { exact: false });
    await expect(emailInput.first()).toBeVisible();

    await emailInput.first().fill('demo@taskflow.com');
    await expect(emailInput.first()).toHaveValue('demo@taskflow.com');
  });

  base('getByPlaceholder: find by placeholder text', async ({ page }) => {
    await page.goto('/');
    const emailField = page.getByPlaceholder('you@example.com');
    await expect(emailField.first()).toBeVisible();

    const passwordField = page.getByPlaceholder('Enter your password');
    await expect(passwordField).toBeVisible();
  });

  base('getByText: find elements by text content', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Welcome back')).toBeVisible();
    await expect(page.getByText('Organize your life')).toBeVisible();
    await expect(page.getByText("Don't have an account?")).toBeVisible();
  });

  base('getByRole with navigation tabs', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Find filter tabs by role
    const allTab = page.getByRole('tab', { name: 'All' });
    const activeTab = page.getByRole('tab', { name: 'Active' });
    const completedTab = page.getByRole('tab', { name: 'Completed' });

    await expect(allTab).toBeVisible();
    await expect(activeTab).toBeVisible();
    await expect(completedTab).toBeVisible();
  });

  base('getByTestId: find by data-testid', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Add a todo
    await page.fill('#todo-input', 'TestId task');
    await page.click('#add-todo-btn');

    // Find by data-testid
    const toggleBtn = page.getByTestId('toggle-1');
    await expect(toggleBtn).toBeVisible();

    const editBtn = page.getByTestId('edit-1');
    await expect(editBtn).toBeVisible();
  });

  base('chaining locators for precise targeting', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Use getByRole within a locator scope
    const sidebar = page.locator('#sidebar');
    const dashboardLink = sidebar.getByText('Dashboard');
    await expect(dashboardLink).toBeVisible();

    const timerLink = sidebar.getByText('Pomodoro');
    await timerLink.click();
    await expect(page.locator('#page-timer')).toBeVisible();
  });
});
