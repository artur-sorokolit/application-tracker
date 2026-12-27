import { idleDays } from '../calendar/idleDays';
import { statusKind } from '../settings/statuses';
import type { TrackerSettings } from '../settings/trackerSettings';
import type { Application, ApplicationFields } from './application';
import { repeatedVacancyIds } from './sameVacancy';

export interface ApplicationRow extends Omit<ApplicationFields, 'threadIds'> {
  id: number;
  threadIds: string;
  idleDays: number | null;
  quiet: boolean;
  repeated: boolean;
}

export const applicationRows = (
  applications: Application[],
  { statuses, staleAfterDays }: Pick<TrackerSettings, 'statuses' | 'staleAfterDays'>,
  today: string
): ApplicationRow[] => {
  const repeatedIds = repeatedVacancyIds(applications);
  return applications.map(
    ({ createdAt: _createdAt, updatedAt: _updatedAt, archivedAt: _archivedAt, ...fields }) => {
      const idle = idleDays(fields.lastActivityOn, today);
      const isWaiting = statusKind(statuses, fields.status) === 'waiting';
      return {
        ...fields,
        threadIds: fields.threadIds.join(', '),
        idleDays: idle,
        quiet: isWaiting && idle !== null && idle >= staleAfterDays,
        repeated: repeatedIds.has(fields.id),
      };
    }
  );
};
