import { FIELD_LABELS, FIELD_LIMITS } from '../../applications/application';
import type { TrackerSettings } from '../../settings/trackerSettings';
import { BackToTable } from './BackToTable';
import { Problems } from './Problems';

interface NewApplicationPageProps {
  settings: TrackerSettings;
  today: string;
  values?: Record<string, string>;
  problems?: string[];
}

export const NewApplicationPage = ({
  settings: { statuses, sources },
  today,
  values = {},
  problems = [],
}: NewApplicationPageProps) => (
  <>
    <BackToTable title="New application" />
    <Problems problems={problems} />
    <form class="card padded narrow" method="post" action="applications">
      <div class="fields">
        <label class="field">
          {FIELD_LABELS.company}
          <input
            name="company"
            value={values.company}
            maxlength={FIELD_LIMITS.company}
            required
            autofocus
          />
        </label>
        <label class="field">
          {FIELD_LABELS.role}
          <input name="role" value={values.role} maxlength={FIELD_LIMITS.role} required />
        </label>
        <label class="field">
          {FIELD_LABELS.status}
          <select name="status">
            {statuses.map(({ name }) => (
              <option selected={name === values.status}>{name}</option>
            ))}
          </select>
        </label>
        <label class="field">
          {FIELD_LABELS.appliedOn}
          <input type="date" name="appliedOn" value={values.appliedOn ?? today} />
        </label>
        <label class="field">
          {FIELD_LABELS.source}
          <select name="source">
            <option value="">None</option>
            {sources.map(({ name }) => (
              <option selected={name === values.source}>{name}</option>
            ))}
          </select>
        </label>
        <label class="field">
          Gmail link
          <input type="url" name="gmailUrl" value={values.gmailUrl} />
        </label>
        <label class="field whole-row">
          {FIELD_LABELS.nextStep}
          <input name="nextStep" value={values.nextStep} maxlength={FIELD_LIMITS.nextStep} />
        </label>
        <label class="field whole-row">
          {FIELD_LABELS.notes}
          <textarea name="notes" rows={4} maxlength={FIELD_LIMITS.notes}>
            {values.notes}
          </textarea>
        </label>
        <label class="check whole-row">
          <input type="checkbox" name="allowDuplicate" />
          Separate vacancy, add it even if it looks like a repeat
        </label>
      </div>
      <div class="form-actions">
        <button type="submit" class="button primary">
          Add application
        </button>
        <a class="button quiet" href="applications">
          Cancel
        </a>
      </div>
    </form>
  </>
);
