import { test, expect } from '@playwright/test';

test('customer places an order, stock decreases, then cancelling restores the stock', async ({ page }) => {
  test.setTimeout(120000);

  const readStock = async () => {
    const text = await page.getByText(/In stock \(\d+ available\)/).first().innerText();
    return Number(text.match(/\((\d+) available\)/)[1]);
  };

  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('link', { name: 'View shopping cart' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Sony Playstation PS5 Console' }).click();
  const sonyBefore = await readStock();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('button', { name: 'Close toast' }).click();
  await page.getByRole('link', { name: 'Products', exact: true }).click();
  await page.getByRole('link', { name: 'PS5 GTA VI -3% Electronics &' }).click();
  const gtaBefore = await readStock();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('button', { name: 'Close toast' }).click();
  await page.getByRole('link', { name: 'View shopping cart, 4 items' }).click();
  await page.getByRole('checkbox', { name: 'Select Sony Playstation PS5' }).check();
  await page.getByRole('checkbox', { name: 'Select PS5 GTA VI' }).check();
  await page.getByRole('button', { name: 'Checkout Now' }).click();
  await page.getByRole('button', { name: 'Continue to checkout' }).click();
  await page.getByRole('radio', { name: 'Juan Dela Cruz Default' }).check();
  await page.getByRole('radiogroup', { name: 'Payment method' }).locator('label').click();
  await page.getByRole('radio', { name: 'Cash on delivery Pay when' }).check();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Order placed')).toBeVisible();

  const orderUrl = page.url();
  await page.getByText('Sony Playstation PS5 Console').click();
  expect(await readStock()).toBe(sonyBefore - 2);
  await page.goto(orderUrl);
  await page.getByText('PS5 GTA VI').click();
  expect(await readStock()).toBe(gtaBefore - 2);
  await page.goto(orderUrl);
  await page.getByRole('button', { name: 'Cancel order' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  await expect(page.getByText('Order cancelled')).toBeVisible();
  await page.getByText('Sony Playstation PS5 Console').click();
  expect(await readStock()).toBe(sonyBefore);
  await page.goto(orderUrl);
  await page.getByText('PS5 GTA VI').click();
  expect(await readStock()).toBe(gtaBefore);
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await page.getByRole('button', { name: 'Order History' }).click();
  await page.getByRole('link', { name: /^Order QC-/ }).first().click();
});

test('customer order with test 100 voucher', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Laptop Stand Electronics &' }).click();
  await page.getByRole('button', { name: 'Order now' }).click();
  await page.getByRole('radio', { name: 'Juan Dela Cruz Default' }).check();
  await page.getByRole('radiogroup', { name: 'Payment method' }).locator('label').click();
  await page.getByRole('radio', { name: 'Cash on delivery Pay when' }).check();
  await page.locator('div').filter({ hasText: 'QuickCartYour one-stop shop' }).nth(1).click();
  await page.getByText('VoucherApply').click();
  await page.getByRole('textbox', { name: 'Voucher code' }).click();
  await page.getByRole('textbox', { name: 'Voucher code' }).fill('INVALID');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.getByRole('button', { name: 'Remove voucher' }).click();
  await page.getByRole('textbox', { name: 'Voucher code' }).click();
  await page.getByRole('textbox', { name: 'Voucher code' }).fill('TEST100');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Voucher (TEST100)')).toBeVisible();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Order placed')).toBeVisible();
  await expect(page.getByText('Voucher (TEST100)−₱')).toBeVisible();
  await page.locator('div').filter({ hasText: 'QuickCartYour one-stop shop' }).nth(1).click();
});