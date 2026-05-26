# Warehouse Inventory & Order System (WIOS)

Full-stack inventory / sales / supplier management app.

- **Backend**: Node.js + Express + MongoDB (Mongoose), JWT auth
- **Frontend**: Angular 17 (standalone components), Angular Material, ApexCharts

## Project layout

```
wios_int/
├── backend/    Node + Express API (port 4040)
└── frontend/   Angular 17 SPA (port 4200)
```

## Prerequisites

- Node.js 18 or 20 LTS
- MongoDB running locally (or a connection string to a remote one)
- npm

## Backend

### 1. Install

```bash
cd backend
npm install
```

### 2. Seed the database

Run this once before starting the server. It populates MongoDB with mock zones, categories, products, suppliers, sales, tickets and the two default users.

```bash
npm run seed
```

The seed only inserts into collections that are currently empty, so it's safe to re-run — it'll just skip collections that already have data. To re-seed, drop the collections (or the whole `wios` database in Mongo Compass) and run it again.

Mock data lives under `backend/seed/data/*.json` — replace those files with real data when you're ready and re-run the seed against a fresh DB.

Default logins after seeding:

| Role  | Email                 | Password    |
| ----- | --------------------- | ----------- |
| admin | admin@warehouse.com   | Admin@123   |
| staff | staff@warehouse.com   | Staff@123   |

### 3. Run

```bash
npm run dev
```

This uses nodemon and watches `src/`. The server logs `server started on port 4040` when it's up.

### 4. Tests

```bash
npm test                  # Mocha test suite
npm run test:coverage     # Mocha + c8 coverage report (writes to ./coverage)
```

## Swagger API docs

The backend exposes interactive API docs via Swagger UI.

- UI:   <http://localhost:4040/api-docs>
- JSON: <http://localhost:4040/api-docs.json>

Both endpoints are public — no JWT required to view them.

### Trying out protected endpoints from Swagger UI

Most endpoints (everything except `/auth/login`, `/user/Signup`, `/user/validate-email`, `/user/generate-staff-token`, `/user/resend-staff-token`, and `/forgotPassword/*`) require a JWT.

1. Open `/api-docs`.
2. Hit `POST /auth/login` → Try it out → fill in your admin/staff credentials → Execute.
3. Copy the `token` value from the response.
4. Click the green **Authorize** button at the top right.
5. Paste the token (without `Bearer` — Swagger adds it) → Authorize → Close.
6. Every subsequent `Try it out` request now sends `Authorization: Bearer <token>`.

### Adding new endpoints to Swagger

All routes/schemas are declared inline in `backend/src/swagger.js` (single file). To add a new endpoint:

1. Add a schema to the `schemas` object if needed.
2. Add a path entry under `paths` following the existing pattern.

Restart `npm run dev` and the UI will pick up the change.

You can also add JSDoc `@swagger` blocks directly above your route handlers — the `apis` glob in `swagger.js` already covers `./src/routes/*.js` and `./src/controllers/**/*.js`, so JSDoc blocks get merged with the inline spec.

## Frontend

### 1. Install

```bash
cd frontend
npm install
```

### 2. Run

```bash
npm start
```

App runs at <http://localhost:4200> and proxies API calls to the backend on `http://localhost:4040`.

### 3. Tests

```bash
npm test                          # Karma + Jasmine, watch mode
npm test -- --watch=false          # one-shot run (CI style)
npm test -- --code-coverage        # generate coverage report in ./coverage
```

To scope tests to a folder:

```bash
npm test -- --watch=false --include="src/app/dashboard/**/*.spec.ts"
```

Coverage report HTML lands at `frontend/coverage/warehouse/index.html`.

## Login

The first admin user has to be seeded directly into MongoDB (no public registration endpoint for admins). Staff users register through:

1. Admin generates a staff token via `POST /user/generate-staff-token` (from the Staff Registration page in the UI).
2. The token is emailed to the staff member (or returned inline in dev mode).
3. Staff signs up at `POST /user/Signup` with that token.


