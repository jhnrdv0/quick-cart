import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 60000 });

const BASE = 'http://localhost:5173';
const stamp = () => Date.now().toString(36).toUpperCase();   //rando,ize string to avoid conflicting name of the discoutn

// 2 days starting
const endsInput = () => {
  const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

async function loginAsAdmin(page, sidebarLink) {
  await page.goto(`${BASE}/`);
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('button', { name: 'Admin Demo' }).click();
  // exact: true, because the dashboard also has an "All reviews" link
  await page.getByRole('link', { name: sidebarLink, exact: true }).click();
}

test('admin creates a discount, is blocked by a conflict, then cancels it', async ({ page }) => {
  const dealName = `Test Deal ${Date.now()}`;
  const dialog = page.getByRole('dialog', { name: 'New discount' });
  const toast = page.getByText('Discount created');

  const card = page.locator('div').filter({ hasText: dealName }).filter({ hasText: '10% off' }).last();

  const cardWithProducts = page
    .locator('div')
    .filter({ hasText: dealName })
    .filter({ hasText: 'Premium White Rice 5kg' })
    .last();

  const stopButton = card.getByRole('button', { name: /^(End now|Cancel)$/ });
  const confirmStop = page.getByRole('button', { name: /^(End|Cancel) discount$/ });

  async function stopDeal() {
    await stopButton.click();
    await confirmStop.click();
  }

  try {
    await loginAsAdmin(page, 'Deals & Promotions');


    await page.getByRole('button', { name: 'New discount' }).click();
    await dialog.getByRole('textbox', { name: 'Name' }).fill(dealName);
    await dialog.getByRole('spinbutton', { name: 'Percent off (1 to 90)' }).fill('10');
    await dialog.getByRole('textbox', { name: 'Ends' }).fill(endsInput());
    await dialog.getByRole('checkbox', { name: 'Asus ROG Astral GeForce RTX' }).check();
    await dialog.getByRole('button', { name: 'Create discount' }).click();
    await expect(dialog).toBeVisible(); 
    await expect(toast).toHaveCount(0);  
    await dialog.getByRole('checkbox', { name: 'Asus ROG Astral GeForce RTX' }).uncheck();
    await dialog.getByRole('checkbox', { name: 'Premium White Rice 5kg' }).check();
    await dialog.getByRole('button', { name: 'Create discount' }).click();
    await expect(toast).toBeVisible();
    await expect(card).toContainText('10% off');
    await expect(cardWithProducts).toBeVisible();
    await stopDeal();
    await expect(stopButton).toHaveCount(0);
    await expect(card).toContainText('10% off');
  } finally {
    if (!page.isClosed()) {
      await page.keyboard.press('Escape').catch(() => {});
      if (await stopButton.isVisible().catch(() => false)) {
        await stopDeal().catch(() => {});
      }
    }
  }
});

test('admin creates vouchers, is blocked by a duplicate code, then disables them', async ({ page }) => {
  const id = stamp();
  const codeA = `TA${id}`;  
  const codeB = `TB${id}`;
  const dialog = page.getByRole('dialog', { name: 'New voucher' });
  const created = page.getByText('Voucher created');
  const disabled = page.getByText('Voucher disabled');

  const rowFor = (code) =>
    page
      .locator('li, tr, article, div')
      .filter({ hasText: code })
      .filter({ has: page.getByRole('button', { name: /Disable|Enable/ }) })
      .last();

  async function disableIfNeeded(code) {
    const button = rowFor(code).getByRole('button', { name: 'Disable' });
    if (await button.isVisible().catch(() => false)) await button.click();
  }

  try {
    await loginAsAdmin(page, 'Deals & Promotions');
    await page.getByRole('button', { name: 'Vouchers' }).click();
    await page.getByRole('button', { name: 'New voucher' }).click();
    await dialog.getByRole('textbox', { name: 'Code 4 to 20 letters or' }).fill(codeA);
    await dialog.getByRole('textbox', { name: 'Title' }).fill(`TEST VOUCHER ${codeA}`);
    await dialog.getByRole('spinbutton', { name: 'Percent off (1 to 90)' }).fill('10');
    await dialog.getByRole('spinbutton', { name: 'Minimum spend' }).fill('500');
    await dialog.getByRole('spinbutton', { name: 'Total uses' }).fill('100');
    await dialog.getByRole('button', { name: 'Create voucher' }).click();
    await expect(created).toBeVisible();
    await expect(created).toBeHidden({ timeout: 10000 });
    await page.getByRole('button', { name: 'New voucher' }).click();
    await dialog.getByRole('textbox', { name: 'Code 4 to 20 letters or' }).fill(codeA);
    await dialog.getByRole('textbox', { name: 'Title' }).fill('TEST VOUCHER');
    await dialog.getByRole('spinbutton', { name: 'Percent off (1 to 90)' }).fill('10');
    await dialog.getByRole('spinbutton', { name: 'Minimum spend' }).fill('100');
    await dialog.getByRole('spinbutton', { name: 'Total uses' }).fill('5');
    await dialog.getByRole('button', { name: 'Create voucher' }).click();
    await expect(dialog).toBeVisible();
    await expect(created).toHaveCount(0);
    await dialog.getByRole('textbox', { name: 'Code 4 to 20 letters or' }).fill(codeB);
    await dialog.getByRole('button', { name: 'Create voucher' }).click();
    await expect(created).toBeVisible();
    await expect(page.getByRole('main')).toContainText('10%OFF');
    await expect(page.getByRole('main')).toContainText(codeA);
    await expect(page.getByRole('main')).toContainText(codeB);
    await rowFor(codeA).getByRole('button', { name: 'Disable' }).click();
    await expect(disabled).toBeVisible();
    await expect(rowFor(codeA)).toContainText('Disabled');
    await expect(disabled).toBeHidden({ timeout: 10000 });
    await rowFor(codeB).getByRole('button', { name: 'Disable' }).click();
    await expect(disabled).toBeVisible();
    await expect(rowFor(codeB)).toContainText('Disabled');
  } finally {
    if (!page.isClosed()) {
      await page.keyboard.press('Escape').catch(() => {});
      await disableIfNeeded(codeA).catch(() => {});
      await disableIfNeeded(codeB).catch(() => {});
    }
  }
});

test('admin filters, searches, replies, edits and deletes a reply', async ({ page }) => {
  const replyText = `LGTM ${Date.now()}`;
  const editedText = `${replyText} TY`;

  const search = page.getByRole('searchbox', { name: 'Search by product or customer' });
  const replyBox = page.getByRole('textbox', { name: 'Your reply' });
  const razer = page.getByRole('listitem').filter({ hasText: 'Razer Huntsman V3 Pro' }).first();
  const deleteReply = razer.getByRole('button', { name: 'Delete reply' });
  const confirmDelete = page.getByRole('dialog').getByRole('button', { name: 'Delete reply' });

  try {
    await loginAsAdmin(page, 'Reviews');
    await razer.getByRole('button', { name: 'Reply', exact: true }).click();
    await expect(replyBox).toBeVisible();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.getByRole('button', { name: /All \(\d+\)/ }).click();
    await page.getByRole('checkbox', { name: 'With photos' }).check();
    await expect(page.getByRole('link', { name: 'Razer Huntsman V3 Pro' })).toBeVisible();
    await expect(page.getByRole('button', { name: /View photo/ }).first()).toBeVisible();
    await page.getByRole('checkbox', { name: 'With photos' }).uncheck();
    await search.fill('RAZER');
    await expect(page.getByRole('link', { name: 'Razer Huntsman V3 Pro' })).toBeVisible();
    await search.fill('ZZZZZZ');
    await expect(page.getByText('No reviews match your search')).toBeVisible();
    await search.fill('');
    await expect(razer).toBeVisible();
    await razer.getByRole('button', { name: 'Reply', exact: true }).click();
    await replyBox.fill(replyText);
    await page.getByRole('button', { name: 'Post reply' }).click();
    await expect(razer).toContainText('Your reply');
    await expect(razer).toContainText(replyText);
    await razer.getByRole('button', { name: 'Edit', exact: true }).click();
    await replyBox.fill(editedText);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Reply saved').first()).toBeVisible();
    await expect(razer).toContainText(editedText);
    await deleteReply.click();
    await confirmDelete.click();
    await expect(razer).not.toContainText(replyText);
  } finally {
    if (!page.isClosed() && (await deleteReply.isVisible().catch(() => false))) {
      await deleteReply.click().catch(() => {});
      await confirmDelete.click().catch(() => {});
    }
  }
});