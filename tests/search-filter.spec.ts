import { test, expect } from './helpers';

test.describe('Search & Filter', () => {
  test.beforeEach(async ({ appPage }) => {
    await appPage.addTodo('Buy groceries', 'high');
    await appPage.addTodo('Read a book', 'low');
    await appPage.addTodo('Write code', 'medium');
    await appPage.toggleTodo(1); // "Buy groceries" completed
  });

  // ── SEARCH ──
  test.describe('Search', () => {
    test('should filter todos by search text', async ({ appPage }) => {
      await appPage.search('book');

      await appPage.expectTodoCount(1);
      await expect(appPage.getTodoText(0)).toHaveText('Read a book');
    });

    test('should be case-insensitive', async ({ appPage }) => {
      await appPage.search('BUY');
      await appPage.expectTodoCount(1);
      await expect(appPage.getTodoText(0)).toHaveText('Buy groceries');
    });

    test('should show clear button when searching', async ({ appPage }) => {
      await expect(appPage.clearSearchBtn).toBeHidden();
      await appPage.search('test');
      await expect(appPage.clearSearchBtn).toBeVisible();
    });

    test('should clear search and show all todos', async ({ appPage }) => {
      await appPage.search('book');
      await appPage.expectTodoCount(1);

      await appPage.clearSearch();
      await expect(appPage.searchInput).toHaveValue('');
      await appPage.expectTodoCount(3);
    });

    test('should show empty state for no search results', async ({ appPage }) => {
      await appPage.search('nonexistent-xyz');

      await expect(appPage.emptyState).toBeVisible();
      await expect(appPage.emptyMessage).toContainText('No tasks matching');
    });

    test('should update results as user types (live search)', async ({ appPage }) => {
      await appPage.search('W');
      await appPage.expectTodoCount(1); // "Write code"

      await appPage.search('Wr');
      await appPage.expectTodoCount(1);

      await appPage.search('');
      await appPage.expectTodoCount(3);
    });
  });

  // ── FILTERS ──
  test.describe('Filters', () => {
    test('should show all todos by default', async ({ appPage }) => {
      await appPage.expectTodoCount(3);
      await expect(appPage.filterAll).toHaveClass(/active/);
    });

    test('should filter active todos', async ({ appPage }) => {
      await appPage.filterBy('active');

      await expect(appPage.filterActive).toHaveClass(/active/);
      await expect(appPage.filterAll).not.toHaveClass(/active/);
      await appPage.expectTodoCount(2);
    });

    test('should filter completed todos', async ({ appPage }) => {
      await appPage.filterBy('completed');

      await expect(appPage.filterCompleted).toHaveClass(/active/);
      await appPage.expectTodoCount(1);
      await expect(appPage.getTodoText(0)).toHaveText('Buy groceries');
    });

    test('should show empty state when no active todos exist', async ({ appPage }) => {
      await appPage.toggleTodo(2);
      await appPage.toggleTodo(3);

      await appPage.filterBy('active');
      await expect(appPage.emptyState).toBeVisible();
      await expect(appPage.emptyMessage).toHaveText('No active tasks. Great job!');
    });

    test('should show empty state when no completed todos exist', async ({ appPage }) => {
      await appPage.toggleTodo(1); // un-complete

      await appPage.filterBy('completed');
      await expect(appPage.emptyState).toBeVisible();
      await expect(appPage.emptyMessage).toHaveText('No completed tasks yet.');
    });

    test('should switch between filters correctly', async ({ appPage }) => {
      await appPage.filterBy('active');
      await appPage.expectTodoCount(2);

      await appPage.filterBy('completed');
      await appPage.expectTodoCount(1);

      await appPage.filterBy('all');
      await appPage.expectTodoCount(3);
    });

    test('should combine search with filter', async ({ appPage }) => {
      await appPage.filterBy('active');
      await appPage.search('code');

      await appPage.expectTodoCount(1);
      await expect(appPage.getTodoText(0)).toHaveText('Write code');
    });

    test('search + filter should show empty when no match', async ({ appPage }) => {
      await appPage.filterBy('completed');
      await appPage.search('code');

      await expect(appPage.emptyState).toBeVisible();
    });
  });
});
