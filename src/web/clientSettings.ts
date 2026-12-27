import type { StatusDefinition, TrackerSettings } from '../settings/trackerSettings';

export interface ClientSettings {
  timeZone: string;
  statuses: Pick<StatusDefinition, 'name' | 'tone'>[];
  sources: string[];
}

export const clientSettings = ({
  timeZone,
  statuses,
  sources,
}: TrackerSettings): ClientSettings => ({
  timeZone,
  statuses: statuses.map(({ name, tone }) => ({ name, tone })),
  sources: sources.map(({ name }) => name),
});
