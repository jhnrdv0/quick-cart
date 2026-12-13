import { test, expect } from '@playwright/test';

test('admin can login and redirect to the admin dashboard', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.getByRole('link', { name: 'Orders', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible();
  await page.getByRole('link', { name: 'Deals & Promotions' }).click();
  await expect(page.getByRole('heading', { name: 'Deals & Promotions' })).toBeVisible();
  await page.getByRole('link', { name: 'Reviews' }).click();
  await expect(page.getByRole('heading', { name: 'Reviews' })).toBeVisible();
  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await page.getByRole('link', { name: 'Categories' }).click();
  await expect(page.getByRole('link', { name: 'Inventory' })).toBeVisible();
  await page.getByRole('link', { name: 'Inventory' }).click();
  await expect(page.getByRole('heading', { name: 'Inventory' })).toBeVisible();
  await page.getByRole('link', { name: 'Customers' }).click();
  await page.getByRole('link', { name: 'Sales Reports' }).click();
});

test('customer can login and redirect to profile page', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await expect(page.getByRole('heading', { name: 'User Profile' })).toBeVisible();
  await expect(page.getByText('Account DetailsEdit profileFull NameQuickCart TestUsernameqc.testEmailqctest@')).toBeVisible();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
});