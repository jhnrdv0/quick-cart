import { test, expect } from '@playwright/test';

test('user can login with valid credentials and can view profile', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('qc.test');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('qwerty123');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('button', { name: 'Open profile menu' }).click();
  await page.getByRole('link', { name: 'My Profile' }).click();
  await expect(page.getByText('QuickCartQ')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Account Details' })).toBeVisible();

  await page.getByRole('heading', { name: 'User Profile' }).click();
});

test('invalid credentials shows Invalid username or password', async ({ page, browserName }) => {
  // test only in chromuim firefox and chrome will be skip due to rate limit
  test.skip(browserName !== 'chromium', 'saves login attempts');
  await page.goto('http://localhost:5173');
  await page.getByRole('link', { name: 'Log In' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('invalid-username');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('invalidpassword');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByText('Invalid username or password')).toBeVisible();
  await page.getByRole('main').click();
});

test('rate-limit after invalid logins, then login works after 1 minute', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'run once to avoid extra lockouts');
  test.setTimeout(150_000); // the default 30s is too short for the wait
  await page.goto('http://localhost:5173');
  await page.getByRole('link', { name: 'Log In' }).click();

  const username = page.getByRole('textbox', { name: 'Username' });
  const password = page.getByRole('textbox', { name: 'Password' });
  const loginButton = page.getByRole('button', { name: 'Log in' });
  const limitMessage = page.getByText('Too many attempts. Try again');

  // invalid attempts until the limit message appears
  await username.fill('ratelimit-user');
  for (let attempt = 1; attempt <= 6; attempt++) {
    if (await limitMessage.isVisible()) break;

    await password.fill(`wrong${attempt}`);
    const response = page.waitForResponse(r => r.request().method() === 'POST');
    await loginButton.click();
    await response;
  }
  await expect(limitMessage).toBeVisible();

  // wait for the lockout to end (5 extra seconds as a margin)
  await page.waitForTimeout(65_000);

  // proceed with a valid login
  await username.fill('qc.test');
  await password.fill('qwerty123');
  await loginButton.click();

  await expect(page.getByRole('button', { name: 'Open profile menu' })).toBeVisible();
});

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