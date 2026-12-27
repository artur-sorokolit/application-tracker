import { describe, expect, it } from 'vitest';
import { createCalendar } from '../src/calendar/calendar';

const now = new Date('2026-12-27T12:00:00Z');
const london = createCalendar('Europe/London');
const newYork = createCalendar('America/New_York');

describe('calendar of the tracker', () => {
  it('names the day and month of this year', () => {
    expect(london.day('2026-12-08', now)).toBe('8 Dec');
  });

  it('adds the year when it is not the current one', () => {
    expect(london.day('2025-12-08', now)).toBe('8 Dec 2025');
  });

  it('keeps a plain date the same in every time zone', () => {
    expect(newYork.day('2026-12-08', now)).toBe('8 Dec');
    expect(createCalendar('Pacific/Auckland').day('2026-12-08', now)).toBe('8 Dec');
  });

  it('shows a moment on the local clock', () => {
    expect(london.time('2026-07-01T23:30:00.000Z', now)).toBe('2 Jul, 00:30');
    expect(newYork.time('2026-07-02T01:30:00.000Z', now)).toBe('1 Jul, 21:30');
  });

  it('knows which day it is where the person lives', () => {
    const lateEvening = new Date('2026-07-01T23:30:00Z');

    expect(london.today(lateEvening)).toBe('2026-07-02');
    expect(newYork.today(lateEvening)).toBe('2026-07-01');
  });

  it('names a month', () => {
    expect(newYork.month('2026-11')).toBe('Nov 2026');
  });
});
