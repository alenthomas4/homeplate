# HomePlate

A home-cooked meal marketplace connecting university students with local cooks on campus.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express
- **Database/Auth**: Supabase (PostgreSQL)
- **E2E Testing**: Playwright

---

## Docker Setup (Recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Configure environment variables

```bash
cp .env.example client/.env
```

Fill in `client/.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Find these in your Supabase project under **Settings → API**.

### 2. Build and run

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend (student) | http://localhost:8080 |
| Frontend (cook) | http://localhost:8081 |
| Frontend (driver/admin) | http://localhost:8082 |
| Server API | http://localhost:3000 |

Subsequent starts (no rebuild needed):
```bash
docker compose up
```

### 3. Stop

```bash
docker compose down
```

---

## Local Dev

### Prerequisites
- Node.js v22+
- [Supabase CLI](https://supabase.com/docs/guides/cli)

### Setup

```bash
npm install
cd client && npm install && cd ..
cp .env.example client/.env  # fill in Supabase credentials
```

### Run

```bash
supabase start         # start local Supabase
cd client && npm run dev  # http://localhost:5173
```

```bash
supabase stop          # stop when done
```

---

## E2E Tests

```bash
npx playwright install  # first time only
npx playwright test
npx playwright test --ui   # visual debug mode
```

Tests are in `playwright-e2e/`. The dev server starts automatically.
