import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

async function placeCustomerOrder(browser) {
  const context = await browser.newContext();
  const customer = await context.newPage();
  try {
    await customer.goto(`${BASE}/`);
    await customer.getByRole('link', { name: 'Log In' }).click();
    await customer.getByRole('button', { name: 'Customer Demo' }).click();
    await customer.getByRole('link', { name: 'Products', exact: true }).click();
    await customer.getByRole('link', { name: 'PS5 GTA VI -3% Electronics &' }).click();
    await customer.getByRole('button', { name: 'Add to cart' }).click();
    await customer.getByRole('button', { name: 'Close toast' }).click();
    await customer.getByRole('link', { name: /View shopping cart/ }).click();
    await customer.getByRole('checkbox', { name: 'Select PS5 GTA VI' }).check();
    await customer.getByRole('button', { name: 'Checkout Now' }).click();
    await customer.getByRole('button', { name: 'Continue to checkout' }).click();
    await customer.getByRole('radio', { name: 'Juan Dela Cruz Default' }).check();
    await customer.getByRole('radio', { name: 'Cash on delivery Pay when' }).check();
    await customer.getByRole('button', { name: 'Place order' }).click();
    await expect(customer.getByText('Order placed')).toBeVisible();
    await customer.getByRole('button', { name: 'Open profile menu' }).click();
    await customer.getByRole('link', { name: 'My Profile' }).click();
    await customer.getByRole('button', { name: 'Order History' }).click();
    const link = customer.getByRole('link', { name: /^Order QC-/ }).first();
    const text = await link.innerText();
    return text.match(/QC-\d+-[A-Z0-9]+/)[0];
  } finally {
    await context.close();
  }
}

async function loginAsAdminOnOrders(page) {
  await page.goto(`${BASE}/`);
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Orders', exact: true }).click();
}

async function restoreStock(page, productName, amount = 1) {
  await page.getByRole('link', { name: 'Inventory', exact: true }).click();

  const row = page.getByRole('row').filter({ hasText: productName });
  await expect(row).toBeVisible();
  await row.getByRole('spinbutton').fill(String(amount));
  await row.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Stock updated').first()).toBeVisible();
}

test('filter orders by status', async ({ page }) => {
  const filter = page.getByLabel('Filter orders by status');
  const next = page.getByRole('button', { name: 'Next' });
  const previous = page.getByRole('button', { name: 'Previous' });
  const wrongStatus = (status) =>
    page.locator('tbody tr td:nth-child(6)').filter({ hasNotText: status });
  await loginAsAdminOnOrders(page);

  for (const status of ['Pending', 'Confirmed', 'Processing', 'Completed', 'Cancelled']) {
    await filter.selectOption(status);
    await page.waitForLoadState('networkidle');
    await expect(wrongStatus(status)).toHaveCount(0);
    if (await next.isEnabled().catch(() => false)) {
      await next.click();
      await page.waitForLoadState('networkidle');
      await expect(wrongStatus(status)).toHaveCount(0);
      await previous.click();
    }
  }
});

test('admin takes a new order from pending to completed', async ({ page, browser }) => {
  test.setTimeout(120000);
  let orderNo;

  try {
    orderNo = await placeCustomerOrder(browser);
    await loginAsAdminOnOrders(page);
    await page.getByRole('link', { name: `View order ${orderNo}` }).click();
    await page.getByRole('button', { name: 'Confirm Order' }).click();
    await page.getByRole('button', { name: 'Confirm order', exact: true }).click();
    await expect(page.getByText('Order confirmed').first()).toBeVisible();
    await page.getByRole('button', { name: 'Start Processing' }).click();
    await expect(page.getByText('Order marked as processing').first()).toBeVisible();
    await page.getByRole('button', { name: 'Mark Payment as Paid' }).click();
    await page.getByRole('button', { name: 'Mark as paid' }).click();
    await expect(page.getByText('Payment recorded as paid').first()).toBeVisible();
    await page.getByRole('button', { name: 'Mark Completed' }).click();
    await page.getByRole('button', { name: 'Mark completed', exact: true }).click();
    await expect(page.getByText('Order marked as completed').first()).toBeVisible();
    await page.reload();
    await expect(page.getByRole('main')).toContainText('Completed');
    await page.getByRole('link', { name: 'Orders', exact: true }).click();
    const row = page.getByRole('row').filter({ hasText: orderNo });
    await expect(row).toContainText('Completed');
    await expect(row).toContainText('Paid');
  } finally {
    if (orderNo && !page.isClosed()) {
      await restoreStock(page, 'PS5 GTA VI', 1);
    }
  }
});