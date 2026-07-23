import { test, expect, addTodo, waitForToast } from './helpers';

test.describe('Bulk Actions', () => {
  test('should mark all todos as completed', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Task 1');
    await addTodo(page, 'Task 2');
    await addTodo(page, 'Task 3');

    await page.click('#complete-all-btn');

    await expect(page.locator('.todo-item.completed')).toHaveCount(3);
    await expect(page.locator('#stat-completed')).toHaveText('3');
    await expect(page.locator('#stat-active')).toHaveText('0');
    await waitForToast(page, 'All tasks completed!');
  });

  test('should clear all completed todos', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Keep me');
    await addTodo(page, 'Remove me 1');
    await addTodo(page, 'Remove me 2');

    // Complete two
    await page.click('[data-testid="toggle-2"]');
    await page.click('[data-testid="toggle-3"]');

    await page.click('#clear-completed-btn');
    await expect(page.locator('#confirm-dialog')).toBeVisible();
    await expect(page.locator('#confirm-message')).toContainText('2 completed tasks');

    await page.click('#confirm-ok');

    await expect(page.locator('.todo-item')).toHaveCount(1);
    await expect(page.locator('.todo-text')).toHaveText('Keep me');
    await waitForToast(page, '2 completed tasks cleared');
  });

  test('should show info toast when clearing with no completed todos', async ({
    loggedInPage: page,
  }) => {
    await addTodo(page, 'Active task');

    await page.click('#clear-completed-btn');
    await waitForToast(page, 'No completed tasks to clear');
  });

  test('should cancel clear completed', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Task');
    await page.click('[data-testid="toggle-1"]');

    await page.click('#clear-completed-btn');
    await page.click('#confirm-cancel');

    await expect(page.locator('.todo-item')).toHaveCount(1);
  });
});

test.describe('Logout', () => {
  test('should logout and return to login form', async ({ loggedInPage: page }) => {
    await page.click('#logout-btn');

    await expect(page.locator('#auth-section')).toBeVisible();
    await expect(page.locator('#app-section')).toBeHidden();
    await expect(page.locator('#login-form')).toBeVisible();
    await waitForToast(page, 'Logged out successfully');
  });

  test('should clear todos after logout', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Session task');
    await expect(page.locator('.todo-item')).toHaveCount(1);

    await page.click('#logout-btn');

    // Login again
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');

    // Should have no todos (client-side only, no persistence)
    await expect(page.locator('#stat-total')).toHaveText('0');
  });

  test('should reset forms after logout', async ({ loggedInPage: page }) => {
    await page.click('#logout-btn');

    await expect(page.locator('#login-email')).toHaveValue('');
    await expect(page.locator('#login-password')).toHaveValue('');
  });
});

test.describe('Accessibility', () => {
  test('should have proper page title', async ({ loggedInPage: page }) => {
    await expect(page).toHaveTitle('TaskFlow — Smart Todo App');
  });

  test('should have proper ARIA attributes on filter tabs', async ({ loggedInPage: page }) => {
    await expect(page.locator('#filter-all')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#filter-active')).toHaveAttribute('aria-selected', 'false');

    await page.click('#filter-active');

    await expect(page.locator('#filter-all')).toHaveAttribute('aria-selected', 'false');
    await expect(page.locator('#filter-active')).toHaveAttribute('aria-selected', 'true');
  });

  test('should have aria labels on action buttons', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Accessible task');

    await expect(page.locator('[data-testid="toggle-1"]')).toHaveAttribute(
      'aria-label',
      'Mark as complete'
    );
    await expect(page.locator('[data-testid="edit-1"]')).toHaveAttribute(
      'aria-label',
      'Edit task'
    );
    await expect(page.locator('[data-testid="delete-1"]')).toHaveAttribute(
      'aria-label',
      'Delete task'
    );
  });

  test('should update aria-label after completing todo', async ({ loggedInPage: page }) => {
    await addTodo(page, 'Toggle label');
    await page.click('[data-testid="toggle-1"]');

    await expect(page.locator('[data-testid="toggle-1"]')).toHaveAttribute(
      'aria-label',
      'Mark as incomplete'
    );
  });

  test('should have aria-modal on dialogs', async ({ loggedInPage: page }) => {
    await expect(page.locator('#confirm-dialog')).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('#edit-dialog')).toHaveAttribute('aria-modal', 'true');
  });

  test('toast container should have aria-live', async ({ loggedInPage: page }) => {
    await expect(page.locator('#toast-container')).toHaveAttribute('aria-live', 'polite');
  });
});
