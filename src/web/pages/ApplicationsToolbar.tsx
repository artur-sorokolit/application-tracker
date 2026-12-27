import type { ApplicationSummary } from '../../applications/applicationSummary';
import { pipelineOrder } from '../../settings/statuses';
import type { TrackerSettings } from '../../settings/trackerSettings';

interface ApplicationsToolbarProps extends Pick<ApplicationSummary, 'byStatus'> {
  settings: TrackerSettings;
}

export const ApplicationsToolbar = ({
  settings: { statuses, sources, staleAfterDays },
  byStatus,
}: ApplicationsToolbarProps) => (
  <form id="filters" role="search">
    <fieldset class="pipeline">
      <legend class="visually-hidden">Status</legend>
      {pipelineOrder(statuses).map(({ name, tone }) => (
        <label class={`stage tone-${tone}`}>
          <input class="visually-hidden" type="checkbox" name="status" value={name} />
          <span class="stage-bar" />
          <strong class="stage-count">{byStatus[name]}</strong>
          {name}
        </label>
      ))}
    </fieldset>
    <div class="toolbar">
      <input type="search" name="search" placeholder="Company, role or notes" aria-label="Search" />
      <select name="source" aria-label="Source">
        <option value="">All sources</option>
        {sources.map(({ name }) => (
          <option>{name}</option>
        ))}
      </select>
      <label class="button toggle">
        <input
          class="visually-hidden"
          type="checkbox"
          name="quiet"
          value={String(staleAfterDays)}
        />
        Quiet for {staleAfterDays}+ days
      </label>
      <label class="button toggle">
        <input class="visually-hidden" type="checkbox" name="threads" id="show-thread-ids" />
        Thread IDs
      </label>
      <button type="reset" class="button quiet clear">
        Clear
      </button>
      <output id="shown-count" />
    </div>
  </form>
);
