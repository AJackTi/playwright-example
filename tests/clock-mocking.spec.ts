import { test as base, expect } from '@playwright/test';

/**
 * Clock Mocking Tests
 * Playwright Features: page.clock.install(), page.clock.runFor(), page.clock.setFixedTime()
 */
const test = base;

// Helper: login and navigate to timer page
async function loginAndGoToTimer(page: any) {
  await page.goto('/');
  await page.fill('#login-email', 'demo@taskflow.com');
  await page.fill('#login-password', 'demo123');
  await page.click('#login-btn');
  await expect(page.locator('#app-section')).toBeVisible();
  await page.click('#nav-timer');
}

test.describe('Clock Mocking @clock', () => {
  test('should display correct timer value initially', async ({ page }) => {
    await loginAndGoToTimer(page);

    await expect(page.locator('#timer-minutes')).toHaveText('25');
    await expect(page.locator('#timer-seconds')).toHaveText('00');
  });

  test('should change timer preset', async ({ page }) => {
    await loginAndGoToTimer(page);

    await page.click('#preset-5');
    await expect(page.locator('#timer-minutes')).toHaveText('05');
    await expect(page.locator('#timer-seconds')).toHaveText('00');
    await expect(page.locator('#preset-5')).toHaveClass(/active/);
  });

  test('should countdown when started with mocked clock', async ({ page }) => {
    // Install fake timers BEFORE page loads
    await page.clock.install();
    await loginAndGoToTimer(page);

    await page.click('#preset-1'); // 1 minute = 60 seconds
    await page.click('#timer-start');

    // Verify start button hidden, pause shown
    await expect(page.locator('#timer-start')).toBeHidden();
    await expect(page.locator('#timer-pause')).toBeVisible();

    // Advance time using runFor — fires all timers in the process
    await page.clock.runFor(10000);

    // Timer should have counted down (verify it decreased)
    const seconds = await page.locator('#timer-seconds').textContent();
    const mins = await page.locator('#timer-minutes').textContent();
    const remaining = parseInt(mins!) * 60 + parseInt(seconds!);
    expect(remaining).toBeLessThan(60);
    expect(remaining).toBeGreaterThan(40);
  });

  test('should show times up notification when timer ends', async ({ page }) => {
    await page.clock.install();
    await loginAndGoToTimer(page);

    await page.click('#preset-1');
    await page.click('#timer-start');

    // Run past the entire timer duration — fire all 60+ intervals
    for (let i = 0; i < 65; i++) {
      await page.clock.runFor(1000);
    }

    await expect(page.locator('.toast', { hasText: "Time's up" })).toBeVisible();
  });

  test('should pause and resume timer', async ({ page }) => {
    await page.clock.install();
    await loginAndGoToTimer(page);

    await page.click('#preset-1');
    await page.click('#timer-start');

    // Advance 5 seconds
    for (let i = 0; i < 5; i++) {
      await page.clock.runFor(1000);
    }

    const secondsBeforePause = await page.locator('#timer-seconds').textContent();

    // Pause
    await page.click('#timer-pause');
    await expect(page.locator('#timer-start')).toBeVisible();

    // Advance more — should NOT change since paused (clearInterval called)
    await page.clock.runFor(5000);

    const secondsAfterPause = await page.locator('#timer-seconds').textContent();
    expect(secondsAfterPause).toBe(secondsBeforePause);
  });

  test('should reset timer', async ({ page }) => {
    await page.clock.install();
    await loginAndGoToTimer(page);

    await page.click('#preset-1');
    await page.click('#timer-start');

    // Advance some time
    for (let i = 0; i < 5; i++) {
      await page.clock.runFor(1000);
    }

    // Verify timer has moved
    const secBefore = await page.locator('#timer-seconds').textContent();
    expect(parseInt(secBefore!)).toBeLessThan(60);

    // Reset
    await page.click('#timer-reset');
    await expect(page.locator('#timer-minutes')).toHaveText('01');
    await expect(page.locator('#timer-seconds')).toHaveText('00');
  });

  test('should use fixed time for consistent date display', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-07-23T12:00:00Z'));

    await page.goto('/');
    await page.fill('#login-email', 'demo@taskflow.com');
    await page.fill('#login-password', 'demo123');
    await page.click('#login-btn');
    await expect(page.locator('#app-section')).toBeVisible();

    await page.fill('#todo-input', 'Fixed time task');
    await page.click('#add-todo-btn');

    await expect(page.locator('.todo-date')).toHaveText('Just now');
  });
});
