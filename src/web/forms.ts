import { z } from 'zod';
import type { ApplicationSchemas } from '../applications/applicationSchemas';
import { trackerNoteSchema } from '../applications/trackerNotes';

const submittedFields = z.record(z.string(), z.string());

const splitThreadIds = (value: string): string[] => value.split(/[\s,]+/).filter(Boolean);

const REQUIRED_FIELDS = ['company', 'role', 'status'];

const cellValue = ([field, value]: [string, string]): [string, unknown] => {
  if (field === 'threadIds') {
    return [field, splitThreadIds(value)];
  }
  return [field, REQUIRED_FIELDS.includes(field) ? value : value.trim() || null];
};

export const cellEdit = ({ patch }: ApplicationSchemas) =>
  submittedFields
    .transform((fields) => Object.fromEntries(Object.entries(fields).map(cellValue)))
    .pipe(patch.strict());

export const newApplicationForm = ({ draft }: ApplicationSchemas) =>
  submittedFields
    .transform(({ allowDuplicate, ...fields }): unknown => ({
      allowDuplicate: allowDuplicate === 'on',
      draft: {
        ...Object.fromEntries(Object.entries(fields).filter(([, value]) => value.trim() !== '')),
        ...(fields.appliedOn ? { lastActivityOn: fields.appliedOn } : {}),
      },
    }))
    .pipe(z.object({ allowDuplicate: z.boolean(), draft: draft.strict() }));

export const rowIdParam = z.coerce.number().int().positive();

export const historyQuery = z.object({ application: rowIdParam.optional().catch(undefined) });

export const notesForm = z.object({ content: trackerNoteSchema });

export const describeProblems = (error: z.ZodError): string[] =>
  error.issues.map(({ path, message }) =>
    path.length > 0 ? `${path.join('.')}: ${message}` : message
  );
