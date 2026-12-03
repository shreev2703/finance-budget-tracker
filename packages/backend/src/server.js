import { createAppFromEnv } from './appFromEnv.js';

// API_PORT rather than PORT, so a PORT meant for the frontend dev server can't collide with it.
const port = Number(process.env.API_PORT) || 3001;
const app = createAppFromEnv();

const server = app.listen(port, () => {
  console.log(`LedgerLogic API listening on http://localhost:${port}/api`);
});

process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());
