import { Hono, type Context } from 'hono';
import { csrf } from 'hono/csrf';
import { basePath } from 'hono/route';
import { secureHeaders } from 'hono/secure-headers';
import { TrackerProblem } from './applications/trackerProblem';
import { loadSettings } from './settings/loadSettings';
import type { TrackerSettings } from './settings/trackerSettings';
import { failureOf } from './web/failureOf';
import { logFailure } from './web/log';
import { TRACKER_LINKS, type NavigationLink } from './web/navigation';
import { ErrorPage } from './web/pages/ErrorPage';
import { applicationRoutes } from './web/routes/applicationRoutes';
import { assetRoutes } from './web/routes/assetRoutes';
import { claudeRoutes } from './web/routes/claudeRoutes';
import { mcpRoutes } from './web/routes/mcpRoutes';
import type { TrackerEnv } from './web/trackerEnv';
import { createTrackerRuntime } from './web/trackerRuntime';

export type SignIn = (c: Context) => string | undefined | Promise<string | undefined>;

export interface TrackerOptions {
  signIn: SignIn;
  database: (c: Context) => D1Database;
  settings?: Partial<TrackerSettings>;
  navigation?: readonly NavigationLink[];
}

export const createTracker = ({
  signIn,
  database,
  settings,
  navigation = TRACKER_LINKS,
}: TrackerOptions): Hono<TrackerEnv> => {
  const runtime = createTrackerRuntime({ settings: loadSettings(settings), navigation, database });

  const renderFailure = (c: Context<TrackerEnv>, error: unknown) => {
    const failure = failureOf(error);
    return runtime.render(c, {
      title: String(failure.status),
      status: failure.status,
      content: <ErrorPage {...failure} />,
    });
  };

  return new Hono<TrackerEnv>()
    .use(
      secureHeaders({
        contentSecurityPolicy: {
          defaultSrc: ["'none'"],
          styleSrc: ["'self'"],
          scriptSrc: ["'self'"],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          formAction: ["'self'"],
          baseUri: ["'self'"],
          frameAncestors: ["'none'"],
        },
        referrerPolicy: 'no-referrer',
      })
    )
    .use(async (c, next) => {
      c.set('basePath', basePath(c).replace(/\/$/, ''));
      await next();
      c.header('X-Robots-Tag', 'noindex, nofollow');
      if (!c.res.headers.has('Cache-Control')) {
        c.header('Cache-Control', 'no-store');
      }
    })
    .use(async (c, next) => {
      const email = await signIn(c);
      if (!email) {
        throw new TrackerProblem(
          'forbidden',
          'Nobody is signed in. If this tracker is yours, turn on Cloudflare Access for it.'
        );
      }
      c.set('signedInEmail', email.toLowerCase());
      await next();
    })
    .route('/mcp', mcpRoutes(runtime))
    .use(csrf())
    .route('/assets', assetRoutes())
    .get('/', (c) => c.redirect(`${c.var.basePath}/applications`))
    .route('/applications', applicationRoutes(runtime))
    .route('/claude', claudeRoutes(runtime))
    .notFound((c) => renderFailure(c, new TrackerProblem('not_found', 'Nothing here.')))
    .onError((error, c) => {
      if (failureOf(error).status >= 500) {
        logFailure('request.failed', error);
      }
      return renderFailure(c, error);
    });
};
