import { NOTES_LIMIT, type TrackerNote } from '../../applications/trackerNotes';
import type { Calendar } from '../../calendar/calendar';
import { CONNECTOR_PROMPT } from '../../connector/connectorPrompt';
import { trackerRules } from '../../connector/trackerRules';
import type { TrackerSettings } from '../../settings/trackerSettings';
import { CopyField } from './CopyField';
import { PageHead } from './PageHead';
import { Problems } from './Problems';

interface ClaudePageProps {
  settings: TrackerSettings;
  calendar: Calendar;
  connectorUrl: string;
  note?: TrackerNote;
  saved?: boolean;
  problems?: string[];
}

export const ClaudePage = ({
  settings,
  calendar,
  connectorUrl,
  note,
  saved = false,
  problems = [],
}: ClaudePageProps) => (
  <>
    <PageHead title="Connect Claude to the applications table" />
    <div class="card padded narrow">
      <ol class="steps">
        <li>
          Open claude.ai in a browser, then Settings, Connectors, Add custom connector.
          <div class="muted">Do it once. The phone and desktop apps pick the connector up.</div>
        </li>
        <li>
          Name it {settings.title} and paste this address:
          <CopyField id="connector-url" value={connectorUrl} />
        </li>
        <li>
          Press Connect and sign in with the same email you use here. Claude acts under your name in
          the history.
        </li>
        <li>
          Start a chat, or create a project, with this prompt:
          <CopyField id="prompt" value={CONNECTOR_PROMPT} rows={14} />
        </li>
      </ol>
    </div>
    <p class="page-about after-card">
      From time to time Claude asks to sign in again: open Settings, Connectors, pick this connector
      and press Connect.
    </p>
    <h2 class="section-title">Current notes</h2>
    <p class="page-about">
      Claude reads them before every task: open conversations, follow-ups, what to watch for. Claude
      can update them too.
    </p>
    {saved && <p class="notice">Saved. Claude reads the new text from the next task.</p>}
    <Problems problems={problems} />
    <form class="card padded narrow" method="post" action="claude/notes">
      <div class="field">
        <textarea name="content" rows={16} maxlength={NOTES_LIMIT} aria-label="Current notes">
          {note?.content}
        </textarea>
      </div>
      <div class="form-actions">
        <button type="submit" class="button primary">
          Save
        </button>
        {note && (
          <span class="muted">
            Last changed {calendar.time(note.createdAt)} by {note.author.email}
          </span>
        )}
      </div>
    </form>
    <details class="rules">
      <summary>Rules that Claude follows</summary>
      <p class="card padded narrow wrap">{trackerRules(settings)}</p>
    </details>
  </>
);
