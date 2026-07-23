import { test, expect, LoginPage } from './helpers';

test.describe('Registration', () => {
  test('should switch to register form', async ({ loginPage }) => {
    await loginPage.navigateToRegister();
    await expect(loginPage.page.locator('#register-form')).toBeVisible();
    await expect(loginPage.form).toBeHidden();
  });

  test('should switch back to login form', async ({ registerPage }) => {
    await registerPage.navigateToLogin();
    await expect(registerPage.page.locator('#login-form')).toBeVisible();
    await expect(registerPage.form).toBeHidden();
  });

  test('should show validation errors for all empty fields', async ({ registerPage }) => {
    await registerPage.submitEmpty();

    await expect(registerPage.nameError).toHaveText('Name is required');
    await expect(registerPage.emailError).toHaveText('Email is required');
    await expect(registerPage.passwordError).toHaveText('Password is required');
    await expect(registerPage.confirmError).toHaveText('Please confirm your password');
  });

  test('should validate minimum name length', async ({ registerPage }) => {
    await registerPage.nameInput.fill('A');
    await registerPage.submitEmpty();
    await expect(registerPage.nameError).toHaveText('Name must be at least 2 characters');
  });

  test('should validate email format', async ({ registerPage }) => {
    await registerPage.nameInput.fill('Test User');
    await registerPage.emailInput.fill('bad-email');
    await registerPage.submitEmpty();
    await expect(registerPage.emailError).toHaveText('Please enter a valid email');
  });

  test('should validate minimum password length', async ({ registerPage }) => {
    await registerPage.nameInput.fill('Test User');
    await registerPage.emailInput.fill('test@test.com');
    await registerPage.passwordInput.fill('123');
    await registerPage.submitEmpty();
    await expect(registerPage.passwordError).toHaveText('Password must be at least 6 characters');
  });

  test('should validate password confirmation match', async ({ registerPage }) => {
    await registerPage.register('Test User', 'test@test.com', 'password123', 'different');
    await expect(registerPage.confirmError).toHaveText('Passwords do not match');
  });

  test('should show duplicate email error', async ({ registerPage }) => {
    await registerPage.register('Test User', 'demo@taskflow.com', 'password123');
    await expect(registerPage.emailError).toHaveText('Email already registered');
  });

  test('should register successfully and enter app', async ({ registerPage }) => {
    const email = `user_${Date.now()}@test.com`;
    await registerPage.register('Test User', email, 'password123');

    await expect(registerPage.page.locator('#app-section')).toBeVisible();
    await expect(registerPage.page.locator('#user-name')).toHaveText('Test User');
    await expect(registerPage.page.locator('#user-avatar')).toHaveText('TU');
  });

  test('should show password strength indicator', async ({ registerPage }) => {
    // Weak password (score 0: too short)
    await registerPage.passwordInput.fill('abc');
    await expect(registerPage.strengthText).toHaveText('weak');

    // Fair password (score 2: length>=6 + digit)
    await registerPage.passwordInput.fill('abcdef1');
    await expect(registerPage.strengthText).toHaveText('fair');

    // Good password (score 3: length>=6 + uppercase + digit)
    await registerPage.passwordInput.fill('Abcdef1');
    await expect(registerPage.strengthText).toHaveText('good');

    // Strong password (score 4: length>=6 + uppercase + digit + special)
    await registerPage.passwordInput.fill('Abcdef1!');
    await expect(registerPage.strengthText).toHaveText('strong');
  });

  test('should toggle register password visibility', async ({ registerPage }) => {
    await registerPage.passwordInput.fill('secret');
    await expect(registerPage.passwordInput).toHaveAttribute('type', 'password');
    await registerPage.togglePasswordVisibility();
    await expect(registerPage.passwordInput).toHaveAttribute('type', 'text');
  });

  test('should login with newly registered account', async ({ registerPage }) => {
    const email = `new_${Date.now()}@test.com`;

    // Register
    await registerPage.register('New User', email, 'newpass123');
    await expect(registerPage.page.locator('#app-section')).toBeVisible();

    // Logout
    await registerPage.page.click('#logout-btn');
    await expect(registerPage.page.locator('#auth-section')).toBeVisible();

    // Login with new credentials
    const loginPage = new LoginPage(registerPage.page);
    await loginPage.login(email, 'newpass123');
    await expect(registerPage.page.locator('#app-section')).toBeVisible();
    await expect(registerPage.page.locator('#user-name')).toHaveText('New User');
  });
});
