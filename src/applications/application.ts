export interface ApplicationFields {
  company: string;
  role: string;
  status: string;
  appliedOn: string | null;
  lastActivityOn: string | null;
  nextStep: string | null;
  source: string | null;
  gmailUrl: string | null;
  notes: string | null;
  threadIds: string[];
}

export type ApplicationPatch = Partial<ApplicationFields>;

export interface Application extends ApplicationFields {
  id: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export const FIELD_LIMITS = { company: 120, role: 200, nextStep: 500, notes: 2000 } as const;

export const FIELD_LABELS: Record<keyof ApplicationFields, string> = {
  company: 'Company',
  role: 'Role',
  status: 'Status',
  appliedOn: 'Applied',
  lastActivityOn: 'Last activity',
  nextStep: 'Next step',
  source: 'Source',
  gmailUrl: 'Gmail',
  notes: 'Notes',
  threadIds: 'Thread IDs',
};
