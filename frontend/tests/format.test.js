import { describe, expect, test } from 'vitest';
import { formatInr, tripDurationDays, initials, formatDateRange } from '../src/utils/format';

describe('format utils', () => {
  test('formatInr formats numbers with Indian grouping and rupee symbol', () => {
    expect(formatInr(25000)).toBe('₹25,000');
    expect(formatInr(0)).toBe('₹0');
    expect(formatInr(null)).toBe('₹0');
  });

  test('tripDurationDays is inclusive of both start and end date', () => {
    expect(tripDurationDays('2026-12-10', '2026-12-12')).toBe(3);
    expect(tripDurationDays('2026-12-10', '2026-12-10')).toBe(1);
  });

  test('initials extracts up to two uppercase initials', () => {
    expect(initials('Demo Traveler')).toBe('DT');
    expect(initials('Cher')).toBe('C');
    expect(initials('')).toBe('');
  });

  test('formatDateRange renders a readable range', () => {
    const range = formatDateRange('2026-12-10', '2026-12-12');
    expect(range).toContain('-');
    expect(range.length).toBeGreaterThan(5);
  });
});
