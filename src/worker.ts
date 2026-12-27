import type { Context } from 'hono';
import settings from '../tracker.config';
import { createTracker } from './createTracker';

interface WorkerBindings {
  DB: D1Database;
}

type WorkerContext = Context<{ Bindings: WorkerBindings }>;

const tracker = createTracker({
  settings,
  database: (c: WorkerContext) => c.env.DB,
  signIn: async (c: WorkerContext) => (await c.executionCtx.access?.getIdentity())?.email,
});

export default { fetch: tracker.fetch } satisfies ExportedHandler<WorkerBindings>;
