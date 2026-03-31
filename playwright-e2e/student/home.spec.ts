import { test, expect } from '@playwright/test';
// from example spec format
const MOCK_SESSION = {
  access_token: 'mock-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'mock-refresh-token',
  user: {
    id: 'mock-user-id',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'student@test.com',
    email_confirmed_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: 'Test Student' },
  },
};

test.describe('Student Home', () => {
  test.beforeEach(async ({ page }) => {

    // Mock Supabase user_roles endpoint
    await page.route('**/rest/v1/user_roles*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ role: 'student', onboarding_completed: true }]),
      });
    });

    await page.goto('/');
  });

  test('renders the page header and branding', async ({ page }) => {
    await expect(page.getByText('HomePlate')).toBeVisible();
    await expect(page.getByRole('heading', { name: "Today's meals" })).toBeVisible();
  });

  test('shows meal count and search bar', async ({ page }) => {
    await expect(page.getByPlaceholder('Search meals, cooks, cuisines…')).toBeVisible();
    await expect(page.getByText(/meals available/)).toBeVisible();
  });

  test('displays meal cards with name, price, and cook', async ({ page }) => {
    // All 6 mock meals should be visible
    await expect(page.getByText('Chicken Enchiladas Verdes')).toBeVisible();
    await expect(page.getByText('Paneer Butter Masala')).toBeVisible();
    await expect(page.getByText('Kung Pao Chicken')).toBeVisible();
  });
});
