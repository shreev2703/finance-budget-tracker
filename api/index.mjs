// Vercel serverless function for the whole API. vercel.json sends every /api/* request here,
// with the original path kept, so Express routes it exactly as it does locally.
// The app is built once per function instance and reused across requests.
import { createAppFromEnv } from '../packages/backend/src/appFromEnv.js';

export default createAppFromEnv();
