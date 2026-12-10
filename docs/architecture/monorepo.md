# Monorepo structure

_Last updated: 2026-12-09_

LedgerLogic is one npm workspaces repository. The root `package.json` lists two workspaces, so one `npm install` at the root installs both packages, and root scripts run either or both (`npm run dev`, `npm test`, `npm run lint`).

```
finance-budget-tracker/
├── packages/
│   ├── backend/      "backend" workspace: the REST API (Express + PostgreSQL)
│   └── frontend/     "frontend" workspace: the website (React + Vite)
├── api/              Vercel serverless function that runs the backend in production
├── e2e/              Playwright end-to-end tests and the demo-video recorder
├── docs/             architecture, UML, SRD, demo material, PM reports
├── .github/workflows/  CI Testing (lint, build, all tests) and Deploy to Vercel
├── vercel.json       production build and the /api rewrite
└── package.json      workspaces and root scripts
```

## How the architecture maps to the packages

The [layered architecture](architecture.md) has five layers. Each one lives in one place, and each layer only calls the layer below it.

| Layer | Package | Folder | What it holds |
|---|---|---|---|
| Client | `frontend` | `packages/frontend/src/pages`, `components` | React pages (Dashboard, Transactions, Login, Create Category) and shared components (TransactionForm, CategoryForm, AccountSettings, BankConnect, SpendingChart) |
| Client → API boundary | `frontend` | `packages/frontend/src/api.js` | The only file that calls the API; adds the login token to every request |
| Middleware | `backend` | `packages/backend/src/middleware` | `authenticate.js` (checks the JWT before any data route) and `errorHandler.js` |
| Routes (controllers) | `backend` | `packages/backend/src/routes` | `auth.js`, `api.js`, `plaid.js`: read the request, call a service, send JSON |
| Services | `backend` | `packages/backend/src/services` | Validation and business rules per feature: transactions, budgets, categories, auth, bank import |
| Domain rules | `backend` | `packages/backend/src/domain` | Pure functions with no database: amounts, real calendar dates, the 80% budget warning, ids, bank-category mapping |
| Repositories | `backend` | `packages/backend/src/repositories` | All SQL lives here, one file per table, always filtered by the logged-in user |
| Database | `backend` | `packages/backend/src/db` | `schema.sql` (tables, constraints, row level security), connection pool, demo seed |

`packages/backend/src/app.js` wires the layers together (repositories → services → routes), and `appFromEnv.js` builds that app from environment variables. Both `npm run dev` (`server.js`) and production (`api/index.mjs` on Vercel) use it, so local and deployed code are the same.

## Tests by package

| Where | Kind | Run with |
|---|---|---|
| `packages/backend/test/` | Unit tests (domain rules) and system tests (real API + Postgres) | `npm test -w backend` |
| `packages/frontend/src/**/*.test.jsx` | Component and UI tests (Vitest + React Testing Library) | `npm test -w frontend` |
| `e2e/` | End-to-end tests in a real browser (Playwright) | `npm run test:e2e` |

See [TESTING.md](../../TESTING.md) for the details.

## Related pages

- [Layered architecture](architecture.md)
- [Design patterns](patterns.md)
- [Frontend components and state](frontend.md)
- [UML class diagram](../diagram-sources/te3/class-diagram.md)
- Sequence diagrams: [sign-up](sequence-signup.png), [sign-in](sequence-signin.png), [protected call](sequence-protected-call.png), [overview](sequence-overview.png)
