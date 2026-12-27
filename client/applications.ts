import type { ClientSettings } from '../src/web/clientSettings';
import { ApplicationsTable } from './applicationsTable';
import { requireElement } from './dom';

const STALE_AFTER_MS = 60_000;

const container = requireElement('#applications-grid', HTMLElement);
const settings: ClientSettings = JSON.parse(container.dataset.settings ?? '');
const table = await ApplicationsTable.mount(container, settings);
await table.refresh();

let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
  } else if (Date.now() - hiddenAt > STALE_AFTER_MS) {
    void table.refresh();
  }
});
