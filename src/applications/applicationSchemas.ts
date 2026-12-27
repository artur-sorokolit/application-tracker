import { z } from 'zod';
import type { TrackerSettings } from '../settings/trackerSettings';
import { FIELD_LIMITS } from './application';

const requiredText = (max: number) => z.string().trim().min(1, 'cannot be empty').max(max);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .overwrite((value) => value || null);

const threadId = z.string().regex(/^[0-9a-f]{10,32}$/, 'A Gmail thread id is a hex string');

export const threadIdsSchema = z
  .array(threadId)
  .max(50)
  .overwrite((ids) => [...new Set(ids)]);

export const createApplicationSchemas = ({
  statuses,
  sources,
}: Pick<TrackerSettings, 'statuses' | 'sources'>) => {
  const statusNames = statuses.map(({ name }) => name);
  const status = z.enum(statusNames);
  const source = z.enum(sources.map(({ name }) => name));

  const fields = z.object({
    company: requiredText(FIELD_LIMITS.company),
    role: requiredText(FIELD_LIMITS.role),
    status,
    appliedOn: z.iso.date().nullable(),
    lastActivityOn: z.iso.date().nullable(),
    nextStep: optionalText(FIELD_LIMITS.nextStep),
    source: source.nullable(),
    gmailUrl: z.url({ protocol: /^https$/, hostname: /^mail\.google\.com$/ }).nullable(),
    notes: optionalText(FIELD_LIMITS.notes),
    threadIds: threadIdsSchema,
  });

  const draft = fields.extend({
    status: status.default(statusNames[0]),
    appliedOn: fields.shape.appliedOn.default(null),
    lastActivityOn: fields.shape.lastActivityOn.default(null),
    nextStep: fields.shape.nextStep.default(null),
    source: fields.shape.source.default(null),
    gmailUrl: fields.shape.gmailUrl.default(null),
    notes: fields.shape.notes.default(null),
    threadIds: fields.shape.threadIds.default([]),
  });

  return { status, source, draft, patch: fields.partial() };
};

export type ApplicationSchemas = ReturnType<typeof createApplicationSchemas>;
