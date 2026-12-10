# LedgerLogic (finance-budget-tracker)

[![CI Testing](https://github.com/shreev2703/finance-budget-tracker/actions/workflows/ci-testing.yml/badge.svg)](https://github.com/shreev2703/finance-budget-tracker/actions/workflows/ci-testing.yml)

LedgerLogic is a web app that helps college students stay on top of a monthly allowance or part-time paycheck. A student logs each purchase or paycheck in seconds, sees this month's income, spending, and remaining balance on one dashboard, and sets a spending limit for each category. When a category passes 80% of its limit, the dashboard warns them before they overspend. Students can filter their history, edit or delete entries, and optionally import purchases from their bank through Plaid. Every account is private: passwords are hashed, every request needs a login token, and each student only ever sees their own data. It is built with React, Express, and Supabase PostgreSQL, tested at every level, and deployed on Vercel by CI.

**Live app:** https://ledgerlogic-six.vercel.app · demo login `demo@ledgerlogic.app` / `demo-password`, or click **Create one** to make your own account.
**Demo video:** [docs/demo/video/ledgerlogic-demo.webm](docs/demo/video/ledgerlogic-demo.webm) · **Sprint board:** [Finance Budget Tracker Board](https://github.com/users/shreev2703/projects/1) · **Documentation:** [docs/](docs/README.md)

**SRD:** [docs/srd/srd.html](docs/srd/srd.html) ([PDF](docs/srd/LedgerLogic-SRD.pdf)), kept up to date with the commit history and the project board. The [Google Docs copy](https://docs.google.com/document/d/1Lc2qm145vXdAHm76jv-lCK-DichXJx5tS8it1oxZaaQ/edit?usp=sharing) is the original TE2 draft from 2026-09-25.

## Course documents

| Assignment                                                | Document                                                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| TE3: UI prototype and storyboard (HTML mockups; no Figma file)                          | [docs/diagram-sources/te3/te3-document.html](docs/diagram-sources/te3/te3-document.html) (mockups and storyboard, last updated 2026-10-16); early screen mockups: [budget screen](1e20abde-bbb9-4a96-9aa3-dc2be5458236.png), [profile screen](814d4683-6976-4850-b0b1-7019d1e0e62c.png) (2026-10-02); first clickable prototype of the website: PR [#36](https://github.com/shreev2703/finance-budget-tracker/pull/36) (2026-10-16) |
| TE3: UML class diagram                                    | [docs/te3/TE3-UML-Class-Diagram.pdf](docs/te3/TE3-UML-Class-Diagram.pdf)                                 |
| TE4: Design and architectural patterns                    | [docs/te4/TE4-Design-and-Architectural-Patterns.pdf](docs/te4/TE4-Design-and-Architectural-Patterns.pdf) |
| TE5: Clean code and refactoring                           | Issues [#50](https://github.com/shreev2703/finance-budget-tracker/issues/50), [#53](https://github.com/shreev2703/finance-budget-tracker/issues/53), [#54](https://github.com/shreev2703/finance-budget-tracker/issues/54) |
| TE6: Access control                                       | [Sequence diagrams below](#access-control-te6)                                                           |
| TE7: Testing                                              | [TESTING.md](TESTING.md)                                                                                 |
| TE8: CI/CD                                                | [CI and deployment](#ci-and-deployment-te8)                                                              |
| Architecture and monorepo structure                      | [docs/architecture/monorepo.md](docs/architecture/monorepo.md)                                           |
| Software Requirements Specification (PDF copy of the SRD) | [docs/srd/LedgerLogic-SRD.pdf](docs/srd/LedgerLogic-SRD.pdf)                                             |
| Final presentation slides | [docs/final/LedgerLogic-Final-Presentation.pdf](docs/final/LedgerLogic-Final-Presentation.pdf) |

Each assignment folder holds one PDF with all of its diagrams. The editable diagram sources (Mermaid + PNG + HTML) are in [docs/diagram-sources/](docs/diagram-sources/).

## Development environment setup

Everything a new developer needs to get a working copy, in order.

1. **Install the tools:** [Node.js 22.13 or newer](https://nodejs.org) (includes npm), [Git](https://git-scm.com), and an editor. In VS Code, the ESLint and Prettier extensions match the project's lint and format settings. Google Chrome is needed only for the end-to-end tests.
2. **Clone and install:**
   ```bash
   git clone https://github.com/shreev2703/finance-budget-tracker.git
   cd finance-budget-tracker
   npm install
   ```
   One `npm install` at the root installs both workspaces (`packages/backend` and `packages/frontend`).
3. **Check it works, with no database or secrets:** `npm test` runs every backend and frontend test on an in-memory Postgres, and `npm run lint` checks style. Both should pass on a fresh clone.
4. **Connect a database (to run the app):** copy `packages/backend/.env.example` to `packages/backend/.env`, then set `DATABASE_URL` (ask the team for the Supabase connection string, or create your own Supabase project and run `packages/backend/src/db/schema.sql` in its SQL Editor) and `TOKEN_SECRET` (any long random string). `.env` is git-ignored; never commit it.
5. **Add demo data and run:** `npm run seed`, then `npm run dev`. Open http://localhost:5173 and log in as `demo@ledgerlogic.app` / `demo-password`.
6. **Before opening a pull request:** `npm test`, `npm run test:e2e` (end-to-end tests in Chrome), and `npm run lint` (`npm run format` fixes formatting). CI runs the same checks on every pull request. Branch and commit conventions are in [CONTRIBUTING.md](CONTRIBUTING.md).

### More detail

The backend uses Supabase PostgreSQL. Create a Supabase project, run [`packages/backend/src/db/schema.sql`](packages/backend/src/db/schema.sql) in its SQL Editor, copy `packages/backend/.env.example` to `packages/backend/.env`, and set `DATABASE_URL` to the project's PostgreSQL connection string. Find it under **Project Settings → Database → Connection string**. Use the transaction pooler for hosted deployments. `.env` is git-ignored. If your Supabase project was set up before Nov 16, run the four `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` lines at the end of `schema.sql` in the SQL Editor once. They stop Supabase's public Data API from reading the tables; the backend is not affected.

```bash
npm install     # installs every workspace from the root
npm run dev     # starts the API (http://localhost:3001/api) and the website (http://localhost:5173) together
npm test        # backend and frontend tests (no database setup needed, see below)
npm run lint
npm run seed    # safely add demo data to Supabase
```

Open http://localhost:5173 and log in with the demo account (`demo@ledgerlogic.app` / `demo-password`), or create your own. The website calls `/api/...`, and Vite forwards those requests to the API on port 3001. To run one side only: `npm run dev:api` or `npm run dev:web`.

Run `npm run seed` to add the demo account and sample data. It does not delete existing Supabase rows. Demo account: `demo@ledgerlogic.app` / `demo-password`. When the API starts, it also gives the demo account this month's data if it has none, so the demo dashboard is never empty after the month changes.

**Tests and the database:** see [TESTING.md](TESTING.md) for every test level, the TDD write-up, and how to run them. `npm test` never touches Supabase. By default each test file gets its own in-memory Postgres ([PGlite](https://pglite.dev), real Postgres compiled to WebAssembly), so the tests run on any laptop with no setup. To run them on a real Postgres server instead, set `TEST_DATABASE_URL` (for example `postgresql://user:pass@localhost:5432/ledger_test`); each test file then works in its own temporary schema and drops it when done. CI runs the tests both ways. Never point `TEST_DATABASE_URL` at the app's database.

**Token secret:** for a stable login across API restarts, copy `packages/backend/.env.example` to `packages/backend/.env` and set `TOKEN_SECRET`. Without it, development uses a random secret per run, so a restart logs everyone out. Production refuses to start without it.

**Bank connections (Plaid, optional):** students can connect a bank and import purchases instead of typing them. It stays off, and the Connect bank button hidden, until `PLAID_CLIENT_ID` and `PLAID_SECRET` are set in `packages/backend/.env` (free sandbox keys from the Plaid dashboard; `PLAID_ENV` defaults to `sandbox`). In sandbox, pick any bank in Plaid's window and sign in with `user_good` / `pass_good`. Our site never sees the bank password, the Plaid secret and access tokens never reach the browser, and stored access tokens are encrypted (AES-256-GCM). Existing Supabase projects need the new `bank_connections` table: run `schema.sql` again in the SQL Editor (every statement is safe to repeat).

**Demo mode:** run the website alone with `VITE_DEMO=1 npm run dev:web` (or `set VITE_DEMO=1&& npm run dev:web` in Windows cmd) to use browser-only sample data with no backend. Any login works in this mode, so it is only for showing the UI.

In the frontend, call the API through `packages/frontend/src/api.js` (`api.login()`, `api.getSummary()`, `api.addTransaction()`, and so on). It adds the auth token to every call. Failed requests throw an `ApiError` with `status` and a `details` list of validation problems.

To present the app, follow [DEMO.md](DEMO.md).

## CI and deployment (TE8)

**Live app:** https://ledgerlogic-six.vercel.app (deployed by [`deploy.yml`](.github/workflows/deploy.yml) after CI passes on `main`; [deploy history](https://github.com/shreev2703/finance-budget-tracker/actions/workflows/deploy.yml))

**CI:** [`.github/workflows/ci-testing.yml`](.github/workflows/ci-testing.yml) ("CI Testing") runs on every pull request and every push to `main`: `npm ci`, `npm run build`, `npm run lint` (ESLint, oxlint, and `prettier --check .`), then `npm test`. The tests never need Supabase (see [TESTING.md](TESTING.md)). If the Prettier check fails, run `npm run format` and commit.

**Deployment:** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs after CI Testing passes on a push to `main` and deploys that commit to [Vercel](https://vercel.com). Vercel's own Git deploys are off in [`vercel.json`](vercel.json), so only commits that pass CI go live. The website and the API share one domain: the website is the static build in `packages/frontend/dist`, and every `/api/*` request goes to one serverless function, [`api/index.mjs`](api/index.mjs), which runs the same Express app as `npm run dev` (both build it with `createAppFromEnv()`). No CORS or API URL settings are needed.

Environment variables on the Vercel project (Settings → Environment Variables → Production), never in git:

| Name                              | Value                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `DATABASE_URL`                    | The Supabase **transaction pooler** connection string (port 6543), made for serverless  |
| `TOKEN_SECRET`                    | A long random string. Production refuses to start without it                             |
| `DB_POOL_MAX`                     | `3`, so many short-lived functions don't use up Supabase's connections                   |
| `PLAID_CLIENT_ID`, `PLAID_SECRET` | Optional, turns on bank connections                                                      |

GitHub repository secrets for the deploy workflow: `VERCEL_TOKEN` (Vercel → Account Settings → Tokens), plus `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` (from `.vercel/project.json` after `npx vercel link`; `.vercel/` is git-ignored).

## Layout

```
api/          Vercel serverless function: the whole API (see CI and deployment)
e2e/          Playwright end-to-end tests and the demo-video recorder
docs/         architecture, UML, SRD, demo video, PM reports (start at docs/README.md)
packages/
  backend/    Express REST API + Supabase PostgreSQL
    src/
      db/            PostgreSQL schema, connection pool, seed data
      repositories/  all SQL queries
      services/      validation and business logic
      domain/        budget rules (remaining, 80% warning, over limit)
      routes/        HTTP endpoints
      middleware/    authentication, error handling
    test/            API tests (node --test)
  frontend/   React SPA (see docs/architecture/frontend.md)
```

## API

Every route except `/api/health`, `/api/auth/register`, and `/api/auth/login` requires an `Authorization: Bearer <token>` header and returns `401` without a valid one. Each route only sees or changes the logged-in user's data.

| Method | Path                                  | Description                                                                                                 |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| POST   | `/api/auth/register`                  | Create an account `{ name, email, password }`; returns `201 { token, user }` (400 invalid, 409 email taken) |
| POST   | `/api/auth/login`                     | Log in `{ email, password }`; returns `200 { token, user }` (401 if wrong)                                  |
| GET    | `/api/auth/me`                        | The logged-in user                                                                                          |
| GET    | `/api/transactions?categoryId=&from=&to=&limit=50` | Transactions, newest first; filters are optional (400 for a bad date or unknown category)                                                                                  |
| POST   | `/api/transactions`                   | Create `{ amount, type, categoryId, date, note }` (`type` is `INCOME` or `EXPENSE`, `date` is `YYYY-MM-DD`) |
| PUT    | `/api/transactions/:id`               | Edit a transaction; same body and rules as POST (404 if it isn't yours)                                     |
| DELETE | `/api/transactions/:id`               | Delete a transaction (404 if it isn't yours)                                                                |
| GET    | `/api/budgets/summary?period=YYYY-MM` | Monthly totals + per-category budget status (defaults to the current month)                                 |
| GET    | `/api/reports/spending-by-category?period=YYYY-MM` | The month's spending per category, largest first (defaults to the current month) |
| GET    | `/api/categories`                     | The user's income and expense categories, each with `budgetId` and `limitCents` for this month (or `null`)  |
| POST   | `/api/budgets`                        | Set a monthly limit `{ categoryId, limit, period? }` for an expense category (409 if one already exists)    |
| PUT    | `/api/budgets/:id`                    | Change a budget's limit `{ limit }`                                                                         |

## Access control (TE6)

Passwords are hashed with bcrypt and never returned. Sign-up and login return a JWT that lasts one day. The frontend keeps it in `localStorage` and sends it with every call. The backend's `authenticate` middleware checks it before any data route runs, and every query filters by the token's user. API responses are sent with `Cache-Control: no-store`, so financial data doesn't stay in the browser's cache.

### Overview

![Overview sequence diagram](docs/architecture/sequence-overview.png)

Drawn from the requests the running app actually makes. It replaces Juan S.'s [first draft](docs/architecture/sequence-overview-juan-s-draft.pdf), which showed a Microsoft sign-in the app doesn't have.

### Sign-up

![Sign-up sequence diagram](docs/architecture/sequence-signup.png)

### Sign-in

![Sign-in sequence diagram](docs/architecture/sequence-signin.png)

### Protected API call

![Protected API call sequence diagram](docs/architecture/sequence-protected-call.png)

Diagram sources are in [docs/architecture/](docs/architecture/) (`sequence-*.mmd`). Re-render after editing:

```bash
npx -y @mermaid-js/mermaid-cli -i docs/architecture/sequence-signup.mmd -o docs/architecture/sequence-signup.png -b white -s 2
```
