import { test as base, expect } from '@playwright/test';

/**
 * Dialog Handling, Console Monitoring, Browser Contexts, waitForResponse, API Testing
 * Playwright Features: page.on('dialog'), page.on('console'), browser.newContext(),
 *   page.waitForResponse(), page.request (APIRequestContext)
 */

base.describe('Native Dialog Handling @dialog', () => {
  base('should accept native confirm dialog', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Add some todos
    await page.fill('#todo-input', 'Task 1');
    await page.click('#add-todo-btn');
    await page.fill('#todo-input', 'Task 2');
    await page.click('#add-todo-btn');

    // Set up dialog handler BEFORE triggering
    page.on('dialog', async dialog => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toContain('delete ALL tasks');
      await dialog.accept();
    });

    // Click Clear All (triggers native confirm)
    await page.click('#clear-all-btn');

    // All tasks should be cleared
    await expect(page.locator('#stat-total')).toHaveText('0');
  });

  base('should dismiss native confirm dialog', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Keep me');
    await page.click('#add-todo-btn');

    // Dismiss dialog → tasks should remain
    page.on('dialog', async dialog => {
      await dialog.dismiss();
    });

    await page.click('#clear-all-btn');

    // Task should still exist
    await expect(page.locator('#stat-total')).toHaveText('1');
  });
});

base.describe('Console & Error Monitoring @console', () => {
  base('should capture console.log messages', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'log') logs.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();

    // App initialization should log
    expect(logs.some(l => l.includes('[TaskFlow] App initialized'))).toBeTruthy();
  });

  base('should capture console.error messages', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    // Trigger a console.error via evaluate
    await page.goto('/');
    await page.evaluate(() => console.error('Test error message'));

    expect(errors).toContain('Test error message');
  });

  base('should detect page errors (uncaught exceptions)', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');

    // Trigger an uncaught error
    await page.evaluate(() => {
      setTimeout(() => { throw new Error('Intentional test error'); }, 0);
    });

    // Wait a bit for the error to be caught
    await page.waitForTimeout(100);
    expect(pageErrors.some(e => e.includes('Intentional test error'))).toBeTruthy();
  });
});

base.describe('Multiple Browser Contexts @contexts', () => {
  base('should isolate state between contexts', async ({ browser }) => {
    // Context 1: Login as demo user
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();
    await page1.goto('/');
    await page1.fill('#login-email', 'demo@taskflow.com');
    await page1.fill('#login-password', 'demo123');
    await page1.click('#login-btn');
    await expect(page1.locator('#app-section')).toBeVisible();

    // Add todo in context 1
    await page1.fill('#todo-input', 'Context 1 task');
    await page1.click('#add-todo-btn');

    // Context 2: Completely isolated
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();
    await page2.goto('/');

    // Context 2 should be on login page (no shared auth)
    await expect(page2.locator('#auth-section')).toBeVisible();

    // Login in context 2
    await page2.fill('#login-email', 'demo@taskflow.com');
    await page2.fill('#login-password', 'demo123');
    await page2.click('#login-btn');
    await expect(page2.locator('#app-section')).toBeVisible();

    // Context 2 should have NO todos (isolated state)
    await expect(page2.locator('#stat-total')).toHaveText('0');

    // Context 1 should still have its todo
    await expect(page1.locator('#stat-total')).toHaveText('1');

    await context1.close();
    await context2.close();
  });

  base('should run parallel sessions with different users', async ({ browser }) => {
    // Register user in context 1
    const ctx1 = await browser.newContext();
    const page1 = await ctx1.newPage();
    await page1.goto('/');
    await page1.click('#show-register');
    await page1.fill('#register-name', 'User One');
    await page1.fill('#register-email', 'user1@test.com');
    await page1.fill('#register-password', 'pass123');
    await page1.fill('#register-confirm', 'pass123');
    await page1.click('#register-btn');
    await expect(page1.locator('#user-name')).toHaveText('User One');

    // Register different user in context 2
    const ctx2 = await browser.newContext();
    const page2 = await ctx2.newPage();
    await page2.goto('/');
    await page2.click('#show-register');
    await page2.fill('#register-name', 'User Two');
    await page2.fill('#register-email', 'user2@test.com');
    await page2.fill('#register-password', 'pass456');
    await page2.fill('#register-confirm', 'pass456');
    await page2.click('#register-btn');
    await expect(page2.locator('#user-name')).toHaveText('User Two');

    // Both running simultaneously with different identities
    await expect(page1.locator('#user-avatar')).toHaveText('UO');
    await expect(page2.locator('#user-avatar')).toHaveText('UT');

    await ctx1.close();
    await ctx2.close();
  });
});

