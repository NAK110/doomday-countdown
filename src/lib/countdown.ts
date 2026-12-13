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

// * Base64url stops the End Message being read off the link before Zero. It is not encryption
const disguise = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

function reveal(code: string) {
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

// ! These keys are published in links people have sent: add keys, never rename them (docs/adr/0001)
export function toQuery({ headline, moment, endMessage, theme }: Countdown) {
  return new URLSearchParams({
    t: String(moment),
    h: headline,
    m: disguise(endMessage),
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
  const disguised = params.get('m');
  // * Links sent before `m` carry the End Message as plain text in `e`
  const endMessage =
    disguised === null ? (params.get('e') ?? '') : reveal(disguised);

  return {
    moment,
    headline: cut(params.get('h') ?? ''),
    endMessage: cut(endMessage),
    theme: isTheme(theme) ? theme : 'green',
  };
}

// * Looks a day back so the default shows its End Message all of 1 January before moving on a year
export function newYear(now: number): Countdown {
  const year = new Date((now - 86400) * 1000).getFullYear() + 1;
  return {
    headline: 'New Year is coming',
    endMessage: 'Happy New Year',
    moment: new Date(year, 0, 1).getTime() / 1000,
    theme: 'green',
  };
}

// * `allow="autoplay"` lets the frame tick where the visitor has already allowed sound on the host site
export function toEmbedCode(origin: string, query: string) {
  return `<iframe src="${origin}/embed?${query}" title="Countdown" allow="autoplay" style="width:100%;aspect-ratio:16/9;border:0"></iframe>`;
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
