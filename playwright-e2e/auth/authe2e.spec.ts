import { test, expect } from '@playwright/test';

test.describe('Auth sign-in flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth');
  });

  test('sign-in form shows email and password fields', async ({ page }) => {
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  });

  test('switches to sign-up form and back to sign-in', async ({ page }) => {
    // Switch to sign-up
    await page.getByRole('button', { name: /don't have an account/i }).click();
    await expect(page.getByRole('textbox', { name: 'Full Name' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();

    // Switch back to sign-in
    await page.getByRole('button', { name: /already have an account/i }).click();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  });

  test('signs in with valid student credentials and redirects', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Email' }).fill('student1@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('student123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // After a successful sign-in the app should navigate away from /auth
    await expect(page).not.toHaveURL(/\/auth/);
  });

  test('stays on auth page when wrong password is entered', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Email' }).fill('student1@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should remain on /auth after a failed sign-in attempt
    await expect(page).toHaveURL(/\/auth/);
  });

  
});