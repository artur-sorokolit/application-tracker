import { sql } from 'drizzle-orm';

export const isoNow = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;
