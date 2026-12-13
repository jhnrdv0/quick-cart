import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByText('DashboardOrdersDeals &').click();
  await page.getByRole('link', { name: 'Orders', exact: true }).click();
  await page.getByRole('link', { name: 'View order QC-20261213-56C1A4' }).click();
  await page.getByRole('button', { name: 'Confirm Order' }).click();
  await page.getByRole('button', { name: 'Confirm order', exact: true }).click();
  await expect(page.getByText('Order confirmed')).toBeVisible();
  await page.getByText('09123456789').click();
  await page.getByText('Subtotal₱1,422.15Shipping fee').click();
  await page.getByRole('button', { name: 'Start Processing' }).click();
  await expect(page.getByText('Order marked as processing')).toBeVisible();
  await page.getByRole('button', { name: 'Mark Payment as Paid' }).click();
  await page.getByRole('button', { name: 'Mark as paid' }).click();
  await expect(page.getByText('Payment recorded as paid')).toBeVisible();
  await page.getByRole('button', { name: 'Mark Completed' }).click();
  await page.getByRole('button', { name: 'Mark completed', exact: true }).click();
  await page.getByRole('listitem').filter({ hasText: 'Order marked as completed' }).click();
  await expect(page.getByText('Order marked as completed')).toBeVisible();
});