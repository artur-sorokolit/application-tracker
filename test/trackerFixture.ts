import { createExecutionContext } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import type { Application, ApplicationFields } from '../src/applications/application';
import { createApplicationSchemas } from '../src/applications/applicationSchemas';
import { ApplicationTracker } from '../src/applications/applicationTracker';
import { createTracker } from '../src/createTracker';
import { DEFAULT_SETTINGS } from '../src/settings/defaultSettings';
import { createDb } from '../src/storage/createDb';
import { D1ApplicationRepository } from '../src/storage/d1ApplicationRepository';

export const OWNER_EMAIL = 'owner@example.com';
export const GUEST_EMAIL = 'guest@example.com';
export const ORIGIN = 'https://tracker.test';

const SIGNED_IN_HEADER = 'x-test-email';

export const testOptions = {
  database: () => env.DB,
  signIn: (c: { req: { header: (name: string) => string | undefined } }) =>
    c.req.header(SIGNED_IN_HEADER),
};

export const app = createTracker(testOptions);

interface FetchHandler {
  fetch: (
    request: Request,
    bindings: unknown,
    ctx: ExecutionContext
  ) => Response | Promise<Response>;
}

export interface TestCall {
  method?: string;
  form?: Record<string, string>;
  json?: unknown;
  body?: string;
  email?: string | null;
  headers?: Record<string, string>;
}

export const requestTo = async (
  target: FetchHandler,
  path: string,
  { method, form, json, body: rawBody, email = OWNER_EMAIL, headers }: TestCall = {}
): Promise<Response> => {
  const jsonText = json === undefined ? rawBody : JSON.stringify(json);
  const body = form ? new URLSearchParams(form) : jsonText;
  return target.fetch(
    new Request(`${ORIGIN}${path}`, {
      method: method ?? (body === undefined ? 'GET' : 'POST'),
      headers: {
        ...(email ? { [SIGNED_IN_HEADER]: email } : {}),
        ...(body === undefined ? {} : { origin: ORIGIN, 'sec-fetch-site': 'same-origin' }),
        ...(jsonText === undefined ? {} : { 'content-type': 'application/json' }),
        ...headers,
      },
      body,
      redirect: 'manual',
    }),
    env,
    createExecutionContext()
  );
};

export const request = (path: string, call?: TestCall): Promise<Response> =>
  requestTo(app, path, call);

const schemas = createApplicationSchemas(DEFAULT_SETTINGS);

export const draft = (fields: Partial<ApplicationFields> = {}): ApplicationFields =>
  schemas.draft.parse({ company: 'Acme', role: 'Engineer', ...fields });

export const tracker = () =>
  new ApplicationTracker(new D1ApplicationRepository(createDb(env.DB)), {
    email: OWNER_EMAIL,
    channel: 'web',
  });

export const seedApplication = async (
  fields: Partial<ApplicationFields> = {}
): Promise<Application> => {
  const [{ application }] = await tracker().add([{ draft: draft(fields), allowDuplicate: true }]);
  return application;
};

export const clearTracker = () =>
  env.DB.batch([
    env.DB.prepare('DELETE FROM application_changes'),
    env.DB.prepare('DELETE FROM applications'),
    env.DB.prepare('DELETE FROM tracker_notes'),
  ]);
