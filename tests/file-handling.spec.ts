import { test, expect } from './helpers';
import * as path from 'path';
import * as fs from 'fs';

/**
 * File Upload & Download Tests
 * Playwright Features: page.setInputFiles(), download event, fs verification
 */
test.describe('File Upload & Download @files', () => {
  test.describe('Avatar Upload', () => {
    test('should upload avatar image and show preview', async ({ appPage }) => {
      // Navigate to profile
      await appPage.page.click('#nav-profile');

      // Create a small test image file path
      const testImagePath = path.join(__dirname, '..', 'test-assets', 'test-avatar.png');

      // Create test asset directory and a minimal PNG
      const dir = path.dirname(testImagePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      // Create a 1x1 pixel PNG
      const pngBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );
      fs.writeFileSync(testImagePath, pngBuffer);

      // Upload using setInputFiles
      await appPage.page.setInputFiles('#avatar-input', testImagePath);

      // Verify avatar preview is shown
      const avatarImg = appPage.page.locator('#profile-avatar-img');
      await expect(avatarImg).toBeVisible();
      await expect(avatarImg).toHaveAttribute('src', /^data:image/);

      await appPage.expectToast('Avatar uploaded!');

      // Cleanup
      fs.unlinkSync(testImagePath);
    });

    test('should reject non-image files', async ({ appPage }) => {
      await appPage.page.click('#nav-profile');

      const testFilePath = path.join(__dirname, '..', 'test-assets', 'test.txt');
      const dir = path.dirname(testFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(testFilePath, 'not an image');

      await appPage.page.setInputFiles('#avatar-input', testFilePath);

      await expect(appPage.page.locator('#avatar-error')).toHaveText('Please select an image file');
      await appPage.expectToast('Invalid file type');

      fs.unlinkSync(testFilePath);
    });
  });

  test.describe('Todo Export/Import', () => {
    test('should download todos as JSON file', async ({ appPage }) => {
      await appPage.addTodo('Export task 1', 'high');
      await appPage.addTodo('Export task 2', 'low');

      // Listen for download event
      const downloadPromise = appPage.page.waitForEvent('download');
      await appPage.page.click('#export-btn');
      const download = await downloadPromise;

      // Verify download
      expect(download.suggestedFilename()).toBe('taskflow-export.json');

      // Read and verify file contents
      const filePath = await download.path();
      if (filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(content);
        expect(data).toHaveLength(2);
        expect(data[0].text).toBe('Export task 2');
        expect(data[1].text).toBe('Export task 1');
      }
    });

    test('should import todos from JSON file', async ({ appPage }) => {
      // Create a JSON file to import
      const importData = [
        { text: 'Imported task 1', priority: 'high', completed: false },
        { text: 'Imported task 2', priority: 'medium', completed: true },
        { text: 'Imported task 3', priority: 'low', completed: false },
      ];

      const importPath = path.join(__dirname, '..', 'test-assets', 'import.json');
      const dir = path.dirname(importPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(importPath, JSON.stringify(importData));

      // Upload the JSON file
      await appPage.page.setInputFiles('#import-input', importPath);

      // Verify imported
      await appPage.expectToast('3 tasks imported!');
      await appPage.expectStats(3, 2, 1);

      fs.unlinkSync(importPath);
    });

    test('should show error for empty export', async ({ appPage }) => {
      // Use keyboard shortcut since export button is hidden when no todos
      await appPage.page.keyboard.press('Control+e');
      await appPage.expectToast('No tasks to export');
    });
  });
});
