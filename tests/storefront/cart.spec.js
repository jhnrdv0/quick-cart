import { test, expect } from '@playwright/test';

test('unauthenticated cant add to cart and order now', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('link', { name: 'QuickCart' }).click();
  await page.getByRole('link', { name: 'Asus ROG Astral GeForce RTX' }).click();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Please log in to continue.')).toBeVisible();
  await page.goto('http://localhost:5173/login');
  await page.getByRole('main').click();
  await page.getByRole('link', { name: 'QuickCart' }).click();
  await page.getByRole('link', { name: 'Asus ROG Astral GeForce RTX' }).click();
  await expect(page.getByRole('button', { name: 'Order now' })).toBeVisible();
  await page.getByRole('button', { name: 'Order now' }).click();
  await expect(page.getByText('Please log in to continue.')).toBeVisible();
});

test('authenticated users can add to cart and proceed to order now', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await page.getByRole('link', { name: 'View shopping cart' }).click();
  await page.getByRole('link', { name: 'Start shopping' }).click();
  await page.getByRole('link', { name: 'PS5 GTA VI -3% Electronics &' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('button', { name: 'Close toast' }).click();
  await page.getByRole('link', { name: 'View shopping cart, 1 items' }).click();
  await page.getByRole('button', { name: 'Increase quantity' }).click({
    clickCount: 6
  });
  await page.getByRole('button', { name: 'Decrease quantity' }).click({
    clickCount: 6
  });
  await page.getByRole('checkbox', { name: 'Select PS5 GTA VI' }).check();
  await page.getByRole('checkbox', { name: 'Select PS5 GTA VI' }).uncheck();
  await page.getByRole('button', { name: 'Remove PS5 GTA VI' }).click();
  await page.getByRole('link', { name: 'Start shopping' }).click();
  await page.getByRole('link', { name: 'PS5 GTA VI -3% Electronics &' }).click();
  await page.getByRole('button', { name: 'Order now' }).click();
  await page.getByText('123 Mabini Street, Looc, City').click();
  await page.getByRole('radio', { name: 'Juan Dela Cruz Default' }).check();
  await page.getByText('Cash on delivery').click();
  await page.getByRole('radio', { name: 'Cash on delivery Pay when' }).check();
  await page.getByText('Checkout1. Delivery').click();
  await page.getByText('Checkout1. Delivery').dblclick();
  await page.getByText('PS5 GTA VI₱4,850.00 x 1₱5,000.00-3%₱').click();
  await page.getByRole('main').getByRole('link').filter({ hasText: /^$/ }).click();
  await page.getByRole('button', { name: 'Remove PS5 GTA VI' }).click();
});