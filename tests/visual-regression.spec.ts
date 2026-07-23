import { test, expect } from './helpers';

/**
 * Visual Regression Tests
 * Playwright Feature: toHaveScreenshot() — pixel-by-pixel comparison against golden baselines
 */
test.describe('Visual Regression @visual', () => {
  test('login page screenshot', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();
    await expect(page).toHaveScreenshot('login-page.png', { maxDiffPixelRatio: 0.05 });
  });

  test('dashboard screenshot', async ({ appPage }) => {
    await appPage.addTodo('Visual test task 1', 'high');
    await appPage.addTodo('Visual test task 2', 'low');
    await appPage.addTodo('Visual test task 3', 'medium');

    await expect(appPage.page).toHaveScreenshot('dashboard-with-todos.png', {
      maxDiffPixelRatio: 0.05,
    });
  });

  test('stats bar component screenshot', async ({ appPage }) => {
    await appPage.addTodo('Task A');
    await appPage.addTodo('Task B');
    await appPage.toggleTodo(1);

    await expect(appPage.page.locator('.stats-bar')).toHaveScreenshot('stats-bar.png', {
      maxDiffPixelRatio: 0.05,
    });
  });

  test('todo item component screenshot', async ({ appPage }) => {
    await appPage.addTodo('Styled task', 'high');
    const item = appPage.todoItems.first();
    await expect(item).toHaveScreenshot('todo-item-high.png', { maxDiffPixelRatio: 0.05 });
  });

  test('empty state screenshot', async ({ appPage }) => {
    await expect(appPage.emptyState).toHaveScreenshot('empty-state.png', {
      maxDiffPixelRatio: 0.05,
    });
  });

  test('edit dialog screenshot', async ({ appPage }) => {
    await appPage.addTodo('Edit me');
    await appPage.editTodo(1);
    await expect(appPage.editDialog).toHaveScreenshot('edit-dialog.png', {
      maxDiffPixelRatio: 0.05,
    });
  });
});
