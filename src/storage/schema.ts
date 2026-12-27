import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { TrackedPatch } from '../applications/applicationRepository';
import { isoNow } from './sqlTime';

export const applications = sqliteTable(
  'applications',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    company: text('company').notNull(),
    role: text('role').notNull(),
    status: text('status').notNull(),
    appliedOn: text('applied_on'),
    lastActivityOn: text('last_activity_on'),
    nextStep: text('next_step'),
    source: text('source'),
    gmailUrl: text('gmail_url'),
    notes: text('notes'),
    threadIds: text('thread_ids', { mode: 'json' }).$type<string[]>().notNull(),
    createdAt: text('created_at').notNull().default(isoNow),
    updatedAt: text('updated_at').notNull().default(isoNow),
    archivedAt: text('archived_at'),
  },
  (table) => [index('idx_applications_last_activity').on(table.lastActivityOn)]
);

export const applicationChanges = sqliteTable(
  'application_changes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    applicationId: integer('application_id')
      .notNull()
      .references(() => applications.id, { onDelete: 'cascade' }),
    createdAt: text('created_at').notNull().default(isoNow),
    authorEmail: text('author_email').notNull(),
    channel: text('channel', { enum: ['web', 'claude'] }).notNull(),
    before: text('before', { mode: 'json' }).$type<TrackedPatch>(),
    after: text('after', { mode: 'json' }).$type<TrackedPatch>().notNull(),
  },
  (table) => [index('idx_application_changes_application').on(table.applicationId)]
);

export const trackerNotes = sqliteTable('tracker_notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  createdAt: text('created_at').notNull().default(isoNow),
  authorEmail: text('author_email').notNull(),
  channel: text('channel', { enum: ['web', 'claude'] }).notNull(),
  content: text('content').notNull(),
});
