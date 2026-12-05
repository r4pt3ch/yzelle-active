import { describe, expect, it } from 'vitest';
import { addDays, greetingFor, localDate, startOfWeek } from './dates';

const MEL = 'Australia/Melbourne';

describe('localDate', () => {
  it('uses the Melbourne calendar day, not the UTC day', () => {
    // 20:00 UTC on 27 Nov = 07:00 on 28 Nov in Melbourne (AEDT, UTC+11)
    expect(localDate(new Date('2026-11-27T20:00:00Z'), MEL)).toBe('2026-11-28');
  });

  it('handles the end of daylight saving (5 April 2026)', () => {
    // After 3am AEDT the clocks go back to 2am AEST (UTC+10).
    expect(localDate(new Date('2026-04-05T13:59:00Z'), MEL)).toBe('2026-04-05'); // 23:59 AEST
    expect(localDate(new Date('2026-04-05T14:00:00Z'), MEL)).toBe('2026-04-06'); // 00:00 AEST
  });

  it('handles the start of daylight saving (4 October 2026)', () => {
    expect(localDate(new Date('2026-10-03T13:59:00Z'), MEL)).toBe('2026-10-03'); // 23:59 AEST
    expect(localDate(new Date('2026-10-04T12:59:00Z'), MEL)).toBe('2026-10-04'); // 23:59 AEDT
    expect(localDate(new Date('2026-10-04T13:00:00Z'), MEL)).toBe('2026-10-05'); // 00:00 AEDT
  });

  it('supports other timezones for future international users', () => {
    expect(localDate(new Date('2026-11-27T20:00:00Z'), 'Europe/London')).toBe('2026-11-27');
  });
});

describe('addDays and startOfWeek', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-11-28')).toBe('2026-11-23'); // Saturday → Monday
    expect(startOfWeek('2026-11-29')).toBe('2026-11-23'); // Sunday → previous Monday
    expect(startOfWeek('2026-11-23')).toBe('2026-11-23'); // Monday stays
  });
});

describe('greetingFor', () => {
  it('matches the time of day', () => {
    expect(greetingFor(7)).toBe('Good morning');
    expect(greetingFor(13)).toBe('Good afternoon');
    expect(greetingFor(20)).toBe('Good evening');
  });
});
