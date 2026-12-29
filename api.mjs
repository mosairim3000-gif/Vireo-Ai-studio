/* Netlify Functions entry point (used by Git / CLI deploys with netlify.toml).
   Wraps the shared Express app from server.mjs so /api/* works on Netlify too. */
import serverless from 'serverless-http';
import { app } from '../../server.mjs';

const handle = serverless(app);
const FUNCTION_PREFIX = '/.netlify/functions/api';

export const handler = async (event, context) => {
  let normalized = event;
  const requestPath = event?.path || '/';
  if (requestPath.startsWith(FUNCTION_PREFIX)) {
    normalized = { ...event, path: `/api${requestPath.slice(FUNCTION_PREFIX.length)}` };
  }
  return handle(normalized, context);
};
