import { test, expect } from '@playwright/test';

test('user can register and view profile', async ({ page, browserName }) => {
  if (browserName === 'webkit') {   // 3rd browser waits for the rate limit to reset
    test.setTimeout(120_000);
    await page.waitForTimeout(65_000);
  }
  const username = `usr${Math.random().toString(36).slice(2, 8)}`;
  const email = `${username}@gmail.com`;
  const mobile = `09${Math.floor(100000000 + Math.random() * 900000000)}`;

  await page.goto('http://localhost:5173');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('link', { name: 'Register here' }).click();

  await page.getByRole('textbox', { name: 'Full name' }).fill('test usr');
  await page.getByRole('textbox', { name: 'Username' }).fill(username);
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Mobile number' }).fill(mobile);
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill('qwerty123');
  await page.getByRole('textbox', { name: 'Confirm password' }).fill('qwerty123');
  await page.getByRole('button', { name: 'Register' }).click();

  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();

  await expect(page.getByRole('heading', { name: 'User Profile' })).toBeVisible();
  await expect(page.getByText('test usr').first()).toBeVisible();
});