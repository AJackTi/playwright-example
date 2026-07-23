import { test, expect } from './helpers';

test.describe('Login', () => {
  test('should display login form by default', async ({ loginPage }) => {
    await expect(loginPage.form).toBeVisible();
    await expect(loginPage.title).toHaveText('Welcome back');
  });

  test('should show validation errors for empty fields', async ({ loginPage }) => {
    await loginPage.submitEmpty();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
  });

  test('should show error for invalid email format', async ({ loginPage }) => {
    await loginPage.login('not-an-email', 'demo123');
    await expect(loginPage.emailError).toHaveText('Please enter a valid email');
  });

  test('should show error for short password', async ({ loginPage }) => {
    await loginPage.login('demo@taskflow.com', '123');
    await expect(loginPage.passwordError).toHaveText('Password must be at least 6 characters');
  });

  test('should show error for wrong credentials', async ({ loginPage }) => {
    await loginPage.login('demo@taskflow.com', 'wrong123');

    await expect(loginPage.emailError).toHaveText('Invalid email or password');
    await expect(loginPage.page.locator('.toast', { hasText: 'Invalid credentials' })).toBeVisible();
  });

  test('should login successfully with demo user', async ({ loginPage }) => {
    await loginPage.loginAsDemo();

    await expect(loginPage.page.locator('#app-section')).toBeVisible();
    await expect(loginPage.page.locator('#auth-section')).toBeHidden();
    await expect(loginPage.page.locator('#user-name')).toHaveText('Demo User');
  });

  test('should clear errors when typing in fields', async ({ loginPage }) => {
    await loginPage.submitEmpty();
    await expect(loginPage.emailError).toHaveText('Email is required');

    await loginPage.emailInput.fill('d');
    await expect(loginPage.emailError).toHaveText('');
  });

  test('should toggle password visibility', async ({ loginPage }) => {
    await loginPage.passwordInput.fill('secret');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

    await loginPage.togglePasswordVisibility();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');

    await loginPage.togglePasswordVisibility();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('should show forgot password toast in demo mode', async ({ loginPage }) => {
    await loginPage.clickForgotPassword();
    await expect(loginPage.page.locator('.toast', { hasText: 'Password reset is not available' })).toBeVisible();
  });
});
