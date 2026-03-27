# HomePlate Student Eats - Database Schema and Seeding

This directory contains the complete database schema and seeding scripts for the HomePlate application.

## Files

- **`schema.sql`** - Complete database schema including tables, enums, functions, triggers, RLS policies, and storage buckets
- **`seed.sql`** - Sample data for testing and development
- **`README.md`** - This file with setup instructions

## Database Overview

HomePlate uses **PostgreSQL** (via Supabase) with the following key features:

### Database Features
- **Row Level Security (RLS)** - All tables have RLS enabled with role-based policies
- **Triggers** - Automatic timestamps, notifications, and audit logging
- **Enums** - Type-safe status values (order_status, delivery_batch_status, app_role)
- **Functions** - Helper functions for role checking and user management
- **Storage** - Supabase Storage bucket for meal images
- **Realtime** - Real-time subscriptions enabled for notifications

### Core Tables

#### User Management
- `profiles` - User profile information
- `user_roles` - Multi-role support (student/cook/driver/admin)

#### Meals & Orders
- `meals` - Cook-created meal listings
- `meal_time_slots` - Pickup time availability
- `orders` - Student orders with status tracking
- `payments` - Payment and payout records
- `reviews` - Student reviews and ratings

#### Logistics
- `pickup_hubs` - Physical pickup locations
- `hub_slot_capacity` - Hub capacity management
- `delivery_batches` - Driver delivery batches
- `delivery_batch_orders` - Order-to-batch mapping
- `driver_status` - Driver online/offline status
- `driver_availability` - Driver weekly schedules

#### Admin & Moderation
- `notifications` - In-app notifications
- `audit_logs` - System audit trail
- `cook_penalties` - Cook violation tracking

## Setup Instructions

### Prerequisites

- Access to a **Supabase project** (or PostgreSQL database)
- Database admin credentials
- `psql` command-line tool (optional but recommended)

### Option 1: Supabase Dashboard (Recommended)

1. **Go to your Supabase project**
   - Navigate to https://app.supabase.com
   - Select your project

2. **Run the schema script**
   - Go to **SQL Editor** in the sidebar
   - Click **New Query**
   - Copy the entire contents of `schema.sql`
   - Paste into the editor
   - Click **Run** (or press Ctrl/Cmd + Enter)
   - You should see "Success. No rows returned"

3. **Run the seeding script**
   - Click **New Query** again
   - Copy the entire contents of `seed.sql`
   - Paste into the editor
   - Click **Run**
   - You should see confirmation of inserted rows

4. **Create test users** (required for most seed data)
   - Go to **Authentication → Users** in the sidebar
   - Click **Add User** to create test accounts
   - Note down the User IDs (UUIDs)

5. **Customize and run sample data** (optional)
   - In `seed.sql`, uncomment the sample data sections
   - Replace placeholder UUIDs with your actual test user IDs
   - Run the customized INSERT statements

### Option 2: Command Line (psql)

```bash
# Connect to your Supabase database
psql "postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# Run schema script
\i schema.sql

# Run seeding script
\i seed.sql

# Verify tables were created
\dt public.*

# Exit
\q
```

### Option 3: Docker Setup

If you're using Supabase locally via Docker:

```bash
# Start Supabase
supabase start

# Run migrations
supabase db reset

# Or run scripts directly
psql -h localhost -p 54322 -U postgres -d postgres < schema.sql
psql -h localhost -p 54322 -U postgres -d postgres < seed.sql
```

## Verification

After running the scripts, verify the setup:

```sql
-- Check that all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check pickup hubs were created
SELECT * FROM public.pickup_hubs;

-- Check hub time slots
SELECT COUNT(*) FROM public.hub_slot_capacity;

-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Check storage bucket exists
SELECT * FROM storage.buckets WHERE id = 'meal-images';
```

## Next Steps

1. **Create test users** via Supabase Auth Dashboard
2. **Update seed.sql** with real user UUIDs (see commented sections)
3. **Run custom seed data** to populate meals, orders, etc.
4. **Test RLS policies** by signing in as different user roles
5. **Verify application connectivity** from your frontend

## Security Notes

- **All tables have RLS enabled** - Users can only access data they're authorized to see
- **Auth users are referenced** - Foreign keys to `auth.users` table maintained by Supabase
- **Storage policies** - Cooks can only upload images to their own folders
- **Admin access** - Admin role has full access to all tables
- **Audit logging** - Critical actions are logged automatically

## Troubleshooting

### "Permission denied" errors
- Ensure you're connected as a superuser or have sufficient privileges
- In Supabase, use the provided connection string with postgres user

### "relation already exists" errors
- Drop existing tables first: `DROP SCHEMA public CASCADE; CREATE SCHEMA public;`
- Or run migrations in order if updating

### "function already exists" errors
- Use `DROP FUNCTION` before `CREATE FUNCTION` or use `CREATE OR REPLACE`

### RLS blocking queries
- Check policies match your auth context
- Verify user has correct roles in `user_roles` table
- Use service_role key for admin operations (bypasses RLS)

## Making Changes

If you need to modify the schema:

1. **Don't edit these files directly** in production
2. **Create new migration files** following timestamp naming:
   ```
   20260327120000_description.sql
   ```
3. **Test migrations** in development first
4. **Use transactions** for safety:
   ```sql
   BEGIN;
   -- your changes
   COMMIT;  -- or ROLLBACK if there are errors
   ```

## Git Tagging

As required by the assignment, after successfully running these scripts:

```bash
# Ensure scripts are in your repository
git add schema.sql seed.sql README.md

# Commit the files
git commit -m "feat(db): add database schema and seeding scripts"

# Tag as schema-milestone
git tag schema-milestone

# Push to repository
git push origin main
git push origin schema-milestone
```

## Support

For issues or questions:
- Check Supabase documentation: https://supabase.com/docs
- Review PostgreSQL docs: https://www.postgresql.org/docs/
- Check project repository issues

---

**Project**: HomePlate (SENG 513 Group 19)
**Database**: PostgreSQL 15+ (Supabase)
**Last Updated**: March 2026
**Note**: OpenAI and Claude AI were used to help structure the schema and seed scripts.