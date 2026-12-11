import { test, expect } from '@playwright/test';

test("User can update their profile", async ({ page }) => {
    const email = `profile-update-${Date.now()}-${crypto.randomUUID()}@gmail.com`;
    const newName = `Updated Name ${Date.now()}`;

    await page.goto('http://localhost:3000/login');
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('profile-tester');
    await page.getByRole('heading', { name: 'Register' }).click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').fill(email);
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page).toHaveURL('http://localhost:3000/app', {
        timeout: 15_000
    });

    await page.goto('http://localhost:3000/app/user');
    // Saving before React hydrates does a plain form POST, which loses the action state (seen in webkit).
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
    await expect(page.getByPlaceholder('Name')).toHaveValue('profile-tester');

    await page.getByPlaceholder('Name').click();
    await page.getByPlaceholder('Name').fill(newName);
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Profile updated')).toBeVisible();

    await page.goto('http://localhost:3000/app');
    await expect(page.getByText(`Signed in as: ${newName}`)).toBeVisible();
})

test("Invalid avatar URL is rejected", async ({ page }) => {
    const email = `profile-avatar-${Date.now()}-${crypto.randomUUID()}@gmail.com`;

    await page.goto('http://localhost:3000/login');
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('avatar-tester');
    await page.getByRole('heading', { name: 'Register' }).click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').fill(email);
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page).toHaveURL('http://localhost:3000/app', {
        timeout: 15_000
    });

    await page.goto('http://localhost:3000/app/user');
    await page.waitForLoadState('networkidle');
    // A non-http URL still passes the browser's native <input type="url"> validation
    // but fails server-side validation, letting us reach the server error path.
    await page.getByPlaceholder('Avatar URL').click();
    await page.getByPlaceholder('Avatar URL').fill('ftp://example.com/a.png');
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Invalid avatar URL')).toBeVisible();
})

test("Logged out user is redirected from /app/user to login", async ({ page }) => {
    await page.goto('http://localhost:3000/app/user');
    await expect(page).toHaveURL('http://localhost:3000/login');
})
