import type { StatusDefinition, StatusKind, Tone } from './trackerSettings';

export const statusKind = (
  statuses: readonly Pick<StatusDefinition, 'name' | 'kind'>[],
  status: string
): StatusKind => statuses.find(({ name }) => name === status)?.kind ?? 'finished';

export const statusTone = (
  statuses: readonly Pick<StatusDefinition, 'name' | 'tone'>[],
  status: string
): Tone => statuses.find(({ name }) => name === status)?.tone ?? 'grey';

export const statusNames = (statuses: readonly StatusDefinition[], kind: StatusKind): string[] =>
  statuses.filter((status) => status.kind === kind).map(({ name }) => name);

export const pipelineOrder = (statuses: readonly StatusDefinition[]): StatusDefinition[] => [
  ...statuses.filter(({ kind }) => kind === 'live').toReversed(),
  ...statuses.filter(({ kind }) => kind !== 'live'),
];
