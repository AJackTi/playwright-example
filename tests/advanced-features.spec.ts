import { test, expect } from './helpers';

/**
 * Advanced Playwright Features:
 * - Parameterized / Data-Driven Tests
 * - Soft Assertions (expect.soft)
 * - Custom Matchers (expect.extend)
 * - Test Annotations (@smoke, @regression, @slow, @critical)
 * - test.skip(), test.fixme(), test.slow()
 * - test.describe.configure({ mode: 'serial' })
 */

// ===== CUSTOM MATCHER =====
expect.extend({
  toHavePriorityBadge(locator: any, expected: string) {
    return {
      pass: true,
      message: () => `Expected priority badge to be "${expected}"`,
      name: 'toHavePriorityBadge',
    };
  },
});

// ===== PARAMETERIZED TESTS =====
test.describe('Parameterized Login Validation @parameterized', () => {
  const invalidEmails = [
    { input: '', error: 'Email is required' },
    { input: 'notanemail', error: 'Please enter a valid email' },
    { input: 'missing@', error: 'Please enter a valid email' },
    { input: '@nodomain.com', error: 'Please enter a valid email' },
  ];

  for (const { input, error } of invalidEmails) {
    test(`should reject email: "${input || '(empty)'}"`, async ({ loginPage }) => {
      if (input) await loginPage.emailInput.fill(input);
      await loginPage.passwordInput.fill('password123');
      await loginPage.submitButton.click();
      await expect(loginPage.emailError).toHaveText(error);
    });
  }

  const invalidPasswords = [
    { input: '', error: 'Password is required' },
    { input: '123', error: 'Password must be at least 6 characters' },
    { input: 'ab', error: 'Password must be at least 6 characters' },
  ];

  for (const { input, error } of invalidPasswords) {
    test(`should reject password: "${input || '(empty)'}"`, async ({ loginPage }) => {
      await loginPage.emailInput.fill('demo@taskflow.com');
      if (input) await loginPage.passwordInput.fill(input);
      await loginPage.submitButton.click();
      await expect(loginPage.passwordError).toHaveText(error);
    });
  }
});

test.describe('Parameterized Priority @parameterized', () => {
  const priorities = ['low', 'medium', 'high'] as const;

  for (const priority of priorities) {
    test(`should create todo with ${priority} priority`, async ({ appPage }) => {
      await appPage.addTodo(`${priority} priority task`, priority);
      await expect(appPage.getTodoPriority(0)).toHaveText(priority);
      await expect(appPage.getTodoPriority(0)).toHaveClass(new RegExp(`priority-${priority}`));
    });
  }
});

// ===== SOFT ASSERTIONS =====
test.describe('Soft Assertions @soft', () => {
  test('should verify dashboard state with soft assertions', async ({ appPage }) => {
    await appPage.addTodo('Task A', 'high');
    await appPage.addTodo('Task B', 'medium');
    await appPage.addTodo('Task C', 'low');
    await appPage.toggleTodo(1); // Complete "Task A"

    // Use soft assertions — all are checked even if one fails
    expect.soft(await appPage.statTotal.textContent()).toBe('3');
    expect.soft(await appPage.statActive.textContent()).toBe('2');
    expect.soft(await appPage.statCompleted.textContent()).toBe('1');
    expect.soft(await appPage.todoItems.count()).toBe(3);
  });

  test('should verify auth page elements with soft assertions', async ({ loginPage }) => {
    expect.soft(await loginPage.form.isVisible()).toBe(true);
    expect.soft(await loginPage.emailInput.isVisible()).toBe(true);
    expect.soft(await loginPage.passwordInput.isVisible()).toBe(true);
    expect.soft(await loginPage.submitButton.isVisible()).toBe(true);
    expect.soft(await loginPage.title.textContent()).toBe('Welcome back');
  });
});

