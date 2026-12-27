import { Hono } from 'hono';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTracker, TRACKER_LINKS } from '../src';
import {
  clearTracker,
  ORIGIN,
  requestTo,
  seedApplication,
  testOptions,
  tracker,
} from './trackerFixture';

const host = new Hono<{ Variables: { user: string } }>()
  .get('/', (c) => c.text('The site around the tracker'))
  .use('/jobs/*', async (c, next) => {
    c.set('user', 'host.user@example.com');
    await next();
  })
  .route(
    '/jobs',
    createTracker({
      database: testOptions.database,
      signIn: (c) => c.get('user'),
      navigation: [...TRACKER_LINKS, { label: 'Visitors', href: '/visitors' }],
    })
  )
  .get('/visitors', (c) => c.text('Another page of the site'));

const visit = (path: string, form?: Record<string, string>) =>
  requestTo(host, path, { form, email: null });

describe('the tracker inside another app', () => {
  beforeEach(async () => {
    await clearTracker();
  });

  it('leaves the other pages of the app alone', async () => {
    for (const path of ['/', '/visitors']) {
      const response = await visit(path);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-security-policy')).toBeNull();
    }
  });

  it('keeps its own links under the address it was given', async () => {
    const page = await (await visit('/jobs/applications')).text();

    expect(page).toContain('<base href="/jobs/"/>');
    expect(page).not.toMatch(/(?:href|src|action)="\/(?!jobs\/"|visitors)/);
  });

  it('shows the links of the app and marks the open section', async () => {
    const page = await (await visit('/jobs/applications/statistics')).text();

    expect(page).toContain('<a href="/visitors">Visitors</a>');
    expect(page).toContain('<a href="applications" aria-current="page">Applications</a>');
  });

  it.each([
    ['/jobs', '/jobs/applications', undefined],
    ['/jobs/applications', '/jobs/applications', { company: 'Acme', role: 'Engineer' }],
    ['/jobs/claude/notes', '/jobs/claude?saved=1', { content: 'Call Sam' }],
  ])('sends the browser from %s to %s', async (path, location, form) => {
    expect((await visit(path, form)).headers.get('location')).toBe(location);
  });

  it('offers the connector at its own address', async () => {
    expect(await (await visit('/jobs/claude')).text()).toContain(`${ORIGIN}/jobs/mcp`);
  });

  it('signs changes with the person the app knows', async () => {
    await visit('/jobs/applications', { company: 'Acme', role: 'Engineer' });

    const [change] = await tracker().changes({ limit: 1 });
    expect(change.author).toEqual({ email: 'host.user@example.com', channel: 'web' });
  });
});

describe('the tracker with its own statuses', () => {
  const custom = createTracker({
    ...testOptions,
    settings: {
      title: 'Grants',
      statuses: [
        { name: 'Sent', kind: 'waiting', tone: 'indigo', meaning: 'the form is in.' },
        { name: 'Panel', kind: 'live', tone: 'violet', meaning: 'experts are reading it.' },
      ],
      sources: [{ name: 'Foundation', covers: 'private foundations' }],
    },
  });

  const rows = async (): Promise<unknown> =>
    (await requestTo(custom, '/applications/rows', {})).json();

  beforeEach(async () => {
    await clearTracker();
  });

  it('starts new rows with the first status', async () => {
    await requestTo(custom, '/applications', { form: { company: 'Acme', role: 'Research' } });

    expect(await rows()).toMatchObject([{ company: 'Acme', status: 'Sent' }]);
  });

  it('accepts its own statuses and refuses the usual ones', async () => {
    const { id } = await seedApplication();
    const change = (status: string) =>
      requestTo(custom, `/applications/${id}`, { method: 'PATCH', json: { status } });

    expect((await change('Panel')).status).toBe(200);
    expect((await change('Interview')).status).toBe(400);
  });

  it('teaches them to Claude', async () => {
    const page = await (await requestTo(custom, '/claude')).text();

    expect(page).toContain('- Panel: experts are reading it.');
    expect(page).toContain('- Foundation: private foundations');
    expect(page).not.toContain('Interview:');
  });

  it('keeps showing a row whose status is no longer in the settings', async () => {
    await seedApplication({ status: 'Interview' });

    expect(await rows()).toMatchObject([{ status: 'Interview', quiet: false }]);
    expect((await requestTo(custom, '/applications/statistics')).status).toBe(200);
  });
});
