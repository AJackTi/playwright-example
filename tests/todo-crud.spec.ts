import { test, expect } from './helpers';

test.describe('Todo CRUD', () => {
  // ── CREATE ──
  test.describe('Create', () => {
    test('should add a new todo with default priority', async ({ appPage }) => {
      await appPage.addTodo('Buy groceries');

      await appPage.expectTodoCount(1);
      await expect(appPage.getTodoText(0)).toHaveText('Buy groceries');
      await expect(appPage.getTodoPriority(0)).toHaveText('medium');
      await appPage.expectToast('Task added!');
    });

    test('should add a todo with high priority', async ({ appPage }) => {
      await appPage.addTodo('Urgent task', 'high');

      await expect(appPage.getTodoPriority(0)).toHaveText('high');
      await expect(appPage.getTodoPriority(0)).toHaveClass(/priority-high/);
    });

    test('should add a todo with low priority', async ({ appPage }) => {
      await appPage.addTodo('Chill task', 'low');

      await expect(appPage.getTodoPriority(0)).toHaveText('low');
      await expect(appPage.getTodoPriority(0)).toHaveClass(/priority-low/);
    });

    test('should clear input after adding todo', async ({ appPage }) => {
      await appPage.addTodo('My task');
      await expect(appPage.todoInput).toHaveValue('');
    });

    test('should not add empty todo', async ({ appPage }) => {
      await appPage.addTodoBtn.click();
      await appPage.expectTodoCount(0);
    });

    test('should not add whitespace-only todo', async ({ appPage }) => {
      await appPage.todoInput.fill('   ');
      await appPage.addTodoBtn.click();
      await appPage.expectTodoCount(0);
    });

    test('should add multiple todos in order (newest first)', async ({ appPage }) => {
      await appPage.addTodo('First task');
      await appPage.addTodo('Second task');
      await appPage.addTodo('Third task');

      await appPage.expectTodoCount(3);
      await expect(appPage.getTodoText(0)).toHaveText('Third task');
      await expect(appPage.getTodoText(1)).toHaveText('Second task');
      await expect(appPage.getTodoText(2)).toHaveText('First task');
    });

    test('should escape HTML in todo text', async ({ appPage }) => {
      await appPage.addTodo('<script>alert("xss")</script>');
      await expect(appPage.getTodoText(0)).toHaveText('<script>alert("xss")</script>');
    });
  });

  // ── READ (Stats & Display) ──
  test.describe('Stats', () => {
    test('should show empty state initially', async ({ appPage }) => {
      await expect(appPage.emptyState).toBeVisible();
      await expect(appPage.emptyMessage).toHaveText('No tasks yet. Add one above!');
      await appPage.expectStats(0, 0, 0);
    });

    test('should update stats when adding todos', async ({ appPage }) => {
      await appPage.addTodo('Task 1');
      await appPage.addTodo('Task 2');
      await appPage.expectStats(2, 2, 0);
    });

    test('should show bulk actions when todos exist', async ({ appPage }) => {
      await expect(appPage.bulkActions).toBeHidden();
      await appPage.addTodo('Task');
      await expect(appPage.bulkActions).toBeVisible();
    });
  });

  // ── UPDATE (Toggle & Edit) ──
  test.describe('Toggle', () => {
    test('should mark todo as completed', async ({ appPage }) => {
      await appPage.addTodo('Complete me');
      await appPage.toggleTodo(1);

      await expect(appPage.todoItems.first()).toHaveClass(/completed/);
      await appPage.expectStats(1, 0, 1);
    });

    test('should toggle todo back to active', async ({ appPage }) => {
      await appPage.addTodo('Toggle me');
      await appPage.toggleTodo(1);
      await appPage.toggleTodo(1);

      await expect(appPage.todoItems.first()).not.toHaveClass(/completed/);
      await appPage.expectStats(1, 1, 0);
    });
  });

  test.describe('Edit', () => {
    test('should open edit dialog with current values', async ({ appPage }) => {
      await appPage.addTodo('Edit me', 'high');
      await appPage.editTodo(1);

      await expect(appPage.editDialog).toBeVisible();
      await expect(appPage.editInput).toHaveValue('Edit me');
      await expect(appPage.editPriority).toHaveValue('high');
    });

    test('should save edited todo', async ({ appPage }) => {
      await appPage.addTodo('Original text', 'low');
      await appPage.editTodo(1);
      await appPage.saveEdit('Updated text', 'high');

      await expect(appPage.editDialog).toBeHidden();
      await expect(appPage.getTodoText(0)).toHaveText('Updated text');
      await expect(appPage.getTodoPriority(0)).toHaveText('high');
      await appPage.expectToast('Task updated!');
    });

    test('should not save empty edit', async ({ appPage }) => {
      await appPage.addTodo('Cannot empty');
      await appPage.editTodo(1);

      await appPage.editInput.fill('');
      await appPage.editSave.click();

      await expect(appPage.editInputError).toHaveText('Task name cannot be empty');
      await expect(appPage.editDialog).toBeVisible();
    });

    test('should cancel edit dialog', async ({ appPage }) => {
      await appPage.addTodo('Keep me');
      await appPage.editTodo(1);
      await appPage.editCancel.click();

      await expect(appPage.editDialog).toBeHidden();
      await expect(appPage.getTodoText(0)).toHaveText('Keep me');
    });

    test('should close edit dialog with Escape', async ({ appPage }) => {
      await appPage.addTodo('Escape test');
      await appPage.editTodo(1);

      await appPage.page.keyboard.press('Escape');
      await expect(appPage.editDialog).toBeHidden();
    });

    test('should save edit with Enter key', async ({ appPage }) => {
      await appPage.addTodo('Enter save');
      await appPage.editTodo(1);

      await appPage.editInput.fill('Saved with Enter');
      await appPage.page.keyboard.press('Enter');

      await expect(appPage.editDialog).toBeHidden();
      await expect(appPage.getTodoText(0)).toHaveText('Saved with Enter');
    });

    test('should clear error when typing in edit input', async ({ appPage }) => {
      await appPage.addTodo('Error clear test');
      await appPage.editTodo(1);

      await appPage.editInput.fill('');
      await appPage.editSave.click();
      await expect(appPage.editInputError).toHaveText('Task name cannot be empty');

      await appPage.editInput.fill('N');
      await expect(appPage.editInputError).toHaveText('');
    });
  });

  // ── DELETE ──
  test.describe('Delete', () => {
    test('should show confirm dialog before deleting', async ({ appPage }) => {
      await appPage.addTodo('Delete me');
      await appPage.deleteTodo(1);

      await expect(appPage.confirmDialog).toBeVisible();
      await expect(appPage.confirmTitle).toHaveText('Delete Task');
    });

    test('should delete todo after confirming', async ({ appPage }) => {
      await appPage.addTodo('Gone soon');
      await appPage.deleteTodo(1);
      await appPage.confirmOk.click();

      await appPage.expectTodoCount(0);
      await appPage.expectToast('Task deleted');
    });

    test('should cancel delete', async ({ appPage }) => {
      await appPage.addTodo('Stay alive');
      await appPage.deleteTodo(1);
      await appPage.confirmCancel.click();

      await expect(appPage.confirmDialog).toBeHidden();
      await appPage.expectTodoCount(1);
    });

    test('should close confirm dialog with Escape', async ({ appPage }) => {
      await appPage.addTodo('Escape test');
      await appPage.deleteTodo(1);

      await appPage.page.keyboard.press('Escape');
      await expect(appPage.confirmDialog).toBeHidden();
      await appPage.expectTodoCount(1);
    });

    test('should close confirm dialog by clicking overlay', async ({ appPage }) => {
      await appPage.addTodo('Overlay test');
      await appPage.deleteTodo(1);

      await appPage.confirmDialog.click({ position: { x: 10, y: 10 } });
      await expect(appPage.confirmDialog).toBeHidden();
    });

    test('should update stats after deleting', async ({ appPage }) => {
      await appPage.addTodo('Task 1');
      await appPage.addTodo('Task 2');
      await appPage.expectStats(2, 2, 0);

      await appPage.deleteTodo(2); // "Task 2" (newest = id 2)
      await appPage.confirmOk.click();

      await appPage.expectStats(1, 1, 0);
    });
  });
});
