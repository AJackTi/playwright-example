import { test, expect, login, waitForToast } from './helpers';

test.describe('Login', () => {
  test('should display login form by default', async ({ authPage: page }) => {
    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('#register-form')).toBeHidden();
    await expect(page.locator('#auth-title')).toHaveText('Welcome back');
  });

  test('should show validation errors for empty fields', async ({ authPage: page }) => {
    await page.click('#login-btn');

    await expect(page.locator('#login-email-error')).toHaveText('Email is required');
    await expect(page.locator('#login-password-error')).toHaveText('Password is required');
  });

  test('should show error for invalid email format', async ({ authPage: page }) => {
    await page.fill('#login-email', 'not-an-email');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');

    await expect(page.locator('#login-email-error')).toHaveText('Please enter a valid email');
  });

  test('should show error for short password', async ({ authPage: page }) => {
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', '123');
    await page.click('#login-btn');

    await expect(page.locator('#login-password-error')).toHaveText(
      'Password must be at least 6 characters'
    );
  });

  test('should show error for wrong credentials', async ({ authPage: page }) => {
    await login(page, 'demo@taskflow.com', 'wrong123');

    await expect(page.locator('#login-email-error')).toHaveText('Invalid email or password');
    await waitForToast(page, 'Invalid credentials');
  });

  test('should login successfully with demo user', async ({ authPage: page }) => {
    await login(page, 'demo@taskflow.com', 'demo123');

    await expect(page.locator('#app-section')).toBeVisible();
    await expect(page.locator('#auth-section')).toBeHidden();
    await expect(page.locator('#user-name')).toHaveText('Demo User');
    await waitForToast(page, 'Welcome back, Demo User!');
  });

  test('should clear errors when typing in fields', async ({ authPage: page }) => {
    // Trigger errors
    await page.click('#login-btn');
    await expect(page.locator('#login-email-error')).toHaveText('Email is required');

    // Type in email - error should clear
    await page.fill('#login-email', 'd');
    await expect(page.locator('#login-email-error')).toHaveText('');
  });

  test('should toggle password visibility', async ({ authPage: page }) => {
    await page.fill('#login-password', 'secret');
    await expect(page.locator('#login-password')).toHaveAttribute('type', 'password');

    await page.click('#toggle-login-password');
    await expect(page.locator('#login-password')).toHaveAttribute('type', 'text');

    await page.click('#toggle-login-password');
    await expect(page.locator('#login-password')).toHaveAttribute('type', 'password');
  });

  test('should show forgot password toast in demo mode', async ({ authPage: page }) => {
    await page.click('#forgot-password-link');
    await waitForToast(page, 'Password reset is not available in demo mode');
  });
});
