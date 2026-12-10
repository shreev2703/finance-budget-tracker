// The API for the end-to-end tests: the real Express app on a fresh, seeded
// in-memory Postgres (PGlite), so the tests never touch Supabase. Started by
// playwright.config.js; the website's dev server proxies /api to it.
import { createApp } from '../packages/backend/src/app.js';
import { createTestDb } from '../packages/backend/test/helpers/testDb.js';

const port = Number(process.env.E2E_API_PORT) || 3101;
const db = await createTestDb();
const app = createApp(db, { tokenSecret: 'e2e-test-secret' });
app.listen(port, () => {
  console.log(`E2E API on http://localhost:${port}/api (in-memory Postgres)`);
});
