import type { ApplicationSummary } from '../../applications/applicationSummary';
import type { TrackerSettings } from '../../settings/trackerSettings';
import { clientSettings } from '../clientSettings';
import { ApplicationsToolbar } from './ApplicationsToolbar';
import { PageHead } from './PageHead';

interface ApplicationsPageProps extends Pick<ApplicationSummary, 'byStatus'> {
  settings: TrackerSettings;
}

export const ApplicationsPage = ({ settings, byStatus }: ApplicationsPageProps) => (
  <>
    <PageHead title="Applications">
      <a class="button quiet" href="applications/statistics">
        Statistics
      </a>
      <a class="button quiet" href="applications/history">
        History
      </a>
      <a class="button quiet" href="applications/archive">
        Archive
      </a>
      <a class="button primary" href="applications/new">
        Add application
      </a>
    </PageHead>
    <ApplicationsToolbar settings={settings} byStatus={byStatus} />
    <div
      id="applications-grid"
      class="card"
      data-settings={JSON.stringify(clientSettings(settings))}
    />
    <p class="grid-help">
      Click a cell to edit it. Enter saves (Shift+Enter in long text), Esc cancels, Tab goes on.
    </p>
    <div id="toast" role="status" hidden />
  </>
);
