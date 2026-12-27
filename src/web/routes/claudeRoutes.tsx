import { Hono, type Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { describeProblems, notesForm } from '../forms';
import { ClaudePage } from '../pages/ClaudePage';
import type { TrackerEnv } from '../trackerEnv';
import type { TrackerRuntime } from '../trackerRuntime';

interface NotesOutcome {
  status?: ContentfulStatusCode;
  saved?: boolean;
  problems?: string[];
}

export const claudeRoutes = ({ settings, calendar, render, open }: TrackerRuntime) => {
  const page = async (
    c: Context<TrackerEnv>,
    { status, saved, problems }: NotesOutcome
  ): Promise<Response> =>
    render(c, {
      title: 'Claude',
      bundle: 'claude',
      status,
      content: (
        <ClaudePage
          settings={settings}
          calendar={calendar}
          connectorUrl={new URL(`${c.var.basePath}/mcp`, c.req.url).href}
          note={await open(c, 'web').notes.current()}
          saved={saved}
          problems={problems}
        />
      ),
    });

  return new Hono<TrackerEnv>()
    .get('/', (c) => page(c, { saved: c.req.query('saved') === '1' }))
    .post('/notes', async (c) => {
      const { notes, author } = open(c, 'web');
      const submitted = notesForm.safeParse(await c.req.parseBody());
      if (!submitted.success) {
        return page(c, { status: 400, problems: describeProblems(submitted.error) });
      }
      await notes.replace(submitted.data.content, author);
      return c.redirect(`${c.var.basePath}/claude?saved=1`, 303);
    });
};
