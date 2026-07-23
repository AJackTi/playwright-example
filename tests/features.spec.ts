import { test, expect } from './helpers';

/**
 * Navigation, Theme Toggle, Data Table, Drag & Drop Tests
 * Playwright Features: locator.dragTo(), data-driven navigation, theme persistence
 */
test.describe('Navigation @navigation', () => {
  test('should navigate between pages via sidebar', async ({ appPage }) => {
    const pages = ['table', 'timer', 'profile', 'contact', 'help', 'dashboard'];
    for (const page of pages) {
      await appPage.page.click(`[data-page="${page}"]`);
      await expect(appPage.page.locator(`#page-${page}`)).toBeVisible();
      await expect(appPage.page.locator(`[data-page="${page}"]`)).toHaveClass(/active/);
    }
  });

  test('should toggle sidebar', async ({ appPage }) => {
    const sidebar = appPage.page.locator('#sidebar');
    await expect(sidebar).toBeVisible();

    await appPage.page.click('#sidebar-toggle');
    await expect(sidebar).toHaveClass(/collapsed/);

    await appPage.page.click('#sidebar-toggle');
    await expect(sidebar).not.toHaveClass(/collapsed/);
  });
});

test.describe('Theme Toggle @theme', () => {
  test('should toggle between dark and light theme', async ({ appPage }) => {
    // Default is dark
    let theme = await appPage.page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');

    // Toggle to light
    await appPage.page.click('#theme-toggle');
    theme = await appPage.page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('light');

    // Sun icon hidden, moon icon shown
    await expect(appPage.page.locator('.theme-icon-sun')).toBeHidden();
    await expect(appPage.page.locator('.theme-icon-moon')).toBeVisible();

    // Toggle back
    await appPage.page.click('#theme-toggle');
    theme = await appPage.page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');
  });

  test('should persist theme in localStorage', async ({ appPage }) => {
    await appPage.page.click('#theme-toggle'); // to light

    const stored = await appPage.page.evaluate(() => localStorage.getItem('taskflow-theme'));
    expect(stored).toBe('light');
  });
});

test.describe('Data Table @table', () => {
  test.beforeEach(async ({ appPage }) => {
    await appPage.addTodo('Alpha task', 'low');
    await appPage.addTodo('Beta task', 'high');
    await appPage.addTodo('Charlie task', 'medium');
    await appPage.page.click('#nav-table');
  });

  test('should display todos in table format', async ({ appPage }) => {
    const rows = appPage.page.locator('#table-body tr');
    await expect(rows).toHaveCount(3);
  });

  test('should sort by name ascending', async ({ appPage }) => {
    await appPage.page.click('#sort-name');

    const firstRow = appPage.page.locator('#table-body tr:first-child td:first-child');
    await expect(firstRow).toHaveText('Alpha task');
  });

  test('should sort by name descending', async ({ appPage }) => {
    await appPage.page.click('#sort-name'); // asc
    await appPage.page.click('#sort-name'); // desc

    const firstRow = appPage.page.locator('#table-body tr:first-child td:first-child');
    await expect(firstRow).toHaveText('Charlie task');
  });

  test('should sort by priority', async ({ appPage }) => {
    await appPage.page.click('#sort-priority'); // asc

    const firstBadge = appPage.page.locator('#table-body tr:first-child .priority-badge');
    await expect(firstBadge).toHaveText('low');
  });

  test('should paginate when more than 5 items', async ({ appPage }) => {
    // Go back and add more todos
    await appPage.page.click('#nav-dashboard');
    await appPage.addTodo('Delta task', 'low');
    await appPage.addTodo('Echo task', 'high');
    await appPage.addTodo('Foxtrot task', 'medium');

    await appPage.page.click('#nav-table');

    // Should show 5 items on page 1
    await expect(appPage.page.locator('#table-body tr')).toHaveCount(5);
    await expect(appPage.page.locator('#page-info')).toHaveText('Page 1 of 2');
    await expect(appPage.page.locator('#page-prev')).toBeDisabled();
    await expect(appPage.page.locator('#page-next')).toBeEnabled();

    // Go to page 2
    await appPage.page.click('#page-next');
    await expect(appPage.page.locator('#page-info')).toHaveText('Page 2 of 2');
    await expect(appPage.page.locator('#table-body tr')).toHaveCount(1);
    await expect(appPage.page.locator('#page-next')).toBeDisabled();
    await expect(appPage.page.locator('#page-prev')).toBeEnabled();
  });

  test('should show active/completed status', async ({ appPage }) => {
    await appPage.page.click('#nav-dashboard');
    await appPage.toggleTodo(1);
    await appPage.page.click('#nav-table');

    await expect(appPage.page.locator('.status-completed')).toHaveCount(1);
    await expect(appPage.page.locator('.status-active')).toHaveCount(2);
  });
});

test.describe('Drag & Drop @dragdrop', () => {
  test('todo items should be draggable', async ({ appPage }) => {
    await appPage.addTodo('First');
    await appPage.addTodo('Second');

    const items = appPage.todoItems;
    await expect(items.first()).toHaveAttribute('draggable', 'true');
  });

  test('should have drag handles on todos', async ({ appPage }) => {
    await appPage.addTodo('Draggable task');
    await expect(appPage.page.locator('.drag-handle')).toBeVisible();
  });
});

test.describe('Contact Form @contact', () => {
  test('should validate all contact form fields', async ({ appPage }) => {
    await appPage.page.click('#nav-contact');
    await appPage.page.click('#contact-submit');

    await expect(appPage.page.locator('#contact-name-error')).toContainText('Name is required');
    await expect(appPage.page.locator('#contact-email-error')).toContainText('Email is required');
    await expect(appPage.page.locator('#contact-subject-error')).toContainText('select a subject');
    await expect(appPage.page.locator('#contact-message-error')).toContainText('at least 10 characters');
    await expect(appPage.page.locator('#contact-agree-error')).toContainText('agree to the terms');
  });

  test('should submit valid contact form', async ({ appPage }) => {
    await appPage.page.click('#nav-contact');
    await appPage.page.fill('#contact-name', 'Test User');
    await appPage.page.fill('#contact-email', 'test@test.com');
    await appPage.page.selectOption('#contact-subject', 'feature');
    await appPage.page.fill('#contact-message', 'This is a detailed feedback message for testing.');
    await appPage.page.check('#contact-agree');
    await appPage.page.click('#contact-submit');

    await appPage.expectToast('Feedback sent!');
  });

  test('should update rating display', async ({ appPage }) => {
    await appPage.page.click('#nav-contact');
    await appPage.page.fill('#contact-rating', '8');
    await expect(appPage.page.locator('#rating-value')).toHaveText('8');
  });
});

test.describe('Profile Page @profile', () => {
  test('should update profile name', async ({ appPage }) => {
    await appPage.page.click('#nav-profile');
    await appPage.page.fill('#profile-name', 'Updated Name');
    await appPage.page.click('#profile-save');

    await expect(appPage.page.locator('#user-name')).toHaveText('Updated Name');
    await appPage.expectToast('Profile updated!');
  });

  test('should track bio character count', async ({ appPage }) => {
    await appPage.page.click('#nav-profile');
    await appPage.page.fill('#profile-bio', 'Hello world');
    await expect(appPage.page.locator('#bio-char-count')).toHaveText('11 / 300');
  });
});
