import type { Context } from 'hono';
import type { ChangeAuthor, ChangeChannel } from '../applications/applicationRepository';
import {
  createApplicationSchemas,
  type ApplicationSchemas,
} from '../applications/applicationSchemas';
import { ApplicationTracker } from '../applications/applicationTracker';
import type { TrackerNotes } from '../applications/trackerNotes';
import { createCalendar, type Calendar } from '../calendar/calendar';
import type { TrackerSettings } from '../settings/trackerSettings';
import { createDb } from '../storage/createDb';
import { D1ApplicationRepository } from '../storage/d1ApplicationRepository';
import { D1TrackerNotes } from '../storage/d1TrackerNotes';
import type { NavigationLink } from './navigation';
import { createPageRenderer, type RenderPage } from './renderPage';
import type { TrackerEnv } from './trackerEnv';

export interface OpenTracker {
  tracker: ApplicationTracker;
  notes: TrackerNotes;
  author: ChangeAuthor;
  today: string;
}

export interface TrackerRuntime {
  settings: TrackerSettings;
  schemas: ApplicationSchemas;
  calendar: Calendar;
  render: RenderPage;
  open(c: Context<TrackerEnv>, channel: ChangeChannel): OpenTracker;
}

export interface TrackerRuntimeOptions {
  settings: TrackerSettings;
  navigation: readonly NavigationLink[];
  database: (c: Context) => D1Database;
}

export const createTrackerRuntime = ({
  settings,
  navigation,
  database,
}: TrackerRuntimeOptions): TrackerRuntime => {
  const calendar = createCalendar(settings.timeZone);
  return {
    settings,
    calendar,
    schemas: createApplicationSchemas(settings),
    render: createPageRenderer({ title: settings.title, navigation }),
    open: (c, channel) => {
      const db = createDb(database(c));
      const author = { email: c.var.signedInEmail, channel };
      return {
        tracker: new ApplicationTracker(new D1ApplicationRepository(db), author),
        notes: new D1TrackerNotes(db),
        author,
        today: calendar.today(),
      };
    },
  };
};
