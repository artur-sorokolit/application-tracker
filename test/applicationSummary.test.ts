import { describe, expect, it } from 'vitest';
import { summarize, type SummaryInput } from '../src/applications/applicationSummary';
import { DEFAULT_SETTINGS } from '../src/settings/defaultSettings';

const TODAY = '2026-12-27';

const row = (
  status: string,
  appliedOn: string | null = '2026-12-01',
  source: string | null = 'Company site'
): SummaryInput => ({ status, appliedOn, source });

const summaryOf = (rows: SummaryInput[]) => summarize(rows, DEFAULT_SETTINGS.statuses, TODAY);

describe('summarize', () => {
  it('keeps live conversations apart from replies of any kind', () => {
    const summary = summaryOf([
      row('Applied'),
      row('No response'),
      row('Rejected'),
      row('Closed'),
      row('Interview'),
    ]);

    expect(summary).toMatchObject({
      tracked: 5,
      waiting: 1,
      live: 1,
      liveRate: 0.2,
      replyRate: 0.6,
    });
  });

  it('follows the statuses from the settings', () => {
    const statuses = [
      { name: 'Sent', kind: 'waiting', tone: 'indigo', meaning: 'sent' },
      { name: 'Trial week', kind: 'live', tone: 'green', meaning: 'working together' },
    ] as const;

    const summary = summarize([row('Sent'), row('Trial week')], statuses, TODAY);

    expect(summary).toMatchObject({ waiting: 1, live: 1, byStatus: { Sent: 1, 'Trial week': 1 } });
  });

  it('counts what was sent in the last seven days, today included', () => {
    const summary = summaryOf([
      row('Applied', '2026-12-27'),
      row('Applied', '2026-12-21'),
      row('Applied', '2026-12-20'),
    ]);

    expect(summary.appliedLastWeek).toBe(2);
  });

  it('lists every status, even an empty one', () => {
    const { byStatus } = summaryOf([row('Applied')]);

    expect(byStatus.Applied).toBe(1);
    expect(byStatus.Offer).toBe(0);
  });

  it('compares the sources, the busiest first', () => {
    const { bySource } = summaryOf([
      row('Rejected', null, 'Agency'),
      row('In contact', null, 'LinkedIn'),
      row('Applied', null, 'LinkedIn'),
      row('Applied', null, null),
    ]);

    expect(bySource).toEqual([
      { source: 'LinkedIn', total: 2, live: 1, replied: 1 },
      { source: 'Agency', total: 1, live: 0, replied: 1 },
      { source: 'Unknown', total: 1, live: 0, replied: 0 },
    ]);
  });

  it('groups by the month of applying, newest first, undated last', () => {
    const { byMonth } = summaryOf([
      row('Applied', '2026-11-30'),
      row('Rejected', '2026-12-01'),
      row('Closed', null),
    ]);

    expect(byMonth.map(({ month, total }) => [month, total])).toEqual([
      ['2026-12', 1],
      ['2026-11', 1],
      [null, 1],
    ]);
  });

  it('has no rates before the first application', () => {
    expect(summaryOf([])).toMatchObject({ tracked: 0, replyRate: 0, liveRate: 0 });
  });
});
