import type { IncomingMessage, ServerResponse } from "node:http";
import app from "../server.js";

/**
 * Vercel Serverless Function entry point for all `/api/*` routes.
 * Reuses the existing Express application without invoking `app.listen()`.
 */
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
