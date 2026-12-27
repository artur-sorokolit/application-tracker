export interface Calendar {
  today(now?: Date): string;
  day(date: string, now?: Date): string;
  time(moment: string, now?: Date): string;
  month(month: string): string;
}

const LANGUAGE = 'en-GB';

const formatter = (timeZone: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LANGUAGE, { timeZone, ...options });

const dayAndMonth = formatter('UTC', { day: 'numeric', month: 'short' });
const fullDate = formatter('UTC', { day: 'numeric', month: 'short', year: 'numeric' });
const monthAndYear = formatter('UTC', { month: 'short', year: 'numeric' });

export const createCalendar = (timeZone: string): Calendar => {
  const isoDate = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const clock = formatter(timeZone, { hour: '2-digit', minute: '2-digit' });

  const today = (now: Date = new Date()): string => isoDate.format(now);

  const day = (date: string, now?: Date): string => {
    const isThisYear = date.slice(0, 4) === today(now).slice(0, 4);
    return (isThisYear ? dayAndMonth : fullDate).format(new Date(date));
  };

  return {
    today,
    day,
    time: (moment, now) => {
      const date = new Date(moment);
      return `${day(isoDate.format(date), now)}, ${clock.format(date)}`;
    },
    month: (month) => monthAndYear.format(new Date(month)),
  };
};
