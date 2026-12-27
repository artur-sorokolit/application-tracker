import type { ApplicationChange } from '../../applications/applicationRepository';
import type { Calendar } from '../../calendar/calendar';
import { describeChange } from './describeChange';

interface ChangeDetailsProps {
  change: ApplicationChange;
  calendar: Calendar;
}

export const ChangeDetails = ({ change, calendar }: ChangeDetailsProps) => {
  if (change.before === null) {
    return <>Added to the table</>;
  }
  if (change.after.archivedAt !== undefined) {
    return <>{change.after.archivedAt ? 'Moved to the archive' : 'Restored from the archive'}</>;
  }
  return (
    <ul class="change">
      {describeChange(change, calendar).map(({ label, before, after }) => (
        <li>
          <span class="muted">{label}:</span> <del>{before}</del> <ins>{after}</ins>
        </li>
      ))}
    </ul>
  );
};
