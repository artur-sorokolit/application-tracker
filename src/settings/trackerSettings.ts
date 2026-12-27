import { z } from 'zod';

export const STATUS_KINDS = ['waiting', 'silent', 'live', 'finished'] as const;
export const TONES = ['indigo', 'teal', 'violet', 'green', 'red', 'amber', 'grey'] as const;

const nameSchema = z.string().trim().min(1).max(40);

const statusSchema = z.strictObject({
  name: nameSchema,
  kind: z.enum(STATUS_KINDS),
  tone: z.enum(TONES),
  meaning: z.string().trim().min(1),
});

const sourceSchema = z.strictObject({
  name: nameSchema,
  covers: z.string().trim().min(1),
});

const isTimeZone = (value: string): boolean => {
  try {
    return Boolean(new Intl.DateTimeFormat('en', { timeZone: value }));
  } catch {
    return false;
  }
};

const haveOwnNames = (items: { name: string }[]): boolean =>
  new Set(items.map(({ name }) => name.toLowerCase())).size === items.length;

export const trackerSettingsSchema = z.strictObject({
  title: z.string().trim().min(1).max(60),
  timeZone: z.string().refine(isTimeZone, 'is not a known time zone'),
  staleAfterDays: z.number().int().positive(),
  statuses: z.array(statusSchema).min(1).refine(haveOwnNames, 'must have different names'),
  sources: z.array(sourceSchema).min(1).refine(haveOwnNames, 'must have different names'),
});

export type StatusKind = (typeof STATUS_KINDS)[number];
export type Tone = (typeof TONES)[number];
export type StatusDefinition = z.output<typeof statusSchema>;
export type SourceDefinition = z.output<typeof sourceSchema>;
export type TrackerSettings = z.output<typeof trackerSettingsSchema>;
