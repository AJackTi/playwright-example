import { test, expect, LoginPage } from './helpers';

test.describe('Bulk Actions', () => {
  test('should mark all todos as completed', async ({ appPage }) => {
    await appPage.addTodo('Task 1');
    await appPage.addTodo('Task 2');
    await appPage.addTodo('Task 3');

    await appPage.completeAllBtn.click();

    await expect(appPage.page.locator('.todo-item.completed')).toHaveCount(3);
    await appPage.expectStats(3, 0, 3);
    await appPage.expectToast('All tasks completed!');
  });

  test('should clear all completed todos', async ({ appPage }) => {
    await appPage.addTodo('Keep me');
    await appPage.addTodo('Remove me 1');
    await appPage.addTodo('Remove me 2');

    await appPage.toggleTodo(2);
    await appPage.toggleTodo(3);

    await appPage.clearCompletedBtn.click();
    await expect(appPage.confirmMessage).toContainText('2 completed tasks');
    await appPage.confirmOk.click();

    await appPage.expectTodoCount(1);
    await expect(appPage.getTodoText(0)).toHaveText('Keep me');
    await appPage.expectToast('2 completed tasks cleared');
  });

  test('should show info toast when clearing with no completed todos', async ({ appPage }) => {
    await appPage.addTodo('Active task');
    await appPage.clearCompletedBtn.click();
    await appPage.expectToast('No completed tasks to clear');
  });

  test('should cancel clear completed', async ({ appPage }) => {
    await appPage.addTodo('Task');
    await appPage.toggleTodo(1);

    await appPage.clearCompletedBtn.click();
    await appPage.confirmCancel.click();

    await appPage.expectTodoCount(1);
  });
});

test.describe('Logout', () => {
  test('should logout and return to login form', async ({ appPage }) => {
    await appPage.logout();

    await expect(appPage.page.locator('#auth-section')).toBeVisible();
    await expect(appPage.appSection).toBeHidden();
    await expect(appPage.page.locator('#login-form')).toBeVisible();
    await appPage.expectToast('Logged out successfully');
  });

  test('should clear todos after logout', async ({ appPage }) => {
    await appPage.addTodo('Session task');
    await appPage.expectTodoCount(1);

    await appPage.logout();

    // Login again
    const loginPage = new LoginPage(appPage.page);
    await loginPage.loginAsDemo();

    await expect(appPage.statTotal).toHaveText('0');
  });

  test('should reset forms after logout', async ({ appPage }) => {
    await appPage.logout();

    await expect(appPage.page.locator('#login-email')).toHaveValue('');
    await expect(appPage.page.locator('#login-password')).toHaveValue('');
  });
});

test.describe('Accessibility', () => {
  test('should have proper page title', async ({ appPage }) => {
    await expect(appPage.page).toHaveTitle('TaskFlow — Smart Todo App');
  });

  test('should have proper ARIA attributes on filter tabs', async ({ appPage }) => {
    await expect(appPage.filterAll).toHaveAttribute('aria-selected', 'true');
    await expect(appPage.filterActive).toHaveAttribute('aria-selected', 'false');

    await appPage.filterBy('active');

    await expect(appPage.filterAll).toHaveAttribute('aria-selected', 'false');
    await expect(appPage.filterActive).toHaveAttribute('aria-selected', 'true');
  });

  test('should have aria labels on action buttons', async ({ appPage }) => {
    await appPage.addTodo('Accessible task');

    await expect(appPage.page.locator('[data-testid="toggle-1"]')).toHaveAttribute(
      'aria-label', 'Mark as complete'
    );
    await expect(appPage.page.locator('[data-testid="edit-1"]')).toHaveAttribute(
      'aria-label', 'Edit task'
    );
    await expect(appPage.page.locator('[data-testid="delete-1"]')).toHaveAttribute(
      'aria-label', 'Delete task'
    );
  });

  test('should update aria-label after completing todo', async ({ appPage }) => {
    await appPage.addTodo('Toggle label');
    await appPage.toggleTodo(1);

    await expect(appPage.page.locator('[data-testid="toggle-1"]')).toHaveAttribute(
      'aria-label', 'Mark as incomplete'
    );
  });

  test('should have aria-modal on dialogs', async ({ appPage }) => {
    await expect(appPage.confirmDialog).toHaveAttribute('aria-modal', 'true');
    await expect(appPage.editDialog).toHaveAttribute('aria-modal', 'true');
  });

  test('toast container should have aria-live', async ({ appPage }) => {
    await expect(appPage.toastContainer).toHaveAttribute('aria-live', 'polite');
  });
});
