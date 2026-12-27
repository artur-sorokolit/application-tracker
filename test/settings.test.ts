import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../src/settings/defaultSettings';
import { loadSettings } from '../src/settings/loadSettings';
import { pipelineOrder, statusKind, statusTone } from '../src/settings/statuses';
import type { StatusDefinition } from '../src/settings/trackerSettings';

const applied: StatusDefinition = {
  name: 'Applied',
  kind: 'waiting',
  tone: 'indigo',
  meaning: 'sent',
};

describe('settings of the tracker', () => {
  it('uses the defaults for everything that is not given', () => {
    const settings = loadSettings({ timeZone: 'Europe/Kyiv' });

    expect(settings).toEqual({ ...DEFAULT_SETTINGS, timeZone: 'Europe/Kyiv' });
  });

  it.each([
    ['an unknown time zone', { timeZone: 'Europe/Londn' }, 'timeZone'],
    ['no statuses', { statuses: [] }, 'statuses'],
    ['two statuses with one name', { statuses: [applied, applied] }, 'statuses'],
    ['a zero number of days', { staleAfterDays: 0 }, 'staleAfterDays'],
  ])('refuses %s and names the setting', (_case, overrides, setting) => {
    expect(() => loadSettings(overrides)).toThrow(setting);
  });
});

describe('statuses', () => {
  it('puts the ones closest to a job first', () => {
    expect(pipelineOrder(DEFAULT_SETTINGS.statuses).map(({ name }) => name)).toEqual([
      'Offer',
      'Interview',
      'In contact',
      'Applied',
      'No response',
      'Rejected',
      'Closed',
    ]);
  });

  it('still shows a row whose status was removed from the settings', () => {
    expect(statusTone([applied], 'Ghosted')).toBe('grey');
    expect(statusKind([applied], 'Ghosted')).toBe('finished');
  });
});
