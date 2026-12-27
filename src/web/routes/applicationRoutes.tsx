import { Hono, type Context } from 'hono';
import { applicationRows } from '../../applications/applicationRow';
import type { UpdateOutcome } from '../../applications/applicationTracker';
import { summarize } from '../../applications/applicationSummary';
import { TrackerProblem } from '../../applications/trackerProblem';
import { cellEdit, describeProblems, historyQuery, newApplicationForm, rowIdParam } from '../forms';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { ArchivedApplicationsPage } from '../pages/ArchivedApplicationsPage';
import { HistoryPage } from '../pages/HistoryPage';
import { NewApplicationPage } from '../pages/NewApplicationPage';
import { StatisticsPage } from '../pages/StatisticsPage';
import type { TrackerEnv } from '../trackerEnv';
import type { TrackerRuntime } from '../trackerRuntime';

const HISTORY_SIZE = 200;

const missingRow = () => new TrackerProblem('not_found', 'This application does not exist.');

const requireRowId = (raw: string): number => {
  const parsed = rowIdParam.safeParse(raw);
  if (!parsed.success) {
    throw missingRow();
  }
  return parsed.data;
};

const requireFound = ({ outcome }: UpdateOutcome): void => {
  if (outcome === 'not_found') {
    throw missingRow();
  }
};

const textFields = (form: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(form).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  );

const jsonBody = (c: Context): Promise<unknown> => c.req.json().catch(() => undefined);

export const applicationRoutes = ({
  settings,
  schemas,
  calendar,
  render,
  open,
}: TrackerRuntime) => {
  const { statuses } = settings;
  const cellEditSchema = cellEdit(schemas);
  const newApplicationSchema = newApplicationForm(schemas);

  return new Hono<TrackerEnv>()
    .get('/', async (c) => {
      const { tracker, today } = open(c, 'web');
      const { byStatus } = summarize(await tracker.list(), statuses, today);
      return render(c, {
        title: 'Applications',
        bundle: 'applications',
        fullSize: true,
        content: <ApplicationsPage settings={settings} byStatus={byStatus} />,
      });
    })
    .get('/new', (c) =>
      render(c, {
        title: 'New application',
        content: <NewApplicationPage settings={settings} today={calendar.today()} />,
      })
    )
    .post('/', async (c) => {
      const { tracker, today } = open(c, 'web');
      const values = textFields(await c.req.parseBody());
      const refuse = (status: 400 | 409, problems: string[]) =>
        render(c, {
          title: 'New application',
          status,
          content: (
            <NewApplicationPage
              settings={settings}
              today={today}
              values={values}
              problems={problems}
            />
          ),
        });
      const submitted = newApplicationSchema.safeParse(values);
      if (!submitted.success) {
        return refuse(400, describeProblems(submitted.error));
      }
      const [{ outcome, application }] = await tracker.add([submitted.data]);
      if (outcome === 'duplicate') {
        const place = application.archivedAt ? 'in the archive' : 'in the table';
        return refuse(409, [
          `${application.company}, ${application.role} is already ${place}. Tick "Separate vacancy" to add it anyway.`,
        ]);
      }
      return c.redirect(`${c.var.basePath}/applications`, 303);
    })
    .get('/rows', async (c) => {
      const { tracker, today } = open(c, 'web');
      return c.json(applicationRows(await tracker.list(), settings, today));
    })
    .get('/statistics', async (c) => {
      const { tracker, today } = open(c, 'web');
      const summary = summarize(await tracker.list(), statuses, today);
      return render(c, {
        title: 'Statistics',
        content: <StatisticsPage summary={summary} statuses={statuses} calendar={calendar} />,
      });
    })
    .get('/archive', async (c) => {
      const applications = await open(c, 'web').tracker.listArchived();
      return render(c, {
        title: 'Archived applications',
        content: (
          <ArchivedApplicationsPage
            applications={applications}
            statuses={statuses}
            calendar={calendar}
          />
        ),
      });
    })
    .get('/history', async (c) => {
      const { application } = historyQuery.parse(c.req.query());
      const changes = await open(c, 'web').tracker.changes({
        applicationId: application,
        limit: HISTORY_SIZE,
      });
      return render(c, {
        title: 'History of changes',
        content: <HistoryPage changes={changes} calendar={calendar} />,
      });
    })
    .post('/changes/:id/undo', async (c) => {
      await open(c, 'web').tracker.undo(requireRowId(c.req.param('id')));
      return c.redirect(`${c.var.basePath}/applications/history`, 303);
    })
    .patch('/:id', async (c) => {
      const { tracker, today } = open(c, 'web');
      const id = requireRowId(c.req.param('id'));
      const edit = cellEditSchema.safeParse(await jsonBody(c));
      if (!edit.success) {
        return c.text(describeProblems(edit.error).join('; '), 400);
      }
      const [outcome] = await tracker.update([{ id, patch: edit.data }]);
      requireFound(outcome);
      const rows = applicationRows(await tracker.list(), settings, today);
      return c.json(rows.find((row) => row.id === id) ?? null);
    })
    .put('/:id/archive', async (c) => {
      const [outcome] = await open(c, 'web').tracker.archive([requireRowId(c.req.param('id'))]);
      requireFound(outcome);
      return c.body(null, 204);
    })
    .delete('/:id/archive', async (c) => {
      const [outcome] = await open(c, 'web').tracker.restore([requireRowId(c.req.param('id'))]);
      requireFound(outcome);
      return c.body(null, 204);
    })
    .post('/:id/restore', async (c) => {
      const [outcome] = await open(c, 'web').tracker.restore([requireRowId(c.req.param('id'))]);
      requireFound(outcome);
      return c.redirect(`${c.var.basePath}/applications/archive`, 303);
    });
};
