import { describe, expect, it } from 'vitest';
import { request } from './trackerFixture';

const PAGES = ['/applications', '/applications/statistics', '/claude'];

const pathsIn = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map(([, name]) => `/assets/${name}`);

const pageAssets = async (path: string) =>
  pathsIn(await (await request(path)).text(), /(?:href|src)="assets\/([^"]+)"/g);

describe('styles, scripts and fonts', () => {
  it.each(PAGES)('serves everything that %s links to', async (path) => {
    const paths = await pageAssets(path);

    expect(paths.some((asset) => asset.endsWith('.css'))).toBe(true);
    for (const asset of paths) {
      const response = await request(asset);
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toMatch(/^text\/(javascript|css)/);
    }
  });

  it('opens pages in the standards mode of the browser', async () => {
    expect(await (await request('/applications/new')).text()).toMatch(/^<!doctype html>/i);
  });

  it('serves the fonts that the styles ask for', async () => {
    const [stylesheet] = await pageAssets('/applications/new');
    const fonts = pathsIn(await (await request(stylesheet)).text(), /url\("?\.\/([^")]+\.woff2)/g);

    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) {
      const response = await request(font);
      const signature = new TextDecoder().decode((await response.arrayBuffer()).slice(0, 4));
      expect(response.headers.get('content-type')).toBe('font/woff2');
      expect(signature).toBe('wOF2');
    }
  });

  it('talks to its own server only', async () => {
    const policy = (await request('/applications')).headers.get('content-security-policy');

    for (const directive of ['script-src', 'style-src', 'font-src', 'connect-src']) {
      expect(policy).toContain(`${directive} 'self'`);
    }
  });

  it('lets the browser keep assets but never pages', async () => {
    const [stylesheet] = await pageAssets('/applications/new');

    expect((await request('/applications/new')).headers.get('cache-control')).toBe('no-store');
    expect((await request(stylesheet)).headers.get('cache-control')).toBe(
      'private, max-age=31536000, immutable'
    );
  });

  it('never lets the browser keep a missing asset', async () => {
    const response = await request('/assets/other.js');

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('asks for a sign-in before it serves an asset', async () => {
    const [stylesheet] = await pageAssets('/applications/new');

    expect((await request(stylesheet, { email: null })).status).toBe(403);
  });
});
