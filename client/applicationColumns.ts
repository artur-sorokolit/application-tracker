import { FIELD_LABELS, FIELD_LIMITS } from '../src/applications/application';
import type { ApplicationRow } from '../src/applications/applicationRow';
import { createCalendar } from '../src/calendar/calendar';
import { statusTone } from '../src/settings/statuses';
import type { ClientSettings } from '../src/web/clientSettings';
import type { GridColumn } from './dataGrid';

type DateField = 'appliedOn' | 'lastActivityOn';

const element = (tag: 'div' | 'span' | 'small', className: string, text: string): HTMLElement => {
  const created = document.createElement(tag);
  created.className = className;
  created.textContent = text;
  return created;
};

const companyCell = ({ company, repeated }: ApplicationRow): HTMLElement => {
  const cell = element('div', 'grid-text lead', company);
  if (repeated) {
    cell.append(element('small', 'repeated', 'Possible duplicate'));
  }
  return cell;
};

const idleCell = ({ idleDays, quiet }: ApplicationRow): HTMLElement =>
  element('span', quiet ? 'gone-quiet' : 'muted', idleDays === null ? '' : `${idleDays} d`);

const mutedCell =
  (field: 'source' | 'notes') =>
  ({ [field]: text }: ApplicationRow): HTMLElement => {
    const cell = element('div', 'grid-text muted', text ?? '');
    cell.title = text ?? '';
    return cell;
  };

const gmailCell = ({ gmailUrl }: ApplicationRow): HTMLElement => {
  if (!gmailUrl) {
    return element('span', '', '');
  }
  const link = document.createElement('a');
  link.href = gmailUrl;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = 'Open';
  link.addEventListener('click', (event) => event.stopPropagation());
  return link;
};

export const applicationColumns = ({
  timeZone,
  statuses,
  sources,
}: ClientSettings): GridColumn<ApplicationRow>[] => {
  const calendar = createCalendar(timeZone);

  const statusCell = ({ status }: ApplicationRow): HTMLElement =>
    element('span', `pill tone-${statusTone(statuses, status)}`, status);

  const dateCell =
    (field: DateField) =>
    ({ [field]: date }: ApplicationRow): HTMLElement =>
      element('span', 'date', date === null ? '' : calendar.day(date));

  return [
    {
      field: 'company',
      title: FIELD_LABELS.company,
      width: 170,
      pinned: true,
      editing: { kind: 'text', maxLength: FIELD_LIMITS.company },
      render: companyCell,
    },
    {
      field: 'role',
      title: FIELD_LABELS.role,
      width: 230,
      editing: { kind: 'text', maxLength: FIELD_LIMITS.role },
    },
    {
      field: 'status',
      title: FIELD_LABELS.status,
      width: 130,
      editing: { kind: 'choice', choices: statuses.map(({ name }) => name) },
      render: statusCell,
    },
    {
      field: 'appliedOn',
      title: FIELD_LABELS.appliedOn,
      width: 110,
      editing: { kind: 'date' },
      render: dateCell('appliedOn'),
    },
    {
      field: 'lastActivityOn',
      title: FIELD_LABELS.lastActivityOn,
      width: 130,
      editing: { kind: 'date' },
      render: dateCell('lastActivityOn'),
    },
    { field: 'idleDays', title: 'Idle', width: 80, numeric: true, render: idleCell },
    {
      field: 'nextStep',
      title: FIELD_LABELS.nextStep,
      width: 250,
      editing: { kind: 'long', maxLength: FIELD_LIMITS.nextStep },
    },
    {
      field: 'source',
      title: FIELD_LABELS.source,
      width: 125,
      editing: { kind: 'choice', choices: sources, optional: true },
      render: mutedCell('source'),
    },
    {
      field: 'gmailUrl',
      title: FIELD_LABELS.gmailUrl,
      width: 85,
      editing: { kind: 'text' },
      render: gmailCell,
    },
    {
      field: 'notes',
      title: FIELD_LABELS.notes,
      width: 340,
      editing: { kind: 'long', maxLength: FIELD_LIMITS.notes },
      render: mutedCell('notes'),
    },
    {
      field: 'threadIds',
      title: FIELD_LABELS.threadIds,
      width: 220,
      hidden: true,
      editing: { kind: 'text' },
    },
  ];
};
