# HomePlate

A home-cooked meal marketplace connecting university students with local cooks on campus.

---

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **E2E Testing**: Playwright

---

## Prerequisites

You will need the following installed before getting started:

- [Node.js](https://nodejs.org/) (v18 or later)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — must be running before starting Supabase
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Git](https://git-scm.com/)

Install the Supabase CLI on macOS:
```bash
brew install supabase/tap/supabase
```

On Windows/Linux, see the [Supabase CLI install guide](https://supabase.com/docs/guides/cli/getting-started).

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd seng513-202601-pg-19
```

### 2. Install dependencies

```bash
# Root dependencies
npm install

# Client dependencies
cd client && npm install && cd ..
```

### 3. Configure environment variables

```bash
cp .env.example client/.env
```

Open `client/.env` and fill in your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

You can find these in your Supabase project under **Settings → API**.

> If running locally with Docker instead of hosted Supabase, see the [Local Development](#local-development) section below.

---

## Running the App

### 1. Start Docker Desktop
Open Docker Desktop and wait for it to be fully running before the next step.

### 2. Start Supabase

```bash
supabase start
```

### 3. Start the frontend

```bash
cd client && npm run dev
```

The app will be available at **http://localhost:8080**

### 4. Stop everything when done

```bash
supabase stop   # from the project root
Ctrl+C          # to stop the dev server
```

---

## Local Development

If you want to run Supabase locally instead of using a hosted project, run `supabase start` and update `client/.env` with the values it outputs:

```
VITE_SUPABASE_URL=<Project URL from supabase start output>
VITE_SUPABASE_ANON_KEY=<Publishable key from supabase start output>
```

Useful local URLs once Supabase is running:

| Service | URL |
|---|---|
| App | http://localhost:8080 |
| Supabase Studio (DB UI) | http://127.0.0.1:54323 |
| Mailpit (catch emails locally) | http://127.0.0.1:54324 |

To reset the local database and replay all migrations:
```bash
supabase db reset
```

> Note: local Supabase data only exists on your machine. Use a hosted Supabase project if you need shared data across your team.

---

## Running E2E Tests

Tests live in `playwright-e2e/`. Install Playwright browsers first:

```bash
npx playwright install
```

Then run:

```bash
# Run all tests
npx playwright test

# Run a specific file
npx playwright test playwright-e2e/auth/auth.spec.ts
npx playwright test playwright-e2e/student/home.spec.ts

# Visual UI mode (best for debugging)
npx playwright test --ui

# Watch the browser while tests run
npx playwright test --headed

# View the last test report
npx playwright show-report
```

Playwright automatically starts the dev server before running tests — you don't need to run `npm run dev` separately.

---

## Project Structure

```
seng513-202601-pg-19/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Shared UI components
│   │   ├── pages/           # Route pages (student, cook, driver, admin)
│   │   ├── context/         # Auth and app context
│   │   ├── hooks/           # Data fetching hooks
│   │   └── integrations/    # Supabase client setup
│   └── .env                 # Frontend environment variables (not committed)
├── supabase/
│   ├── migrations/          # Database migration files
│   └── config.toml          # Supabase local config
├── playwright-e2e/          # E2E test specs
└── db/
    ├── schema.sql           # Reference schema
    └── seed.sql             # Seed data
```
