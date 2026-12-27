import { FIELD_LABELS } from '../../applications/application';
import type { ApplicationChange } from '../../applications/applicationRepository';
import type { Calendar } from '../../calendar/calendar';

export interface ChangeLine {
  label: string;
  before: string;
  after: string;
}

const EMPTY = 'empty';

const LABELS = new Map<string, string>(Object.entries(FIELD_LABELS));

const DATE_FIELDS = ['appliedOn', 'lastActivityOn'];

export const describeChange = (
  { before, after }: ApplicationChange,
  calendar: Calendar
): ChangeLine[] => {
  const readable = (field: string, value: unknown): string => {
    const text = Array.isArray(value) ? value.join(', ') : String(value ?? '');
    if (text === '') {
      return EMPTY;
    }
    return DATE_FIELDS.includes(field) ? calendar.day(text) : text;
  };

  const previous: Record<string, unknown> = { ...before };
  return Object.entries(after).map(([field, value]) => ({
    label: LABELS.get(field) ?? field,
    before: readable(field, previous[field]),
    after: readable(field, value),
  }));
};
