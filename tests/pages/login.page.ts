import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly togglePasswordBtn: Locator;
  readonly forgotPasswordLink: Locator;
  readonly showRegisterLink: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly form: Locator;
  readonly title: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#login-email');
    this.passwordInput = page.locator('#login-password');
    this.submitButton = page.locator('#login-btn');
    this.emailError = page.locator('#login-email-error');
    this.passwordError = page.locator('#login-password-error');
    this.togglePasswordBtn = page.locator('#toggle-login-password');
    this.forgotPasswordLink = page.locator('#forgot-password-link');
    this.showRegisterLink = page.locator('#show-register');
    this.rememberMeCheckbox = page.locator('#remember-me');
    this.form = page.locator('#login-form');
    this.title = page.locator('#auth-title');
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.page.locator('#auth-section')).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async loginAsDemo() {
    await this.login('demo@taskflow.com', 'demo123');
    await expect(this.page.locator('#app-section')).toBeVisible();
  }

  async submitEmpty() {
    await this.submitButton.click();
  }

  async togglePasswordVisibility() {
    await this.togglePasswordBtn.click();
  }

  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  async navigateToRegister() {
    await this.showRegisterLink.click();
  }
}