base.describe('Storage State @storage', () => {
  base('should save and restore localStorage', async ({ browser }) => {
    // Context 1: set theme to light
    const context1 = await browser.newContext();
    const page1 = await context1.newPage();
    await page1.goto('/');
    await page1.fill('#login-email', 'demo@taskflow.com');
    await page1.fill('#login-password', 'demo123');
    await page1.click('#login-btn');
    await expect(page1.locator('#app-section')).toBeVisible();

    await page1.click('#theme-toggle'); // Switch to light

    // Save storage state
    const storageState = await context1.storageState();
    await context1.close();

    // Context 2: restore storage state
    const context2 = await browser.newContext({ storageState });
    const page2 = await context2.newPage();
    await page2.goto('/');

    // Theme should be restored from localStorage
    const theme = await page2.evaluate(() => localStorage.getItem('taskflow-theme'));
    expect(theme).toBe('light');

    await context2.close();
  });
});

base.describe('Wait Mechanisms @wait', () => {
  base('should waitForResponse on resource load', async ({ page }) => {
    // Wait for CSS file to load
    const responsePromise = page.waitForResponse(resp =>
      resp.url().includes('styles.css') && resp.status() === 200
    );

    await page.goto('/');
    const response = await responsePromise;

    expect(response.status()).toBe(200);
    expect(response.url()).toContain('styles.css');
  });

  base('should waitForLoadState', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('#auth-section')).toBeVisible();

    await page.waitForLoadState('networkidle');
    // All resources loaded
    await expect(page.locator('#login-form')).toBeVisible();
  });

  base('should waitForSelector', async ({ page }) => {
    await page.goto('/');

    // Wait for auth section to appear
    await page.waitForSelector('#auth-section', { state: 'visible' });
    await expect(page.locator('#auth-section')).toBeVisible();
  });

  base('should waitForFunction', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');

    // Wait for app section to appear via JavaScript condition
    await page.waitForFunction(() => {
      const el = document.querySelector('#app-section');
      return el && el.style.display !== 'none';
    });

    await expect(page.locator('#app-section')).toBeVisible();
  });
});

base.describe('API Testing (evaluate) @api', () => {
  base('should use simulated API to add todo', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Use the exposed API
    const result = await page.evaluate(() => {
      return (window as any).__taskflowAPI.addTodo('API Task', 'high');
    });

    expect(result.status).toBe(201);
    expect(result.data.text).toBe('API Task');
    expect(result.data.priority).toBe('high');

    // Verify it appeared in the UI
    await expect(page.locator('.todo-text', { hasText: 'API Task' })).toBeVisible();
  });

  base('should get stats via API', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.evaluate(() => {
      (window as any).__taskflowAPI.addTodo('Task 1');
      (window as any).__taskflowAPI.addTodo('Task 2');
    });

    const stats = await page.evaluate(() => {
      return (window as any).__taskflowAPI.getStats();
    });

    expect(stats.status).toBe(200);
    expect(stats.data.total).toBe(2);
    expect(stats.data.active).toBe(2);
    expect(stats.data.completed).toBe(0);
  });

  base('should handle API errors', async ({ page }) => {
    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    // Empty text should fail
    const result = await page.evaluate(() => {
      return (window as any).__taskflowAPI.addTodo('');
    });
    expect(result.status).toBe(400);
    expect(result.error).toBe('Text is required');

    // Delete non-existent
    const deleteResult = await page.evaluate(() => {
      return (window as any).__taskflowAPI.deleteTodo(999);
    });
    expect(deleteResult.status).toBe(404);
  });
});

base.describe('HAR Recording & Replay @har', () => {
  base('should record network traffic to HAR', async ({ browser }) => {
    const context = await browser.newContext({
      recordHar: { path: 'test-results/test.har', mode: 'minimal' },
    });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();

    // Close to save HAR
    await context.close();

    // Verify HAR file was created
    const fs = require('fs');
    expect(fs.existsSync('test-results/test.har')).toBeTruthy();

    const har = JSON.parse(fs.readFileSync('test-results/test.har', 'utf-8'));
    expect(har.log.entries.length).toBeGreaterThan(0);

    // Cleanup
    fs.unlinkSync('test-results/test.har');
  });
});
