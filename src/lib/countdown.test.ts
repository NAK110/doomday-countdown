import { describe, expect, test } from 'vitest';
import {
  fromQuery,
  localFromMoment,
  momentFromLocal,
  momentProblem,
  toQuery,
  type Countdown,
} from './countdown';

const read = (query: string) => fromQuery(new URLSearchParams(query));

const party: Countdown = {
  headline: 'ពិធីជប់លៀង & "Sophy" #30',
  moment: 1798736400,
  endMessage: 'It is time',
  theme: 'red',
};

describe('Countdown Link', () => {
  test('opens the same Countdown it was made from', () => {
    expect(read(toQuery(party))).toEqual(party);
  });

  test('keeps the End Message unreadable at a glance', () => {
    const query = toQuery({ ...party, endMessage: 'Happy New Year' });
    const params = new URLSearchParams(query);
    expect(query).not.toContain('Happy');
    expect(params.get('m')).toBe('SGFwcHkgTmV3IFllYXI');
    expect(params.has('e')).toBe(false);
  });

  test('carries an End Message in any script', () => {
    const endMessage = 'រីករាយ 🎉 ??>>';
    const query = toQuery({ ...party, endMessage });
    expect(read(query)?.endMessage).toBe(endMessage);
  });

  test('opens with no End Message when its code is damaged', () => {
    expect(read('t=1798736400&m=%25%25')?.endMessage).toBe('');
  });

  // ! Links already sent must keep opening (docs/adr/0001)
  test('still reads the published format', () => {
    expect(read('t=1798736400&h=Launch&e=Live&c=gold')).toEqual({
      headline: 'Launch',
      moment: 1798736400,
      endMessage: 'Live',
      theme: 'gold',
    });
  });

  test.each(['', 'h=Launch', 't=soon', 't=-5', 't=1.5', 't=9999999999999999'])(
    'holds no Countdown without a usable Moment: "%s"',
    query => {
      expect(read(query)).toBeNull();
    }
  );

  test('falls back to the green Theme', () => {
    expect(read('t=1798736400&c=plaid')?.theme).toBe('green');
  });

  test('cuts hand-written text to 60 characters', () => {
    const long = '🎉'.repeat(80);
    expect(read(`t=1798736400&h=${long}`)?.headline).toBe('🎉'.repeat(60));
  });
});

describe('choosing a Moment', () => {
  const now = Date.parse('2026-12-12T00:00:00Z') / 1000;

  test('refuses the past and the present', () => {
    expect(momentProblem(now - 60, now)).toBe('past');
    expect(momentProblem(now, now)).toBe('past');
  });

  test('refuses more than 8 years ahead', () => {
    expect(momentProblem(Date.parse('2034-12-11T00:00:00Z') / 1000, now)).toBe(
      null
    );
    expect(momentProblem(Date.parse('2034-12-13T00:00:00Z') / 1000, now)).toBe(
      'too-far'
    );
  });

  test('reads a date and time in the local time zone', () => {
    const moment = momentFromLocal('2027-03-05', '18:30');
    const local = new Date(moment * 1000);
    expect([local.getDate(), local.getHours(), local.getMinutes()]).toEqual([
      5, 18, 30,
    ]);
    expect(localFromMoment(moment)).toEqual({
      date: '2027-03-05',
      time: '18:30',
    });
  });
});
