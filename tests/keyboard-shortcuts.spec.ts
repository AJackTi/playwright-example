import { test, expect } from './helpers';

/**
 * Keyboard Shortcuts Tests
 * Playwright Features: page.keyboard.press(), modifier keys (Ctrl, Meta)
 */
test.describe('Keyboard Shortcuts @keyboard', () => {
  test('should open shortcuts dialog with ?', async ({ appPage }) => {
    await appPage.page.keyboard.press('?');
    await expect(appPage.page.locator('#shortcuts-dialog')).toBeVisible();
    await expect(appPage.page.locator('#shortcuts-title')).toHaveText('Keyboard Shortcuts');
  });

  test('should close shortcuts dialog with Escape', async ({ appPage }) => {
    await appPage.page.keyboard.press('?');
    await expect(appPage.page.locator('#shortcuts-dialog')).toBeVisible();

    await appPage.page.keyboard.press('Escape');
    await expect(appPage.page.locator('#shortcuts-dialog')).toBeHidden();
  });

  test('should focus new task input with Ctrl+N', async ({ appPage }) => {
    await appPage.page.keyboard.press('Control+n');

    // Should be on dashboard and input should be focused
    await expect(appPage.page.locator('#page-dashboard')).toBeVisible();
    const focused = await appPage.page.evaluate(() => document.activeElement?.id);
    expect(focused).toBe('todo-input');
  });

  test('should focus search with Ctrl+F', async ({ appPage }) => {
    await appPage.page.keyboard.press('Control+f');

    const focused = await appPage.page.evaluate(() => document.activeElement?.id);
    expect(focused).toBe('search-input');
  });

  test('should navigate to pages with number keys', async ({ appPage }) => {
    // 1 = Dashboard
    await appPage.page.keyboard.press('1');
    await expect(appPage.page.locator('#page-dashboard')).toBeVisible();

    // 2 = Table
    await appPage.page.keyboard.press('2');
    await expect(appPage.page.locator('#page-table')).toBeVisible();

    // 3 = Timer
    await appPage.page.keyboard.press('3');
    await expect(appPage.page.locator('#page-timer')).toBeVisible();

    // 4 = Profile
    await appPage.page.keyboard.press('4');
    await expect(appPage.page.locator('#page-profile')).toBeVisible();

    // 5 = Contact
    await appPage.page.keyboard.press('5');
    await expect(appPage.page.locator('#page-contact')).toBeVisible();

    // 6 = Help
    await appPage.page.keyboard.press('6');
    await expect(appPage.page.locator('#page-help')).toBeVisible();
  });

  test('should NOT trigger shortcuts when typing in input', async ({ appPage }) => {
    // Focus on the todo input
    await appPage.todoInput.focus();
    await appPage.todoInput.fill('test?'); // ? should not open dialog

    await expect(appPage.page.locator('#shortcuts-dialog')).toBeHidden();
  });

  test('should export with Ctrl+E', async ({ appPage }) => {
    // No todos to export
    await appPage.page.keyboard.press('Control+e');
    await appPage.expectToast('No tasks to export');
  });
});
