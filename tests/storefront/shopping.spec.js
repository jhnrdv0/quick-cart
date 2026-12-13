import { test, expect } from '@playwright/test';

test('browse and search products and category filter', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page.getByRole('main')).toBeVisible();
  await page.getByLabel('Filter by category').selectOption('8');
  await page.goto('http://localhost:5173/products?categoryId=8');
  await page.getByLabel('Filter by category').selectOption('10');
  await page.goto('http://localhost:5173/products?categoryId=10');
  await expect(page.getByRole('link', { name: 'Foldable Storage Organizer' })).toBeVisible();
  await page.getByLabel('Filter by category').selectOption('8');
  await page.goto('http://localhost:5173/products?categoryId=8');
  await expect(page.getByRole('link', { name: 'Asus ROG Astral GeForce RTX' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search products' }).click();
  await page.getByRole('textbox', { name: 'Search products' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Search products' }).fill('RTX');
  await expect(page.getByRole('link', { name: 'Asus ROG Astral GeForce RTX' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('main')).toBeVisible();
  await page.getByRole('textbox', { name: 'Search products' }).click();
  await page.getByRole('textbox', { name: 'Search products' }).fill('ZZZZZZZZ');
  await expect(page.getByText('No products found.Try a')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
});

test('view specific product and check if details is available and select out of stock product', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Sony Playstation PS5 Console' }).click();
  await expect(page.getByText('Electronics & GadgetsSony')).toBeVisible();
  await expect(page.getByText('About this itemPlayStation®')).toBeVisible();
  await page.getByRole('link', { name: 'Back to products' }).click();
  await page.getByRole('link', { name: 'Yamaha Aerox SP Electronics' }).click();
  await expect(page.getByText('Out of stock')).toBeVisible();
});