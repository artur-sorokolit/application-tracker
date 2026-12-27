import type { Context } from 'hono';
import type { Child } from 'hono/jsx';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { NavigationLink } from './navigation';
import { Layout, type PageBundle } from './pages/Layout';
import type { TrackerEnv } from './trackerEnv';

export interface PageOptions {
  title: string;
  content: Child;
  bundle?: PageBundle;
  fullSize?: boolean;
  status?: ContentfulStatusCode;
}

export type RenderPage = (
  c: Context<TrackerEnv>,
  options: PageOptions
) => Response | Promise<Response>;

interface PageRendererOptions {
  title: string;
  navigation: readonly NavigationLink[];
}

export const createPageRenderer =
  ({ title: trackerTitle, navigation }: PageRendererOptions): RenderPage =>
  (c, { title, content, bundle, fullSize, status = 200 }) =>
    c.html(
      <Layout
        trackerTitle={trackerTitle}
        title={title}
        navigation={navigation}
        basePath={c.var.basePath}
        pageUrl={c.req.url}
        bundle={bundle}
        fullSize={fullSize}
      >
        {content}
      </Layout>,
      status
    );
