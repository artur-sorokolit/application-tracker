import { createMcpHandler } from '@modelcontextprotocol/server';
import { Hono } from 'hono';
import { createTrackerMcpServer } from '../../connector/trackerMcpServer';
import { logFailure } from '../log';
import type { TrackerEnv } from '../trackerEnv';
import type { TrackerRuntime } from '../trackerRuntime';

export const mcpRoutes = ({ settings, schemas, open }: TrackerRuntime) =>
  new Hono<TrackerEnv>().all('/', (c) => {
    const handler = createMcpHandler(
      () => createTrackerMcpServer({ settings, schemas, ...open(c, 'claude') }),
      { onerror: (error) => logFailure('connector.failed', error) }
    );
    return handler.fetch(c.req.raw);
  });
