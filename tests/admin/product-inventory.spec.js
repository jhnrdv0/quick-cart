import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// resolved from this test file, so it works wherever you run the command
const IMAGE = fileURLToPath(new URL('../fixtures/smartwatch.png', import.meta.url));

test('admin can create, update and delete a product', async ({ page }) => {
  const name = `Smart Watch ${Date.now()}`;
  const updatedName = `${name} v2`;

  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Add product' }).click();

  // create
  await page.getByRole('textbox', { name: 'Name' }).fill(name);
  await page.getByRole('textbox', { name: 'Description' }).fill('A smartwatch with fitness and heart rate tracking.');
  await page.getByRole('spinbutton', { name: 'Price (PHP)' }).fill('2499');
  await page.getByRole('spinbutton', { name: 'Stock quantity' }).fill('100');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('8');
  await page.locator('input[type="file"]').setInputFiles(IMAGE);
  await expect(page.getByText('To upload when you save')).toBeVisible();
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page.getByText('Product created successfully')).toBeVisible({ timeout: 15000 });

  // update
  await page.getByRole('link', { name: `Edit ${name}`, exact: true }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill(updatedName);  
  await page.getByRole('spinbutton', { name: 'Price (PHP)' }).fill('4499');
  await page.getByRole('spinbutton', { name: 'Stock quantity' }).fill('50');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('13');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Product updated successfully')).toBeVisible({ timeout: 15000 });

  // delete
  await page.getByRole('button', { name: `Delete ${updatedName}`, exact: true }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Product successfully deleted')).toBeVisible();
});

test('increase and decrease stock by 5', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Inventory' }).click();

  const row = page.getByRole('row').filter({ hasText: 'Asus ROG Astral' });
  const stock = row.getByRole('cell').nth(2);
  const amount = row.getByRole('spinbutton');
  const apply = row.getByRole('button', { name: 'Apply' });
  const toast = page.getByText('Stock updated');

  await expect(stock).toHaveText(/^\d+$/);
  const before = Number(await stock.innerText());
  await amount.fill('5');
  await apply.click();
  await expect(toast).toBeVisible();
  await expect(stock).toHaveText(String(before + 5));
  await expect(toast).toBeHidden({ timeout: 10000 });
  await amount.fill('-5');
  await apply.click();
  await expect(toast).toBeVisible();
  await expect(stock).toHaveText(String(before));
});

test('stock status updates when stock changes', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: 'Inventory' }).click();

  const row = page.getByRole('row').filter({ hasText: 'Laptop Stand' });
  const stock = row.getByRole('cell').nth(2);
  const amount = row.getByRole('spinbutton');
  const apply = row.getByRole('button', { name: 'Apply' });
  const toast = page.getByText('Stock updated');

  await expect(stock).toHaveText(/^\d+$/);
  const before = Number(await stock.innerText());
  await expect(row).toContainText('In stock');

  await amount.fill(String(5 - before));
  await apply.click();
  await expect(toast).toBeVisible();
  await expect(row).toContainText('Low stock');
  await expect(stock).toHaveText('5');
  await expect(toast).toBeHidden({ timeout: 10000 });

  await amount.fill('-5');
  await apply.click();
  await expect(toast).toBeVisible();
  await expect(row).toContainText('Out of stock');
  await expect(stock).toHaveText('0');
  await expect(toast).toBeHidden({ timeout: 10000 });

  await amount.fill(String(before));
  await apply.click();
  await expect(toast).toBeVisible();
  await expect(row).toContainText('In stock');
  await expect(stock).toHaveText(String(before));
});