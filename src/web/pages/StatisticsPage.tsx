import type { ApplicationSummary } from '../../applications/applicationSummary';
import type { Calendar } from '../../calendar/calendar';
import type { StatusDefinition } from '../../settings/trackerSettings';
import { BackToTable } from './BackToTable';
import { StatusTag } from './StatusTag';

const percent = (share: number): string => `${Math.round(share * 100)}%`;

interface StatisticsPageProps {
  summary: ApplicationSummary;
  statuses: readonly StatusDefinition[];
  calendar: Calendar;
}

export const StatisticsPage = ({ summary, statuses, calendar }: StatisticsPageProps) => {
  const totals = [
    { label: 'Tracked', value: summary.tracked },
    { label: 'Sent in the last 7 days', value: summary.appliedLastWeek },
    { label: 'Waiting for an answer', value: summary.waiting },
    {
      label: 'Live conversations',
      value: summary.live,
      hint: `${percent(summary.liveRate)} of all`,
    },
    {
      label: 'Got any reply',
      value: percent(summary.replyRate),
      hint: 'rejections and closed included',
    },
  ];
  return (
    <>
      <BackToTable title="Statistics" />
      <dl class="card totals">
        {totals.map(({ label, value, hint }) => (
          <div>
            <dt>{label}</dt>
            <dd>
              {value}
              {hint && <small>{hint}</small>}
            </dd>
          </div>
        ))}
      </dl>
      <h2 class="section-title">By source</h2>
      <div class="card table-card narrow">
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th class="number">Sent</th>
              <th class="number">Any reply</th>
              <th class="number">Live now</th>
            </tr>
          </thead>
          <tbody>
            {summary.bySource.map(({ source, total, replied, live }) => (
              <tr>
                <td>{source}</td>
                <td class="number">{total}</td>
                <td class="number">{percent(replied / total)}</td>
                <td class="number">{live}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 class="section-title">By month</h2>
      <div class="card table-card">
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th class="number">Sent</th>
              {statuses.map(({ name }) => (
                <th class="number">
                  <StatusTag status={name} statuses={statuses} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {summary.byMonth.map(({ month, total, byStatus }) => (
              <tr>
                <td class="date">{month === null ? 'Undated' : calendar.month(month)}</td>
                <td class="number">{total}</td>
                {statuses.map(({ name }) => (
                  <td class="number">{byStatus[name]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
