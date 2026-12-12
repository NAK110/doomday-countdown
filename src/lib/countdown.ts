export const themes = ['green', 'red', 'blue', 'gold'] as const;
export type Theme = (typeof themes)[number];

export type Countdown = {
  headline: string;
  moment: number;
  endMessage: string;
  theme: Theme;
};

export const maxTextLength = 60;
const maxYearsAhead = 8;

const cut = (text: string) => Array.from(text).slice(0, maxTextLength).join('');

export const isTheme = (value: unknown): value is Theme =>
  themes.includes(value as Theme);

// ! These keys are published in links people have sent: add keys, never rename them (docs/adr/0001)
export function toQuery({ headline, moment, endMessage, theme }: Countdown) {
  return new URLSearchParams({
    t: String(moment),
    h: headline,
    e: endMessage,
    c: theme,
  }).toString();
}

export function fromQuery(params: URLSearchParams): Countdown | null {
  const moment = Number(params.get('t') ?? '');
  if (
    !Number.isInteger(moment) ||
    moment <= 0 ||
    Number.isNaN(new Date(moment * 1000).getTime())
  ) {
    return null;
  }
  const theme = params.get('c');

  return {
    moment,
    headline: cut(params.get('h') ?? ''),
    endMessage: cut(params.get('e') ?? ''),
    theme: isTheme(theme) ? theme : 'green',
  };
}

export function momentProblem(moment: number, now: number) {
  if (moment <= now) return 'past';
  const limit = new Date(now * 1000);
  limit.setUTCFullYear(limit.getUTCFullYear() + maxYearsAhead);
  return moment * 1000 > limit.getTime() ? 'too-far' : null;
}

export function momentFromLocal(date: string, time: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes).getTime() / 1000;
}

export function localFromMoment(moment: number) {
  const at = new Date(moment * 1000);
  const pad = (value: number) => String(value).padStart(2, '0');

  return {
    date: `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`,
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`,
  };
}
