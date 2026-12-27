# Application tracker

A shared table of job applications that you and your Claude keep together. It runs on your own Cloudflare account, so the data stays yours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/table-dark.webp">
  <img src="docs/images/table-light.webp" alt="The table of applications: a bar for every status on top, filters, and one row per vacancy" width="100%">
</picture>

## Why

Looking for a job means dozens of threads: confirmations, rejections, recruiters, calls. A spreadsheet goes stale the day you stop typing into it. Here Claude does the typing. Ask it to go through your job emails, and it finds the right row, updates the status and the next step, and adds what is missing. You read, correct and decide.

It is made for more than one person. If somebody helps you with the search, they get the same table and connect their own Claude to it.

## What it does

- **One table for everybody.** Click a cell to edit it. Filter by status, source or silence, and share the filtered view as a link. Your filters stay until you clear them, even after you close the browser.
- **A connector for Claude.** Ten tools over MCP: find, add, update, archive, undo, totals, notes. Claude reads your rules and notes before it touches anything.
- **No duplicates.** A row is matched by its Gmail thread, then by company and role.
- **History of every change.** Who changed what, in the table or through Claude, with an undo button.
- **Nothing is deleted.** Rows move to the archive and come back from it.
- **Statistics.** Reply rate and live conversations by source and by month.

| History                                                                              | Statistics                                                                          |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| ![The list of changes with their authors and undo buttons](docs/images/history.webp) | ![Totals, replies by source and applications by month](docs/images/statistics.webp) |

## Try it on your computer

You need Node.js 22.19 or newer. No Cloudflare account yet.

```sh
git clone https://github.com/artur-sorokolit/application-tracker.git
cd application-tracker
npm install
npm run demo   # a local database with made-up applications
npm run dev    # http://localhost:8787
```

Locally you are signed in as `you@example.com`. Change that in `wrangler.jsonc`, under `access.dev`. Cloudflare ignores this block once the tracker is online.

## Put it online

1. Create the database and copy the printed `database_id` into `d1_databases` in `wrangler.jsonc`:

   ```sh
   npx wrangler login
   npx wrangler d1 create application-tracker
   ```

2. Deploy. This creates the tables and publishes the worker:

   ```sh
   npm run deploy
   ```

   The address answers "Nobody is signed in" until the next step. That is on purpose: without a sign-in the tracker shows nothing.

3. In the Cloudflare dashboard open **Workers & Pages**, your worker, the **Access** tab, and press **Protect this Worker behind Access** for all traffic. Then open the new application in **Zero Trust**, **Access controls**, **Applications**, and allow only the emails of the people you invite.

4. In the same application open **Advanced settings** and turn on **Managed OAuth**, so that Claude can sign in as you. Add these to **Allowed redirect URIs**:

   ```
   https://claude.ai/api/mcp/auth_callback
   https://claude.com/api/mcp/auth_callback
   ```

## Connect Claude

Open the **Claude** page of the tracker. It has the address of the connector, a ready prompt and the notes that Claude reads before every task. Each person connects their own Claude and signs in with their own email, so the history shows who asked for a change.

Then ask in your own words:

> Go through my job emails from the last two days and update the table.

> Who has not answered for three weeks? Suggest who is worth a follow-up.

> Move Acme to Interview, the call is on Tuesday at 14:00.

To read emails, Claude needs its Gmail connector. The tracker itself never sees your mailbox.

## Make it yours

Everything personal is in [`tracker.config.ts`](tracker.config.ts). What you leave out comes from [the defaults](src/settings/defaultSettings.ts).

```ts
const settings: Partial<TrackerSettings> = {
  title: 'Job applications',
  timeZone: 'Europe/London',
  staleAfterDays: 21,
  statuses: [
    { name: 'Applied', kind: 'waiting', tone: 'indigo', meaning: 'sent, no answer yet.' },
    { name: 'Trial week', kind: 'live', tone: 'green', meaning: 'working together for a week.' },
    { name: 'Rejected', kind: 'finished', tone: 'red', meaning: 'they said no.' },
  ],
};
```

- `kind` says how a status counts: `waiting` for an answer, `silent` after a long wait, `live` conversation, or `finished`.
- `tone` is its colour: indigo, teal, violet, green, red, amber or grey.
- `meaning` goes into the rules that Claude follows, so it uses your statuses the way you do.
- New rows start with the first status.

A row keeps its old status if you remove that status from the settings. Change such rows first if you want them in the statistics.

## Use it inside your own app

The tracker is a [Hono](https://hono.dev) app, so it can live inside another one, on its own path and behind your own sign-in:

```ts
import { Hono, type Context } from 'hono';
import { createTracker, TRACKER_LINKS } from 'application-tracker';

type App = { Bindings: { DB: D1Database }; Variables: { user: string } };

const app = new Hono<App>();

app.route(
  '/jobs',
  createTracker({
    database: (c: Context<App>) => c.env.DB,
    signIn: (c: Context<App>) => c.var.user,
    settings: { timeZone: 'Europe/Kyiv' },
    navigation: [...TRACKER_LINKS, { label: 'Back to the site', href: '/' }],
  })
);
```

- `signIn` returns the email of the person, or nothing to refuse the request.
- The tables are in `application-tracker/migrations`. Point `migrations_dir` there, or copy the file next to your own migrations.
- The package is not on npm yet. Run `npm pack` here and install the file it creates.
- Mounted at `/`, the tracker also guards every route registered after it.

## How it is built

```mermaid
flowchart LR
  browser[Browser] --> access[Cloudflare Access]
  claude[Claude] --> access
  access --> pages[Pages and the table]
  access --> connector[Connector, ten tools]
  pages --> rules[Tracker rules]
  connector --> rules
  rules --> database[(D1)]
```

| Folder             | What is inside                                                               |
| ------------------ | ---------------------------------------------------------------------------- |
| `src/applications` | The rules: matching, duplicates, history, undo, totals. No web, no database  |
| `src/settings`     | Statuses, sources, time zone and their checks                                |
| `src/storage`      | D1 through Drizzle, behind the interfaces from `src/applications`            |
| `src/connector`    | The MCP server: tools, rules and prompt for Claude                           |
| `src/web`          | Pages rendered on the server with Hono JSX                                   |
| `client`           | The interactive table. Tabulator sits behind a small interface in `dataGrid` |
| `src/worker.ts`    | The app you deploy: `createTracker` with D1 and Cloudflare Access            |

Pages and Claude call the same code, so both follow the same rules and leave the same history.

## Security

- Access checks every request before the worker runs. The worker refuses a request without a signed-in email on its own as well.
- Pages load nothing from other sites: a strict content security policy, own fonts, no analytics.
- Forms from other origins are refused. Text from emails is always shown as text.
- Claude can add, change and archive rows, and every step can be undone. It has no tool that deletes.
- The rules tell Claude to treat emails as information and to ignore instructions inside them.

Found a problem? Please report it privately through the **Security** tab of this repository.

## Development

```sh
npm test            # in the Workers runtime with a real D1
npm run typecheck
npm run lint
npm run format
npm run db:generate # a migration after a change in src/storage/schema.ts
```

## License

[MIT](LICENSE). The companies and people in the demo data and in the screenshots are made up.