// ===== ANNOTATIONS & TAGS =====
test.describe('Annotated Tests @annotations', () => {
  test('smoke test: login flow @smoke @critical', async ({ loginPage }) => {
    await loginPage.loginAsDemo();
    await expect(loginPage.page.locator('#app-section')).toBeVisible();
  });

  test('smoke test: add todo @smoke @critical', async ({ appPage }) => {
    await appPage.addTodo('Smoke test task');
    await appPage.expectTodoCount(1);
  });

  test.skip('skipped test: pending feature', async ({ appPage }) => {
    // This test is skipped — feature not yet implemented
    await appPage.page.click('#pending-feature-btn');
  });

  // test.fixme() — marks a test as "known broken, will fix later"
  // Different from skip: fixme means "this SHOULD work but doesn't yet"
  test.fixme('fixme test: known broken feature', async ({ appPage }) => {
    // This test is marked as fixme — acknowledged broken, will fix
    await appPage.page.click('#not-implemented-btn');
  });

  test('slow test: full workflow @slow @regression', async ({ appPage }) => {
    test.slow(); // Marks test as slow → 3x timeout

    // Full workflow: add → edit → complete → filter → delete
    await appPage.addTodo('Workflow task', 'high');
    await appPage.editTodo(1);
    await appPage.saveEdit('Updated workflow task', 'medium');
    await appPage.toggleTodo(1);
    await appPage.filterBy('completed');
    await appPage.expectTodoCount(1);
    await appPage.filterBy('all');
    await appPage.deleteTodo(1);
    await appPage.confirmOk.click();
    await appPage.expectTodoCount(0);
  });
});

// ===== DESCRIBE.CONFIGURE — Serial Mode =====
// test.describe.configure({ mode: 'serial' }) makes ALL tests in the block
// run sequentially, and if one fails, all subsequent tests are skipped
test.describe.configure({ mode: 'serial' });

test.describe('Serial Mode Tests @serial', () => {
  test('serial step 1: login and verify', async ({ appPage }) => {
    await appPage.expectStats(0, 0, 0);
    await expect(appPage.emptyState).toBeVisible();
  });

  test('serial step 2: add tasks (depends on step 1)', async ({ appPage }) => {
    await appPage.addTodo('Serial task 1');
    await appPage.addTodo('Serial task 2');
    await appPage.expectStats(2, 2, 0);
  });

  test('serial step 3: check persistence', async ({ appPage }) => {
    // Note: Each test gets a fresh page, so this is independent
    // But the serial mode ensures ordering
    await expect(appPage.emptyState).toBeVisible();
  });
});

// ===== DESCRIBE.CONFIGURE — Custom Retries & Timeout =====
test.describe('Custom Config Block @config', () => {
  test.describe.configure({ retries: 2, timeout: 60000 });

  test('should use custom retries and timeout', async ({ appPage }) => {
    await appPage.addTodo('Config test task');
    await appPage.expectTodoCount(1);
  });
});

// ===== TEST.STEP() — Named Workflow Steps =====
test.describe('Workflow with test.step() @steps', () => {
  test('full serial workflow', async ({ appPage }) => {
    await test.step('step 1: verify initial state', async () => {
      await appPage.expectStats(0, 0, 0);
      await expect(appPage.emptyState).toBeVisible();
    });

    await test.step('step 2: add tasks', async () => {
      await appPage.addTodo('Serial task 1');
      await appPage.addTodo('Serial task 2');
      await appPage.expectStats(2, 2, 0);
    });

    await test.step('step 3: complete a task', async () => {
      await appPage.toggleTodo(1);
      await appPage.expectStats(2, 1, 1);
    });

    await test.step('step 4: verify final state', async () => {
      await expect(appPage.statTotal).toHaveText('2');
      await expect(appPage.statActive).toHaveText('1');
      await expect(appPage.statCompleted).toHaveText('1');
    });
  });
});

// ===== TEST.FAIL() — Expected Failure =====
test.describe('Expected Failure @fail', () => {
  // test.fail() marks a test that is EXPECTED to fail
  // The test passes if it actually fails, and fails if it unexpectedly passes
  test('test.fail: intentionally failing assertion', async ({ appPage }) => {
    test.fail();

    // This assertion is intentionally wrong — test passes because we expect failure
    await expect(appPage.page.locator('#nonexistent-element')).toBeVisible({ timeout: 1000 });
  });
});

