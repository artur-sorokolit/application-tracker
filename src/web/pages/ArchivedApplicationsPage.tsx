import type { Application } from '../../applications/application';
import type { Calendar } from '../../calendar/calendar';
import type { StatusDefinition } from '../../settings/trackerSettings';
import { BackToTable } from './BackToTable';
import { StatusTag } from './StatusTag';

interface ArchivedApplicationsPageProps {
  applications: Application[];
  statuses: readonly StatusDefinition[];
  calendar: Calendar;
}

export const ArchivedApplicationsPage = ({
  applications,
  statuses,
  calendar,
}: ArchivedApplicationsPageProps) => (
  <>
    <BackToTable title="Archived applications" />
    {applications.length === 0 ? (
      <p class="card empty">The archive is empty.</p>
    ) : (
      <div class="card table-card">
        <table class="stacking">
          <thead>
            <tr>
              <th>Company</th>
              <th>Role</th>
              <th>Status</th>
              <th>Archived</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {applications.map(({ id, company, role, status, archivedAt }) => (
              <tr>
                <td class="lead">{company}</td>
                <td>{role}</td>
                <td>
                  <StatusTag status={status} statuses={statuses} />
                </td>
                <td class="date" data-label="Archived">
                  {archivedAt && calendar.time(archivedAt)}
                </td>
                <td class="row-action">
                  <form method="post" action={`applications/${id}/restore`}>
                    <button type="submit" class="button small">
                      Restore
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </>
);
