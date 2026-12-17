import type { IncomingMessage, ServerResponse } from 'node:http';
import { appPromise } from '../server.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await appPromise;
  app(req as any, res as any);
}
