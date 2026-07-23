import { test, expect } from './helpers';

/**
 * Iframe Interaction Tests
 * Playwright Features: page.frameLocator(), frame.locator()
 */
test.describe('Iframe @iframe', () => {
  test('should interact with content inside iframe', async ({ appPage }) => {
    // Navigate to help page
    await appPage.page.click('#nav-help');

    // Get frame locator
    const frame = appPage.page.frameLocator('#help-iframe');

    // Verify help page content loaded inside iframe
    await expect(frame.locator('h1')).toHaveText('TaskFlow Help Center');
  });

  test('should search within iframe', async ({ appPage }) => {
    await appPage.page.click('#nav-help');
    const frame = appPage.page.frameLocator('#help-iframe');

    // Type in the search box inside iframe
    await frame.locator('#help-search').fill('timer');

    // FAQ about timer should be visible, others hidden
    await expect(frame.locator('#faq-2')).toBeVisible();
  });

  test('should click FAQ items inside iframe', async ({ appPage }) => {
    await appPage.page.click('#nav-help');
    const frame = appPage.page.frameLocator('#help-iframe');

    // Click FAQ question
    await frame.locator('#faq-1 .faq-question').click();

    // Answer should be visible
    await expect(frame.locator('#faq-1-answer')).toBeVisible();
    await expect(frame.locator('#faq-1-answer')).toContainText('Click the input field');
  });

  test('should click button inside iframe and verify result', async ({ appPage }) => {
    await appPage.page.click('#nav-help');
    const frame = appPage.page.frameLocator('#help-iframe');

    // Click Get Started button
    await frame.locator('#help-action-btn').click();

    // Verify result text
    await expect(frame.locator('#help-result')).toHaveText(
      'Welcome to TaskFlow! Start by creating your first task.'
    );
  });
});
