import type { TrackerSettings } from './trackerSettings';

export const DEFAULT_SETTINGS: TrackerSettings = {
  title: 'Job applications',
  timeZone: 'UTC',
  staleAfterDays: 21,
  statuses: [
    {
      name: 'Applied',
      kind: 'waiting',
      tone: 'indigo',
      meaning: 'sent, no answer from a person yet.',
    },
    {
      name: 'In contact',
      kind: 'live',
      tone: 'teal',
      meaning:
        'a person is talking to the job seeker. A recruiter who writes first starts a row here.',
    },
    {
      name: 'Interview',
      kind: 'live',
      tone: 'violet',
      meaning: 'a call or an interview is agreed or has happened.',
    },
    { name: 'Offer', kind: 'live', tone: 'green', meaning: 'an offer was made.' },
    {
      name: 'No response',
      kind: 'silent',
      tone: 'amber',
      meaning: 'nobody has answered for a long time.',
    },
    { name: 'Rejected', kind: 'finished', tone: 'red', meaning: 'they said no. Clear nextStep.' },
    {
      name: 'Closed',
      kind: 'finished',
      tone: 'grey',
      meaning: 'withdrawn or no longer relevant. Put the reason in notes and clear nextStep.',
    },
  ],
  sources: [
    {
      name: 'Company site',
      covers:
        "a company's own site and hiring systems such as Ashby, Greenhouse, Lever and Workable",
    },
    { name: 'Job board', covers: 'Indeed, Reed, Wellfound, Upwork and similar boards' },
    { name: 'Agency', covers: 'recruitment agencies' },
    { name: 'LinkedIn', covers: 'InMail and applications sent on LinkedIn' },
    { name: 'Direct email', covers: 'cold emails that the job seeker sent' },
  ],
};
