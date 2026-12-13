import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const IMAGE = fileURLToPath(new URL('../fixtures/rog.jpg', import.meta.url));

const BASE = 'http://localhost:5173';
const PRODUCT = 'Asus ROG Astral GeForce RTX';

async function closeToasts(page) {
  const close = page.getByRole('button', { name: 'Close toast' });
  for (let i = 0; i < 5 && (await close.count()) > 0; i++) {
    await close.first().click({ timeout: 2000 }).catch(() => { });
  }
}

async function show(page, locator, pause = 600) {
  await locator.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(pause);
}

async function scrollDown(page, pixels = 600) {
  for (let done = 0; done < pixels; done += 100) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(60);
  }
}

test('customer orders, admin fulfils it, customer reviews, admin replies, review is deleted', async ({ page }) => {
  test.setTimeout(240000);
  const stamp = Date.now();
  const reviewText = `GOOD PRODUCT ${stamp}`;
  const replyText = `THANK YOU ${stamp}`;
  let orderNo;

  await page.goto(`${BASE}/`);
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: PRODUCT }).click();
  const gallery = page.getByRole('button', { name: PRODUCT });
  const images = await gallery.count();
  for (let i = 0; i < images; i++) await gallery.nth(i).click();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByText('Quantity2')).toBeVisible();
  await page.getByRole('button', { name: 'Decrease quantity' }).click();
  await expect(page.getByText('Quantity1')).toBeVisible();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByText('Quantity2')).toBeVisible();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await closeToasts(page);
  await page.getByRole('link', { name: 'View shopping cart, 2 items' }).click();
  await page.getByRole('checkbox', { name: 'Select Asus ROG Astral' }).check();
  await page.getByRole('button', { name: 'Checkout Now' }).click();
  await page.getByRole('button', { name: 'Continue to checkout' }).click();
  await page.getByRole('radio', { name: 'Juan Dela Cruz Default' }).check();
  await page.getByRole('radio', { name: 'Cash on delivery Pay when' }).check();
  await show(page, page.getByRole('heading', { name: 'Review item' }));
  await expect(page.getByRole('heading', { name: 'Review item' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Voucher code' }).fill('TEST100');
  await page.getByRole('button', { name: 'Apply' }).click();
  await show(page, page.getByText('Voucher (TEST100)−₱'));
  await expect(page.getByText('Voucher (TEST100)−₱').first()).toBeVisible();
  await show(page, page.getByText('Deal savings−₱'));
  await expect(page.getByText('Deal savings−₱').first()).toBeVisible();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Order placed').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await page.getByRole('button', { name: 'Order History' }).click();
  const newest = await page.getByRole('link', { name: /^Order QC-/ }).first().innerText();
  orderNo = newest.match(/QC-\d+-[A-Z0-9]+/)[0];
  await page.getByRole('banner').getByRole('link', { name: 'QuickCart' }).click();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('button', { name: 'Log Out' }).click();
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Orders', exact: true }).click();
  await page.getByRole('link', { name: `View order ${orderNo}` }).click();
  await show(page, page.getByRole('heading', { name: 'Customer & Delivery' }));
  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Customer & Delivery" [level=2]
    - paragraph: QuickCart Test
    - heading "Delivery address" [level=3]
    - paragraph: Juan Dela Cruz
    - paragraph: /\\d+/
    - paragraph: /\\d+ Mabini Street, Looc, City of Mandaue, Cebu \\d+/
    `);
  await scrollDown(page, 600);
  await page.getByRole('button', { name: 'Confirm Order' }).click();
  await page.getByRole('button', { name: 'Confirm order', exact: true }).click();
  await expect(page.getByText('Order confirmed').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'Start Processing' }).click();
  await expect(page.getByText('Order marked as processing').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'Mark Completed' }).click();
  await page.getByRole('button', { name: 'Mark completed', exact: true }).click();
  await expect(page.getByText('Order marked as completed').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'Mark Payment as Paid' }).click();
  await page.getByRole('button', { name: 'Mark as paid' }).click();
  await expect(page.getByText('Payment recorded as paid').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'T Admin' }).click();
  await page.getByRole('button', { name: 'Sign Out' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await page.getByRole('button', { name: 'Order History' }).click();
  await page.getByRole('link', { name: `Order ${orderNo}` }).click();
  await show(page, page.getByRole('heading', { name: 'Order Summary' }));
  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Order Summary" [level=2]
    - term: Subtotal
    - definition: /₱\\d+,\\d+\\.\\d+/
    - term: Voucher (TEST100)
    - definition: /−₱\\d+\\.\\d+/
    - term: Shipping fee
    - definition: /₱\\d+\\.\\d+/
    - term: Shipping discount (free shipping)
    - definition: /−₱\\d+\\.\\d+/
    - term: Total
    - definition: /₱\\d+,\\d+\\.\\d+/
    - paragraph: /You saved ₱\\d+,\\d+\\.\\d+ with deals\\./
    `);
  await page.getByText(PRODUCT).first().click();
  await show(page, page.getByRole('radio', { name: 'stars, Excellent' }));
  await page.getByRole('radio', { name: 'stars, Excellent' }).click();
  await page.getByRole('textbox', { name: 'Your review (optional)' }).fill(reviewText);
  await page.getByRole('button', { name: 'Submit review' }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('textbox', { name: 'Your review (optional)' }).fill(reviewText);

  // upload directly on the hidden input (no "Add" click, no file picker)
  await page.locator('input[type="file"]').setInputFiles(IMAGE);
  await expect(page.getByRole('button', { name: 'Remove photo' })).toBeVisible();

  // remove it, then upload again the same way
  await page.getByRole('button', { name: 'Remove photo' }).click();
  await expect(page.getByRole('button', { name: 'Remove photo' })).toHaveCount(0);
  await page.locator('input[type="file"]').setInputFiles(IMAGE);
  await expect(page.getByRole('button', { name: 'Remove photo' })).toBeVisible();

  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Review updated').first()).toBeVisible();
  await closeToasts(page);
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('button', { name: 'Log Out' }).click();
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  await page.getByRole('link', { name: 'Reviews', exact: true }).click();
  const review = page.getByRole('listitem').filter({ hasText: reviewText });
  await show(page, review);
  await review.getByRole('button', { name: 'Reply', exact: true }).click();
  await page.getByRole('textbox', { name: 'Your reply' }).fill(replyText);
  await page.getByRole('button', { name: 'Post reply' }).click();
  await expect(review).toContainText(replyText);
  await closeToasts(page);
  await page.getByRole('button', { name: 'T Admin' }).click();
  await page.getByRole('button', { name: 'Sign Out' }).click();
  await page.getByRole('button', { name: 'Customer Demo' }).click();
  await page.getByRole('link', { name: 'Products' }).click();
  await page.getByRole('link', { name: PRODUCT }).click();
  await show(page, page.locator('#reviews'), 1000);
  await expect(page.locator('#reviews')).toMatchAriaSnapshot(`
    - text: Your review
    - img "5.0 out of 5 stars"
    - button "Edit"
    - button "Delete"
    - paragraph: /\\w+ \\d+, \\d+, \\d+:\\d+ (AM|PM) · Edited/
    - paragraph: /GOOD PRODUCT \\d+/
    - list:
      - listitem:
        - button "View photo 1 of 1"
    - paragraph: /Response from QuickCart · \\w+ \\d+, \\d+, \\d+:\\d+ (AM|PM)/
    - paragraph: /THANK YOU \\d+/
    `);
  await expect(page.locator('#reviews')).toContainText(reviewText);
  await expect(page.locator('#reviews')).toContainText(replyText);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await closeToasts(page);
  await expect(page.locator('#reviews')).not.toContainText(reviewText);
});