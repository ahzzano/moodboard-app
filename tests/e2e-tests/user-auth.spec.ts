import { test, expect } from '@playwright/test';

test("User can register", async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('testing-1234');
    await page.getByRole('heading', { name: 'Register' }).click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Email').fill('test@gmail.com');
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').click();
    await page.locator('form').filter({ hasText: 'RegisterRegister' }).getByPlaceholder('Password').fill('password');
    await page.getByRole('button', { name: 'Register' }).click();
})
