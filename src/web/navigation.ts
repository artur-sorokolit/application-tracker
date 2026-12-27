export interface NavigationLink {
  label: string;
  href: string;
}

export const TRACKER_LINKS: readonly NavigationLink[] = [
  { label: 'Applications', href: 'applications' },
  { label: 'Claude', href: 'claude' },
];

export const isCurrent = (href: string, pageUrl: string, basePath: string): boolean => {
  const { pathname } = new URL(pageUrl);
  const target = new URL(href, new URL(`${basePath}/`, pageUrl)).pathname;
  return pathname === target || pathname.startsWith(`${target}/`);
};
