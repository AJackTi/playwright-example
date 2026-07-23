import { test, expect, addTodo } from './helpers';

test.describe('Search & Filter', () => {
  test.beforeEach(async ({ loggedInPage: page }) => {
    // Seed with a few todos
    await addTodo(page, 'Buy groceries', 'high');
    await addTodo(page, 'Read a book', 'low');
    await addTodo(page, 'Write code', 'medium');
    // Complete one
    await page.click('[data-testid="toggle-1"]'); // "Buy groceries" completed
  });

  // ── SEARCH ──
  test.describe('Search', () => {
    test('should filter todos by search text', async ({ loggedInPage: page }) => {
      await page.fill('#search-input', 'book');

      await expect(page.locator('.todo-item')).toHaveCount(1);
      await expect(page.locator('.todo-text')).toHaveText('Read a book');
    });

    test('should be case-insensitive', async ({ loggedInPage: page }) => {
      await page.fill('#search-input', 'BUY');
      await expect(page.locator('.todo-item')).toHaveCount(1);
      await expect(page.locator('.todo-text')).toHaveText('Buy groceries');
    });

    test('should show clear button when searching', async ({ loggedInPage: page }) => {
      await expect(page.locator('#clear-search')).toBeHidden();
      await page.fill('#search-input', 'test');
      await expect(page.locator('#clear-search')).toBeVisible();
    });

    test('should clear search and show all todos', async ({ loggedInPage: page }) => {
      await page.fill('#search-input', 'book');
      await expect(page.locator('.todo-item')).toHaveCount(1);

      await page.click('#clear-search');
      await expect(page.locator('#search-input')).toHaveValue('');
      await expect(page.locator('.todo-item')).toHaveCount(3);
    });

    test('should show empty state for no search results', async ({ loggedInPage: page }) => {
      await page.fill('#search-input', 'nonexistent-xyz');

      await expect(page.locator('#empty-state')).toBeVisible();
      await expect(page.locator('#empty-message')).toContainText('No tasks matching');
    });

    test('should update results as user types (live search)', async ({ loggedInPage: page }) => {
      await page.fill('#search-input', 'W');
      await expect(page.locator('.todo-item')).toHaveCount(1); // "Write code"

      await page.fill('#search-input', 'Wr');
      await expect(page.locator('.todo-item')).toHaveCount(1);

      await page.fill('#search-input', '');
      await expect(page.locator('.todo-item')).toHaveCount(3);
    });
  });

  // ── FILTERS ──
  test.describe('Filters', () => {
    test('should show all todos by default', async ({ loggedInPage: page }) => {
      await expect(page.locator('.todo-item')).toHaveCount(3);
      await expect(page.locator('#filter-all')).toHaveClass(/active/);
    });

    test('should filter active todos', async ({ loggedInPage: page }) => {
      await page.click('#filter-active');

      await expect(page.locator('#filter-active')).toHaveClass(/active/);
      await expect(page.locator('#filter-all')).not.toHaveClass(/active/);
      await expect(page.locator('.todo-item')).toHaveCount(2); // 2 active
      // Completed todo should not appear
      await expect(page.locator('.todo-text', { hasText: 'Buy groceries' })).toHaveCount(0);
    });

    test('should filter completed todos', async ({ loggedInPage: page }) => {
      await page.click('#filter-completed');

      await expect(page.locator('#filter-completed')).toHaveClass(/active/);
      await expect(page.locator('.todo-item')).toHaveCount(1);
      await expect(page.locator('.todo-text')).toHaveText('Buy groceries');
    });

    test('should show empty state when no active todos exist', async ({ loggedInPage: page }) => {
      // Complete all
      await page.click('[data-testid="toggle-2"]');
      await page.click('[data-testid="toggle-3"]');

      await page.click('#filter-active');
      await expect(page.locator('#empty-state')).toBeVisible();
      await expect(page.locator('#empty-message')).toHaveText('No active tasks. Great job!');
    });

    test('should show empty state when no completed todos exist', async ({ loggedInPage: page }) => {
      // Un-complete the one completed todo
      await page.click('[data-testid="toggle-1"]');

      await page.click('#filter-completed');
      await expect(page.locator('#empty-state')).toBeVisible();
      await expect(page.locator('#empty-message')).toHaveText('No completed tasks yet.');
    });

    test('should switch between filters correctly', async ({ loggedInPage: page }) => {
      // Active
      await page.click('#filter-active');
      await expect(page.locator('.todo-item')).toHaveCount(2);

      // Completed
      await page.click('#filter-completed');
      await expect(page.locator('.todo-item')).toHaveCount(1);

      // All
      await page.click('#filter-all');
      await expect(page.locator('.todo-item')).toHaveCount(3);
    });

    test('should combine search with filter', async ({ loggedInPage: page }) => {
      // Filter active + search for "code"
      await page.click('#filter-active');
      await page.fill('#search-input', 'code');

      await expect(page.locator('.todo-item')).toHaveCount(1);
      await expect(page.locator('.todo-text')).toHaveText('Write code');
    });

    test('search + filter should show empty when no match', async ({ loggedInPage: page }) => {
      await page.click('#filter-completed');
      await page.fill('#search-input', 'code'); // "Write code" is active, not completed

      await expect(page.locator('#empty-state')).toBeVisible();
    });
  });
});
