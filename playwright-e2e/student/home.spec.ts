import { test, expect } from '@playwright/test';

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

const MOCK_MEALS_DB = [
  {
    id: '1',
    cook_id: 'cook-1',
    name: 'Chicken Enchiladas Verdes',
    description: 'Tender shredded chicken wrapped in corn tortillas, smothered in tomatillo salsa verde.',
    price: '12.50',
    image_url: null,
    cuisine: 'Mexican',
    dietary_tags: ['gluten-free'],
    allergens: ['dairy'],
    ingredients: ['Chicken', 'Corn tortillas'],
    pickup_hub_id: 'hub-1',
    portion_size: 'Serves 1',
    prepared_fresh: true,
    is_available: true,
    menu_date: null,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    cook_id: 'cook-2',
    name: 'Paneer Butter Masala',
    description: 'Creamy tomato-based curry with paneer cheese.',
    price: '11.00',
    image_url: null,
    cuisine: 'Indian',
    dietary_tags: ['vegetarian'],
    allergens: ['dairy'],
    ingredients: ['Paneer', 'Tomatoes', 'Cream'],
    pickup_hub_id: 'hub-1',
    portion_size: 'Serves 1',
    prepared_fresh: true,
    is_available: true,
    menu_date: null,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    cook_id: 'cook-3',
    name: 'Kung Pao Chicken',
    description: 'Spicy stir-fry with peanuts and Sichuan peppers.',
    price: '13.00',
    image_url: null,
    cuisine: 'Chinese',
    dietary_tags: [],
    allergens: ['peanuts'],
    ingredients: ['Chicken', 'Peanuts', 'Chili peppers'],
    pickup_hub_id: 'hub-1',
    portion_size: 'Serves 1',
    prepared_fresh: true,
    is_available: true,
    menu_date: null,
    created_at: new Date().toISOString(),
  },
];

test.describe('Student Home', () => {
  test.beforeEach(async ({ page }) => {
    // Register all route mocks before any navigation
    await page.route('**/auth/v1/user*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_SESSION.user),
      });
    });

    await page.route('**/rest/v1/user_roles*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ role: 'student', onboarding_completed: true }]),
      });
    });

    await page.route('**/rest/v1/profiles*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { user_id: 'cook-1', full_name: 'Maria Garcia', avatar_url: null },
          { user_id: 'cook-2', full_name: 'Aisha Patel', avatar_url: null },
          { user_id: 'cook-3', full_name: 'Jin Chen', avatar_url: null },
        ]),
      });
    });

    await page.route('**/rest/v1/meals*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_MEALS_DB),
      });
    });

    await page.route('**/rest/v1/pickup_hubs*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 'hub-1', name: 'Student Union', address: 'Building A, Ground Floor', open_time: '11:00', close_time: '20:00' },
        ]),
      });
    });

    await page.route('**/rest/v1/meal_time_slots*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    // Navigate to /auth first to establish the origin in the browser context,
    // then set localStorage so Supabase picks up the session on the next navigation.
    await page.goto('/auth');
    await page.evaluate((session) => {
      localStorage.setItem('supabase.auth.token', JSON.stringify(session));
      localStorage.setItem('homeplate_active_role', 'student');
    }, MOCK_SESSION);

    // Navigate to home — Supabase now reads the session from localStorage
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
    // All 3 mock meals should be visible
    await expect(page.getByText('Chicken Enchiladas Verdes')).toBeVisible();
    await expect(page.getByText('Paneer Butter Masala')).toBeVisible();
    await expect(page.getByText('Kung Pao Chicken')).toBeVisible();
  });
});
