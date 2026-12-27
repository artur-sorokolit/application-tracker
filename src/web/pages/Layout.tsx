import { raw } from 'hono/html';
import type { PropsWithChildren } from 'hono/jsx';
import { CLIENT_BUNDLES } from '../../generated/clientAssets';
import { isCurrent, type NavigationLink } from '../navigation';

export type PageBundle = 'applications' | 'claude';

interface LayoutProps {
  trackerTitle: string;
  title: string;
  navigation: readonly NavigationLink[];
  basePath: string;
  pageUrl: string;
  bundle?: PageBundle;
  fullSize?: boolean;
}

const stylesheets = (files: readonly string[]) =>
  files
    .filter((file) => file.endsWith('.css'))
    .map((file) => <link rel="stylesheet" href={`assets/${file}`} />);

const scripts = (files: readonly string[]) =>
  files
    .filter((file) => file.endsWith('.js'))
    .map((file) => <script type="module" src={`assets/${file}`} />);

export const Layout = ({
  trackerTitle,
  title,
  navigation,
  basePath,
  pageUrl,
  bundle,
  fullSize = false,
  children,
}: PropsWithChildren<LayoutProps>) => (
  <>
    {raw('<!doctype html>')}
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <base href={`${basePath}/`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <title>{title === trackerTitle ? title : `${title} · ${trackerTitle}`}</title>
        {stylesheets(CLIENT_BUNDLES.tracker)}
        {bundle && stylesheets(CLIENT_BUNDLES[bundle])}
        {bundle && scripts(CLIENT_BUNDLES[bundle])}
      </head>
      <body>
        <header class="shell-header">
          <strong class="brand">{trackerTitle}</strong>
          <nav class="shell-nav">
            {navigation.map(({ href, label }) => (
              <a href={href} aria-current={isCurrent(href, pageUrl, basePath) ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </header>
        <main class={fullSize ? 'full-size' : undefined}>{children}</main>
      </body>
    </html>
  </>
);
