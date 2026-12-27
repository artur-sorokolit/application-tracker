import type { TrackerSettings } from './src/settings/trackerSettings';

const settings: Partial<TrackerSettings> = {
  title: 'Job applications',
  timeZone: 'Europe/London',
  staleAfterDays: 21,
};

export default settings;
