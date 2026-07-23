import { test, expect, register, waitForToast } from './helpers';

test.describe('Registration', () => {
  test('should switch to register form', async ({ authPage: page }) => {
    await page.click('#show-register');

    await expect(page.locator('#register-form')).toBeVisible();
    await expect(page.locator('#login-form')).toBeHidden();
  });

  test('should switch back to login form', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.click('#show-login');

    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('#register-form')).toBeHidden();
  });

  test('should show validation errors for all empty fields', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.click('#register-btn');

    await expect(page.locator('#register-name-error')).toHaveText('Name is required');
    await expect(page.locator('#register-email-error')).toHaveText('Email is required');
    await expect(page.locator('#register-password-error')).toHaveText('Password is required');
    await expect(page.locator('#register-confirm-error')).toHaveText(
      'Please confirm your password'
    );
  });

  test('should validate minimum name length', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-name', 'A');
    await page.click('#register-btn');

    await expect(page.locator('#register-name-error')).toHaveText(
      'Name must be at least 2 characters'
    );
  });

  test('should validate email format', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-name', 'Test User');
    await page.fill('#register-email', 'bad-email');
    await page.click('#register-btn');

    await expect(page.locator('#register-email-error')).toHaveText(
      'Please enter a valid email'
    );
  });

  test('should validate minimum password length', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-name', 'Test User');
    await page.fill('#register-email', 'test@test.com');
    await page.fill('#register-password', '123');
    await page.click('#register-btn');

    await expect(page.locator('#register-password-error')).toHaveText(
      'Password must be at least 6 characters'
    );
  });

  test('should validate password confirmation match', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-name', 'Test User');
    await page.fill('#register-email', 'test@test.com');
    await page.fill('#register-password', 'password123');
    await page.fill('#register-confirm', 'different');
    await page.click('#register-btn');

    await expect(page.locator('#register-confirm-error')).toHaveText(
      'Passwords do not match'
    );
  });

  test('should show duplicate email error', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-name', 'Test User');
    await page.fill('#register-email', 'demo@taskflow.com'); // pre-registered
    await page.fill('#register-password', 'password123');
    await page.fill('#register-confirm', 'password123');
    await page.click('#register-btn');

    await expect(page.locator('#register-email-error')).toHaveText('Email already registered');
  });

  test('should register successfully and enter app', async ({ authPage: page }) => {
    const email = `user_${Date.now()}@test.com`;
    await register(page, 'Test User', email, 'password123');

    await expect(page.locator('#app-section')).toBeVisible();
    await expect(page.locator('#user-name')).toHaveText('Test User');
    await expect(page.locator('#user-avatar')).toHaveText('TU');
    await waitForToast(page, 'Account created');
  });

  test('should show password strength indicator', async ({ authPage: page }) => {
    await page.click('#show-register');
    const strengthText = page.locator('#strength-text');

    // Weak password (score 0: too short)
    await page.fill('#register-password', 'abc');
    await expect(strengthText).toHaveText('weak');

    // Fair password (score 2: length>=6 + digit)
    await page.fill('#register-password', 'abcdef1');
    await expect(strengthText).toHaveText('fair');

    // Good password (score 3: length>=6 + uppercase + digit)
    await page.fill('#register-password', 'Abcdef1');
    await expect(strengthText).toHaveText('good');

    // Strong password (score 4: length>=6 + uppercase + digit + special)
    await page.fill('#register-password', 'Abcdef1!');
    await expect(strengthText).toHaveText('strong');
  });

  test('should toggle register password visibility', async ({ authPage: page }) => {
    await page.click('#show-register');
    await page.fill('#register-password', 'secret');

    await expect(page.locator('#register-password')).toHaveAttribute('type', 'password');
    await page.click('#toggle-register-password');
    await expect(page.locator('#register-password')).toHaveAttribute('type', 'text');
  });

  test('should login with newly registered account', async ({ authPage: page }) => {
    const email = `new_${Date.now()}@test.com`;

    // Register
    await register(page, 'New User', email, 'newpass123');
    await expect(page.locator('#app-section')).toBeVisible();

    // Logout
    await page.click('#logout-btn');
    await expect(page.locator('#auth-section')).toBeVisible();

    // Login with new credentials
    await page.fill('#login-email', email);
    await page.fill('#login-password', 'newpass123');
    await page.click('#login-btn');

    await expect(page.locator('#app-section')).toBeVisible();
    await expect(page.locator('#user-name')).toHaveText('New User');
  });
});
