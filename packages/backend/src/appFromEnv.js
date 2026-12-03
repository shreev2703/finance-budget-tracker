import { openDatabase } from './db/connection.js';
import { createApp } from './app.js';
import { loadTokenSecret } from './config.js';
import { refreshDemoMonth } from './db/seed-data.js';
import { createPlaidClient } from './plaid/client.js';

/**
 * Builds the API from environment variables. Shared by the local server (server.js)
 * and the Vercel function (api/index.mjs at the repo root), so both run the same app.
 */
export function createAppFromEnv(env = process.env) {
  const db = openDatabase(env.DATABASE_URL);
  const tokenSecret = loadTokenSecret(env);
  const plaid = createPlaidClient(env);
  const app = createApp(db, {
    tokenSecret,
    plaid,
    plaidTokenKey: env.PLAID_TOKEN_KEY,
  });
  console.log(
    plaid
      ? `Bank connections: on (Plaid ${env.PLAID_ENV || 'sandbox'})`
      : 'Bank connections: off (set PLAID_CLIENT_ID and PLAID_SECRET to turn on)',
  );

  // Give the demo account (if it was seeded) this month's data, so the demo dashboard is never empty.
  refreshDemoMonth(db).catch((error) =>
    console.error('Could not refresh the demo month:', error.message),
  );
  return app;
}
