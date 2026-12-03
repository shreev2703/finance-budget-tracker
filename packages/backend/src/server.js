import { openDatabase } from './db/connection.js';
import { createApp } from './app.js';
import { loadTokenSecret } from './config.js';
import { refreshDemoMonth } from './db/seed-data.js';
import { createPlaidClient } from './plaid/client.js';

// Locally: API_PORT, else 3001. PORT is only read in production, where the host assigns it
// (Azure App Service sets PORT and WEBSITE_SITE_NAME), so a PORT meant for the Vite dev server
// can't collide with the API.
const onHost =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.WEBSITE_SITE_NAME);
const port =
  Number(process.env.API_PORT) || (onHost && Number(process.env.PORT)) || 3001;
const db = openDatabase();
const tokenSecret = loadTokenSecret();
const plaid = createPlaidClient();
const app = createApp(db, {
  tokenSecret,
  plaid,
  plaidTokenKey: process.env.PLAID_TOKEN_KEY,
  corsOrigin: process.env.CORS_ORIGIN,
});
console.log(
  plaid
    ? `Bank connections: on (Plaid ${process.env.PLAID_ENV || 'sandbox'})`
    : 'Bank connections: off (set PLAID_CLIENT_ID and PLAID_SECRET to turn on)',
);

// Give the demo account (if it was seeded) this month's data, so the demo dashboard is never empty.
refreshDemoMonth(db).catch((error) =>
  console.error('Could not refresh the demo month:', error.message),
);

const server = app.listen(port, () => {
  console.log(`LedgerLogic API listening on http://localhost:${port}/api`);
});

process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());
