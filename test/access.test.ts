import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { beforeEach, describe, expect, it } from 'vitest';
import worker from '../src/worker';
import { clearTracker, ORIGIN, request, tracker } from './trackerFixture';

const form = { company: 'Acme', role: 'Engineer', status: 'Applied' };

describe('who may open the tracker', () => {
  beforeEach(async () => {
    await clearTracker();
  });

  it.each(['/', '/applications', '/applications/rows', '/claude', '/mcp', '/unknown'])(
    'keeps %s closed until somebody signs in',
    async (path) => {
      const response = await request(path, { email: null });

      expect(response.status).toBe(403);
      expect(await response.text()).toContain('Nobody is signed in');
    }
  );

  it.each([
    ['another site', { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' }],
    ['a page that hides where it comes from', { origin: '', 'sec-fetch-site': '' }],
  ])('refuses a form sent by %s', async (_case, headers) => {
    const response = await request('/applications', { form, headers });

    expect(response.status).toBe(403);
    expect(await tracker().list()).toEqual([]);
  });

  it('tells search engines and frames to stay away', async () => {
    const response = await request('/applications');

    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  });

  it('answers 404 for an unknown page', async () => {
    expect((await request('/unknown')).status).toBe(404);
  });
});

describe('the worker behind Cloudflare Access', () => {
  const open = (access?: CloudflareAccessContext) =>
    worker.fetch(
      new Request(`${ORIGIN}/applications`),
      env,
      Object.assign(Object.create(createExecutionContext()), {
        access,
      })
    );

  it('opens for a person whom Access let in', async () => {
    const response = await open({
      aud: 'app',
      getIdentity: async () => ({ email: 'owner@example.com' }),
    });

    expect(response.status).toBe(200);
  });

  it.each([
    ['Access is off', undefined],
    ['Access let in a machine without an email', { aud: 'app', getIdentity: async () => ({}) }],
    ['Access does not know who it is', { aud: 'app', getIdentity: async () => undefined }],
  ])('stays closed when %s', async (_case, access) => {
    expect((await open(access)).status).toBe(403);
  });
});
