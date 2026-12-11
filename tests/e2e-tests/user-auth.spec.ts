import { test, expect } from '@playwright/test';

test("User can register", async ({ page }) => {
    const email = `test-${Date.now()}@gmail.com`;

    await page.goto('http://localhost:3000/login');
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('testing-1234');
    await page.getByRole('heading', { name: 'Register' }).click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').fill(email);
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page).toHaveURL('http://localhost:3000/app', {
        timeout: 15_000
    });
})

test("User supplies bad password", async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('Talia Yang');
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').fill('bad-password@gmail.com');
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').fill('abc');
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page.getByText('Password too short')).toBeVisible()
})

test("User can login", async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Email').fill('benjamin@email.com');
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page).toHaveURL('http://localhost:3000/app', {
        timeout: 15_000
    });
})

test("Bad login", async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Email').fill('nadeko@dayo.test');
    await page.getByRole('heading', { name: 'Log in' }).click();
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Password').fill('password');
    await page.locator('form').filter({ hasText: 'Log inLog in' }).getByPlaceholder('Password').press('Enter');

    await expect(page.getByText('Invalid email or password')).toBeVisible()

})

test("Logged out user is redirected from /app to login", async ({ page }) => {
    await page.goto('http://localhost:3000/app');
    await expect(page).toHaveURL('http://localhost:3000/login');
})
