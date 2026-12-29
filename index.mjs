/* Vercel serverless entry point. All /api/* requests are rewritten here by vercel.json;
   the Express app from server.mjs handles routing, auth and the AI proxy. */
import { app } from '../server.mjs';

export default app;
