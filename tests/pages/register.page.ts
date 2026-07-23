import { type Page, type Locator, expect } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmInput: Locator;
  readonly submitButton: Locator;
  readonly nameError: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly confirmError: Locator;
  readonly togglePasswordBtn: Locator;
  readonly strengthFill: Locator;
  readonly strengthText: Locator;
  readonly showLoginLink: Locator;
  readonly form: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.locator('#register-name');
    this.emailInput = page.locator('#register-email');
    this.passwordInput = page.locator('#register-password');
    this.confirmInput = page.locator('#register-confirm');
    this.submitButton = page.locator('#register-btn');
    this.nameError = page.locator('#register-name-error');
    this.emailError = page.locator('#register-email-error');
    this.passwordError = page.locator('#register-password-error');
    this.confirmError = page.locator('#register-confirm-error');
    this.togglePasswordBtn = page.locator('#toggle-register-password');
    this.strengthFill = page.locator('#strength-fill');
    this.strengthText = page.locator('#strength-text');
    this.showLoginLink = page.locator('#show-login');
    this.form = page.locator('#register-form');
  }

  async register(name: string, email: string, password: string, confirm?: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmInput.fill(confirm ?? password);
    await this.submitButton.click();
  }

  async submitEmpty() {
    await this.submitButton.click();
  }

  async navigateToLogin() {
    await this.showLoginLink.click();
  }

  async togglePasswordVisibility() {
    await this.togglePasswordBtn.click();
  }
}
