import { test as base, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { RegisterPage } from './pages/register.page';
import { AppPage } from './pages/app.page';

// ===== FIXTURES =====
type TestFixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  appPage: AppPage;
};

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  registerPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.navigateToRegister();
    const registerPage = new RegisterPage(page);
    await expect(registerPage.form).toBeVisible();
    await use(registerPage);
  },

  appPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAsDemo();
    const appPage = new AppPage(page);
    await appPage.waitForApp();
    await use(appPage);
  },
});

export { expect };
export { LoginPage } from './pages/login.page';
export { RegisterPage } from './pages/register.page';
export { AppPage } from './pages/app.page';
