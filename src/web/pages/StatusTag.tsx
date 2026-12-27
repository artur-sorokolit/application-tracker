import { statusTone } from '../../settings/statuses';
import type { StatusDefinition } from '../../settings/trackerSettings';

interface StatusTagProps {
  status: string;
  statuses: readonly StatusDefinition[];
}

export const StatusTag = ({ status, statuses }: StatusTagProps) => (
  <span class={`pill tone-${statusTone(statuses, status)}`}>{status}</span>
);
