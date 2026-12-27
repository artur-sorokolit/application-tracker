import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { filterApplications } from '../applications/applicationFilter';
import type { ChangeAuthor } from '../applications/applicationRepository';
import { threadIdsSchema, type ApplicationSchemas } from '../applications/applicationSchemas';
import { summarize } from '../applications/applicationSummary';
import type { ApplicationTracker } from '../applications/applicationTracker';
import { trackerNoteSchema, type TrackerNotes } from '../applications/trackerNotes';
import { statusNames } from '../settings/statuses';
import type { TrackerSettings } from '../settings/trackerSettings';
import { applicationView, outcomeView } from './applicationView';
import { trackerRules } from './trackerRules';

const MAX_ROWS_PER_CALL = 20;
const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

const rowId = z.number().int().positive();
const rowIds = z.array(rowId).min(1).max(MAX_ROWS_PER_CALL);

const readOnly = { readOnlyHint: true, openWorldHint: false };
const reversible = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };

const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] });
const data = (value: unknown) => text(JSON.stringify(value));

export interface TrackerToolsContext {
  settings: TrackerSettings;
  schemas: ApplicationSchemas;
  tracker: ApplicationTracker;
  notes: TrackerNotes;
  author: ChangeAuthor;
  today: string;
}

export const registerTrackerTools = (
  server: McpServer,
  { settings, schemas, tracker, notes, author, today }: TrackerToolsContext
): void => {
  server.registerTool(
    'get_tracker_guide',
    {
      title: 'Read the tracker guide',
      description:
        'Rules for keeping the job application table and the current notes (open conversations, follow-ups). Call this first in every conversation.',
      annotations: readOnly,
    },
    async () => {
      const note = await notes.current();
      const current = note
        ? `Updated ${note.createdAt.slice(0, 10)}\n\n${note.content}`
        : 'No notes yet.';
      return text(`${trackerRules(settings)}\n# Current notes\n\n${current}\n\nToday is ${today}.`);
    }
  );

  server.registerTool(
    'find_applications',
    {
      title: 'Find applications',
      description:
        'List applications, newest activity first. All conditions must match; without conditions the whole table comes back in pages. "total" is the number of matches. Match an email by threadIds first, then by search on the company name.',
      inputSchema: z.strictObject({
        search: z.string().max(200).optional().describe('Text in the company, role or notes'),
        threadIds: threadIdsSchema.optional().describe('Gmail thread ids, any of them matches'),
        statuses: z.array(schemas.status).min(1).optional(),
        source: schemas.source.optional(),
        minIdleDays: z.number().int().min(0).optional().describe('Days since the last activity'),
        archived: z.boolean().default(false).describe('Look among archived rows instead'),
        limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
        offset: z.number().int().min(0).default(0),
      }),
      annotations: readOnly,
    },
    async ({ archived, limit, offset, ...filter }) => {
      const rows = archived ? await tracker.listArchived() : await tracker.list();
      const matches = filterApplications(rows, filter, today);
      const page = matches.slice(offset, offset + limit);
      return data({
        total: matches.length,
        applications: page.map((application) => applicationView(application, today)),
      });
    }
  );

  server.registerTool(
    'get_tracker_summary',
    {
      title: 'Get totals',
      description: `Totals by status, source and month. "live" counts ${statusNames(settings.statuses, 'live').join(', ')}; "replyRate" also counts ${statusNames(settings.statuses, 'finished').join(', ')}.`,
      annotations: readOnly,
    },
    async () => data(summarize(await tracker.list(), settings.statuses, today))
  );

  server.registerTool(
    'add_applications',
    {
      title: 'Add applications',
      description:
        'Add new rows. A row that shares a Gmail thread or the same company and role with an existing one is not added: the answer says "duplicate" and returns the existing row, which should be updated instead.',
      inputSchema: z.strictObject({
        applications: z
          .array(
            schemas.draft
              .extend({
                allowDuplicate: z
                  .boolean()
                  .default(false)
                  .describe('True only for a separate vacancy or a new attempt'),
              })
              .strict()
          )
          .min(1)
          .max(MAX_ROWS_PER_CALL),
      }),
      annotations: reversible,
    },
    async ({ applications }) => {
      const outcomes = await tracker.add(
        applications.map(({ allowDuplicate, ...draft }) => ({ draft, allowDuplicate }))
      );
      return data(outcomes.map((outcome) => outcomeView(outcome, today)));
    }
  );

  server.registerTool(
    'update_applications',
    {
      title: 'Update applications',
      description:
        'Change fields of existing rows. Send only the fields that change; null clears a field. addThreadIds links more emails, threadIds replaces the whole list.',
      inputSchema: z.strictObject({
        updates: z
          .array(
            schemas.patch.extend({ id: rowId, addThreadIds: threadIdsSchema.optional() }).strict()
          )
          .min(1)
          .max(MAX_ROWS_PER_CALL),
      }),
      annotations: reversible,
    },
    async ({ updates }) => {
      const outcomes = await tracker.update(
        updates.map(({ id, addThreadIds, ...patch }) => ({ id, patch, addThreadIds }))
      );
      return data(outcomes.map((outcome) => outcomeView(outcome, today)));
    }
  );

  server.registerTool(
    'archive_applications',
    {
      title: 'Archive applications',
      description:
        'Hide rows from the table. Only when the person asks for it. Archived rows can be restored.',
      inputSchema: z.strictObject({ ids: rowIds }),
      annotations: reversible,
    },
    async ({ ids }) => {
      const outcomes = await tracker.archive(ids);
      return data(outcomes.map((outcome) => outcomeView(outcome, today)));
    }
  );

  server.registerTool(
    'restore_applications',
    {
      title: 'Restore applications',
      description: 'Return archived rows to the table.',
      inputSchema: z.strictObject({ ids: rowIds }),
      annotations: reversible,
    },
    async ({ ids }) => {
      const outcomes = await tracker.restore(ids);
      return data(outcomes.map((outcome) => outcomeView(outcome, today)));
    }
  );

  server.registerTool(
    'list_changes',
    {
      title: 'Read the change history',
      description: 'Who changed what and when, newest first, for one row or for the whole table.',
      inputSchema: z.strictObject({
        applicationId: rowId.optional(),
        limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
      }),
      annotations: readOnly,
    },
    async (filter) => data(await tracker.changes(filter))
  );

  server.registerTool(
    'undo_change',
    {
      title: 'Undo a change',
      description:
        'Return the previous values of one change from list_changes. Undoing the creation of a row archives it.',
      inputSchema: z.strictObject({ changeId: rowId }),
      annotations: reversible,
    },
    async ({ changeId }) => data(outcomeView(await tracker.undo(changeId), today))
  );

  server.registerTool(
    'update_tracker_notes',
    {
      title: 'Replace the current notes',
      description:
        'Replace the notes that get_tracker_guide returns. Read them first and send the full new text: whatever is left out is gone from the current version.',
      inputSchema: z.strictObject({ content: trackerNoteSchema }),
      annotations: reversible,
    },
    async ({ content }) => {
      await notes.replace(content, author);
      return data({ outcome: 'saved' });
    }
  );
};
