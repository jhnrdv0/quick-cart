import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('navigation').getByRole('link', { name: 'Deals' }).click();
  await page.getByRole('link', { name: 'PS5 GTA VI -3% Electronics &' }).click();
  await expect(page.getByRole('main')).toContainText('₱4,850.00₱5,000.00-3%');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('button', { name: 'Close toast' }).click();
});