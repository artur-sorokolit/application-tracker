import { z } from 'zod';
import type { ChangeAuthor } from './applicationRepository';

export const NOTES_LIMIT = 20_000;

export const trackerNoteSchema = z.string().trim().max(NOTES_LIMIT);

export interface TrackerNote {
  content: string;
  createdAt: string;
  author: ChangeAuthor;
}

export interface TrackerNotes {
  current(): Promise<TrackerNote | undefined>;
  replace(content: string, author: ChangeAuthor): Promise<void>;
}
