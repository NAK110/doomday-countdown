import { describe, expect, test } from 'vitest';
import { remaining } from './remaining';

const at = (iso: string) => Date.parse(iso) / 1000;
const left = (now: string, moment: string) => remaining(at(moment), at(now));

describe('remaining time until a Moment', () => {
  test('splits into days, hours, minutes and seconds', () => {
    expect(left('2026-12-12T00:00:00Z', '2026-12-18T05:17:58Z')).toEqual({
      months: 0,
      days: 6,
      hours: 5,
      minutes: 17,
      seconds: 58,
    });
  });

  test('counts whole calendar months back from the Moment', () => {
    expect(left('2027-01-15T00:00:00Z', '2027-03-20T00:00:00Z')).toMatchObject({
      months: 2,
      days: 5,
    });
  });

  test('treats the end of a short month as one month back', () => {
    expect(left('2027-02-28T00:00:00Z', '2027-03-31T00:00:00Z')).toMatchObject({
      months: 1,
      days: 0,
    });
  });

  test('is all zeros at and after the Moment', () => {
    const zero = { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    expect(left('2027-01-01T00:00:00Z', '2027-01-01T00:00:00Z')).toEqual(zero);
    expect(left('2027-05-01T00:00:00Z', '2027-01-01T00:00:00Z')).toEqual(zero);
  });

  test('never goes back up as time passes', () => {
    const moment = at('2027-05-31T12:00:00Z');
    let previous = Infinity;
    for (let now = at('2027-01-01T00:00:00Z'); now <= moment; now += 3600) {
      const { months, days, hours, minutes, seconds } = remaining(moment, now);
      const digits =
        months * 1e8 + days * 1e6 + hours * 1e4 + minutes * 100 + seconds;
      expect(digits).toBeLessThan(previous);
      previous = digits;
    }
  });
});
