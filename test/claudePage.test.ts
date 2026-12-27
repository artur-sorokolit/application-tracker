import { beforeEach, describe, expect, it } from 'vitest';
import { clearTracker, request } from './trackerFixture';

const pageText = async (path: string) => (await request(path)).text();

describe('Claude connection page', () => {
  beforeEach(async () => {
    await clearTracker();
  });

  it('gives the connector address and a ready prompt', async () => {
    const page = await pageText('/claude');

    expect(page).toContain('https://tracker.test/mcp');
    expect(page).toContain('get_tracker_guide');
  });

  it('keeps the notes that Claude reads', async () => {
    const response = await request('/claude/notes', {
      form: { content: 'Reply to Globex on Monday' },
    });

    expect(response.status).toBe(303);
    expect(await pageText('/claude')).toContain('Reply to Globex on Monday');
  });

  it('refuses notes that are too long and says so', async () => {
    const response = await request('/claude/notes', { form: { content: 'a'.repeat(20_001) } });

    expect(response.status).toBe(400);
    expect(await response.text()).toContain('content: ');
  });
});
