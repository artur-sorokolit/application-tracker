import { daysBetween } from '../calendar/idleDays';
import { statusKind } from '../settings/statuses';
import type { StatusDefinition, StatusKind } from '../settings/trackerSettings';
import type { Application } from './application';

export type SummaryInput = Pick<Application, 'status' | 'appliedOn' | 'source'>;

export interface SourceSummary {
  source: string;
  total: number;
  live: number;
  replied: number;
}

export interface MonthSummary {
  month: string | null;
  total: number;
  byStatus: Record<string, number>;
}

export interface ApplicationSummary {
  tracked: number;
  waiting: number;
  live: number;
  liveRate: number;
  replyRate: number;
  appliedLastWeek: number;
  byStatus: Record<string, number>;
  bySource: SourceSummary[];
  byMonth: MonthSummary[];
}

const WEEK_DAYS = 7;
const NO_SOURCE = 'Unknown';

const share = (part: number, whole: number): number => (whole === 0 ? 0 : part / whole);

const newestMonthFirst = (a: MonthSummary, b: MonthSummary): number =>
  (b.month ?? '').localeCompare(a.month ?? '');

export const summarize = (
  rows: SummaryInput[],
  statuses: readonly StatusDefinition[],
  today: string
): ApplicationSummary => {
  const count = (group: SummaryInput[], ...kinds: StatusKind[]): number =>
    group.filter(({ status }) => kinds.includes(statusKind(statuses, status))).length;

  const countByStatus = (group: SummaryInput[]): Record<string, number> =>
    Object.fromEntries(
      statuses.map(({ name }) => [name, group.filter(({ status }) => status === name).length])
    );

  const live = count(rows, 'live');
  return {
    tracked: rows.length,
    waiting: count(rows, 'waiting'),
    live,
    liveRate: share(live, rows.length),
    replyRate: share(count(rows, 'live', 'finished'), rows.length),
    appliedLastWeek: rows.filter(
      ({ appliedOn }) => appliedOn !== null && daysBetween(appliedOn, today) < WEEK_DAYS
    ).length,
    byStatus: countByStatus(rows),
    bySource: [...Map.groupBy(rows, ({ source }) => source ?? NO_SOURCE)]
      .map(([source, group]) => ({
        source,
        total: group.length,
        live: count(group, 'live'),
        replied: count(group, 'live', 'finished'),
      }))
      .sort((a, b) => b.total - a.total),
    byMonth: [...Map.groupBy(rows, ({ appliedOn }) => appliedOn?.slice(0, 7) ?? null)]
      .map(([month, group]) => ({
        month,
        total: group.length,
        byStatus: countByStatus(group),
      }))
      .sort(newestMonthFirst),
  };
};
