import { z } from 'zod';
import { DEFAULT_SETTINGS } from './defaultSettings';
import { trackerSettingsSchema, type TrackerSettings } from './trackerSettings';

export const loadSettings = (overrides: Partial<TrackerSettings> = {}): TrackerSettings => {
  const parsed = trackerSettingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...overrides });
  if (!parsed.success) {
    throw new Error(`The tracker settings are not valid:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
};
