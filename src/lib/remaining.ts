export type Remaining = {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function monthsBefore(date: Date, months: number): number {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)
  ).getUTCDate();
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return result.getTime() / 1000;
}

// * UTC so every viewer sees the same digits. Months are counted back from the Moment, which keeps the display from jumping upward when month lengths differ
export function remaining(moment: number, now: number): Remaining {
  if (now >= moment) {
    return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const end = new Date(moment * 1000);
  const start = new Date(now * 1000);
  let months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    end.getUTCMonth() -
    start.getUTCMonth();
  if (monthsBefore(end, months) < now) months -= 1;
  const rest = monthsBefore(end, months) - now;

  return {
    months,
    days: Math.floor(rest / 86400),
    hours: Math.floor(rest / 3600) % 24,
    minutes: Math.floor(rest / 60) % 60,
    seconds: rest % 60,
  };
}
