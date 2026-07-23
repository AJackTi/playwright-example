import { test, expect } from './helpers';

/**
 * Network Mocking & Route Interception Tests
 * Playwright Features: page.route(), route.fulfill(), route.abort(), request/response assertions
 */
test.describe('Network Mocking @network', () => {
  test('should intercept and mock API response', async ({ appPage }) => {
    // Mock a simulated API endpoint
    await appPage.page.route('**/api/todos', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, text: 'Mocked Task 1', priority: 'high', completed: false },
          { id: 2, text: 'Mocked Task 2', priority: 'low', completed: true },
        ]),
      });
    });

    // Fetch the mocked API
    const response = await appPage.page.evaluate(async () => {
      const res = await fetch('/api/todos');
      return res.json();
    });

    expect(response).toHaveLength(2);
    expect(response[0].text).toBe('Mocked Task 1');
    expect(response[1].completed).toBe(true);
  });

  test('should mock API error response (500)', async ({ appPage }) => {
    await appPage.page.route('**/api/error', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    const response = await appPage.page.evaluate(async () => {
      const res = await fetch('/api/error');
      return { status: res.status, body: await res.json() };
    });

    expect(response.status).toBe(500);
    expect(response.body.error).toBe('Internal Server Error');
  });

  test('should abort network requests', async ({ appPage }) => {
    await appPage.page.route('**/api/blocked', (route) => {
      route.abort('failed');
    });

    const result = await appPage.page.evaluate(async () => {
      try {
        await fetch('/api/blocked');
        return 'success';
      } catch {
        return 'aborted';
      }
    });

    expect(result).toBe('aborted');
  });

  test('should intercept and modify request headers', async ({ appPage }) => {
    let capturedHeaders: Record<string, string> = {};

    await appPage.page.route('**/api/headers', async (route) => {
      capturedHeaders = route.request().headers();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ received: true }),
      });
    });

    await appPage.page.evaluate(async () => {
      await fetch('/api/headers', {
        headers: { 'X-Custom-Header': 'test-value', 'Authorization': 'Bearer mock-token' },
      });
    });

    expect(capturedHeaders['x-custom-header']).toBe('test-value');
    expect(capturedHeaders['authorization']).toBe('Bearer mock-token');
  });

  test('should verify request method and body', async ({ appPage }) => {
    let capturedMethod = '';
    let capturedBody = '';

    await appPage.page.route('**/api/submit', async (route) => {
      capturedMethod = route.request().method();
      capturedBody = route.request().postData() || '';
      await route.fulfill({ status: 201, body: '{"id": 1}' });
    });

    await appPage.page.evaluate(async () => {
      await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test Task' }),
      });
    });

    expect(capturedMethod).toBe('POST');
    expect(JSON.parse(capturedBody)).toEqual({ name: 'Test Task' });
  });

  test('should monitor all network requests on page load', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (req) => requests.push(req.url()));

    await page.goto('/');
    await expect(page.locator('#auth-section')).toBeVisible();

    // Should have loaded main page resources
    expect(requests.some(r => r.includes('styles.css'))).toBeTruthy();
    expect(requests.some(r => r.includes('app.js'))).toBeTruthy();
  });
});
