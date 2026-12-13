import { test, expect } from '@playwright/test';

test('admin can download PDF', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Sales Reports' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const download = await downloadPromise;
  await expect(page.getByText('PDF downloaded')).toBeVisible();
});