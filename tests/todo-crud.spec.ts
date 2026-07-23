import { test, expect, addTodo, waitForToast } from './helpers';

test.describe('Todo CRUD', () => {
  // ── CREATE ──
  test.describe('Create', () => {
    test('should add a new todo with default priority', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Buy groceries');

      await expect(page.locator('.todo-item')).toHaveCount(1);
      await expect(page.locator('.todo-text')).toHaveText('Buy groceries');
      await expect(page.locator('.priority-badge')).toHaveText('medium');
      await waitForToast(page, 'Task added!');
    });

    test('should add a todo with high priority', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Urgent task', 'high');

      await expect(page.locator('.priority-badge')).toHaveText('high');
      await expect(page.locator('.priority-badge')).toHaveClass(/priority-high/);
    });

    test('should add a todo with low priority', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Chill task', 'low');

      await expect(page.locator('.priority-badge')).toHaveText('low');
      await expect(page.locator('.priority-badge')).toHaveClass(/priority-low/);
    });

    test('should clear input after adding todo', async ({ loggedInPage: page }) => {
      await addTodo(page, 'My task');
      await expect(page.locator('#todo-input')).toHaveValue('');
    });

    test('should not add empty todo', async ({ loggedInPage: page }) => {
      await page.click('#add-todo-btn');
      await expect(page.locator('.todo-item')).toHaveCount(0);
    });

    test('should not add whitespace-only todo', async ({ loggedInPage: page }) => {
      await page.fill('#todo-input', '   ');
      await page.click('#add-todo-btn');
      await expect(page.locator('.todo-item')).toHaveCount(0);
    });

    test('should add multiple todos in order (newest first)', async ({ loggedInPage: page }) => {
      await addTodo(page, 'First task');
      await addTodo(page, 'Second task');
      await addTodo(page, 'Third task');

      const texts = page.locator('.todo-text');
      await expect(texts).toHaveCount(3);
      await expect(texts.nth(0)).toHaveText('Third task');
      await expect(texts.nth(1)).toHaveText('Second task');
      await expect(texts.nth(2)).toHaveText('First task');
    });

    test('should escape HTML in todo text', async ({ loggedInPage: page }) => {
      await addTodo(page, '<script>alert("xss")</script>');
      await expect(page.locator('.todo-text')).toHaveText('<script>alert("xss")</script>');
      // Ensure no script was executed
      await expect(page.locator('script', { hasText: 'xss' })).toHaveCount(0);
    });
  });

  // ── READ (Stats & Display) ──
  test.describe('Stats', () => {
    test('should show empty state initially', async ({ loggedInPage: page }) => {
      await expect(page.locator('#empty-state')).toBeVisible();
      await expect(page.locator('#empty-message')).toHaveText('No tasks yet. Add one above!');
      await expect(page.locator('#stat-total')).toHaveText('0');
      await expect(page.locator('#stat-active')).toHaveText('0');
      await expect(page.locator('#stat-completed')).toHaveText('0');
    });

    test('should update stats when adding todos', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Task 1');
      await addTodo(page, 'Task 2');

      await expect(page.locator('#stat-total')).toHaveText('2');
      await expect(page.locator('#stat-active')).toHaveText('2');
      await expect(page.locator('#stat-completed')).toHaveText('0');
    });

    test('should show bulk actions when todos exist', async ({ loggedInPage: page }) => {
      await expect(page.locator('#bulk-actions')).toBeHidden();
      await addTodo(page, 'Task');
      await expect(page.locator('#bulk-actions')).toBeVisible();
    });
  });

  // ── UPDATE (Toggle & Edit) ──
  test.describe('Toggle', () => {
    test('should mark todo as completed', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Complete me');

      await page.click('[data-testid="toggle-1"]');
      await expect(page.locator('.todo-item')).toHaveClass(/completed/);
      await expect(page.locator('.todo-checkbox')).toHaveClass(/checked/);
      await expect(page.locator('#stat-completed')).toHaveText('1');
      await expect(page.locator('#stat-active')).toHaveText('0');
    });

    test('should toggle todo back to active', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Toggle me');

      // Complete
      await page.click('[data-testid="toggle-1"]');
      await expect(page.locator('.todo-item')).toHaveClass(/completed/);

      // Un-complete
      await page.click('[data-testid="toggle-1"]');
      await expect(page.locator('.todo-item')).not.toHaveClass(/completed/);
      await expect(page.locator('#stat-active')).toHaveText('1');
    });
  });

  test.describe('Edit', () => {
    test('should open edit dialog with current values', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Edit me', 'high');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      await expect(page.locator('#edit-dialog')).toBeVisible();
      await expect(page.locator('#edit-input')).toHaveValue('Edit me');
      await expect(page.locator('#edit-priority')).toHaveValue('high');
    });

    test('should save edited todo', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Original text', 'low');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      await page.fill('#edit-input', 'Updated text');
      await page.selectOption('#edit-priority', 'high');
      await page.click('#edit-save');

      await expect(page.locator('#edit-dialog')).toBeHidden();
      await expect(page.locator('.todo-text')).toHaveText('Updated text');
      await expect(page.locator('.priority-badge')).toHaveText('high');
      await waitForToast(page, 'Task updated!');
    });

    test('should not save empty edit', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Cannot empty');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      await page.fill('#edit-input', '');
      await page.click('#edit-save');

      await expect(page.locator('#edit-input-error')).toHaveText('Task name cannot be empty');
      await expect(page.locator('#edit-dialog')).toBeVisible();
    });

    test('should cancel edit dialog', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Keep me');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');
      await page.click('#edit-cancel');

      await expect(page.locator('#edit-dialog')).toBeHidden();
      await expect(page.locator('.todo-text')).toHaveText('Keep me');
    });

    test('should close edit dialog with Escape', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Escape test');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      await page.keyboard.press('Escape');
      await expect(page.locator('#edit-dialog')).toBeHidden();
    });

    test('should save edit with Enter key', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Enter save');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      await page.fill('#edit-input', 'Saved with Enter');
      await page.keyboard.press('Enter');

      await expect(page.locator('#edit-dialog')).toBeHidden();
      await expect(page.locator('.todo-text')).toHaveText('Saved with Enter');
    });

    test('should clear error when typing in edit input', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Error clear test');
      await page.hover('.todo-item');
      await page.click('[data-testid="edit-1"]');

      // Trigger error
      await page.fill('#edit-input', '');
      await page.click('#edit-save');
      await expect(page.locator('#edit-input-error')).toHaveText('Task name cannot be empty');

      // Type to clear error
      await page.fill('#edit-input', 'N');
      await expect(page.locator('#edit-input-error')).toHaveText('');
    });
  });

  // ── DELETE ──
  test.describe('Delete', () => {
    test('should show confirm dialog before deleting', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Delete me');
      await page.hover('.todo-item');
      await page.click('[data-testid="delete-1"]');

      await expect(page.locator('#confirm-dialog')).toBeVisible();
      await expect(page.locator('#confirm-title')).toHaveText('Delete Task');
    });

    test('should delete todo after confirming', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Gone soon');
      await page.hover('.todo-item');
      await page.click('[data-testid="delete-1"]');
      await page.click('#confirm-ok');

      await expect(page.locator('.todo-item')).toHaveCount(0);
      await waitForToast(page, 'Task deleted');
    });

    test('should cancel delete', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Stay alive');
      await page.hover('.todo-item');
      await page.click('[data-testid="delete-1"]');
      await page.click('#confirm-cancel');

      await expect(page.locator('#confirm-dialog')).toBeHidden();
      await expect(page.locator('.todo-item')).toHaveCount(1);
    });

    test('should close confirm dialog with Escape', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Escape test');
      await page.hover('.todo-item');
      await page.click('[data-testid="delete-1"]');

      await page.keyboard.press('Escape');
      await expect(page.locator('#confirm-dialog')).toBeHidden();
      await expect(page.locator('.todo-item')).toHaveCount(1);
    });

    test('should close confirm dialog by clicking overlay', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Overlay test');
      await page.hover('.todo-item');
      await page.click('[data-testid="delete-1"]');

      // Click the overlay (not the card)
      await page.locator('#confirm-dialog').click({ position: { x: 10, y: 10 } });
      await expect(page.locator('#confirm-dialog')).toBeHidden();
    });

    test('should update stats after deleting', async ({ loggedInPage: page }) => {
      await addTodo(page, 'Task 1');
      await addTodo(page, 'Task 2');
      await expect(page.locator('#stat-total')).toHaveText('2');

      await page.hover('.todo-item:first-child');
      await page.click('.todo-item:first-child [aria-label="Delete task"]');
      await page.click('#confirm-ok');

      await expect(page.locator('#stat-total')).toHaveText('1');
    });
  });
});
