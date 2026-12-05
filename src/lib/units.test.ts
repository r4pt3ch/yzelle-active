import { describe, expect, it } from 'vitest';
import { distanceToMetres, formatDistance, formatWeight, weightToKg } from './units';

describe('units', () => {
  it('formats metric distances', () => {
    expect(formatDistance(850, 'metric')).toBe('850 m');
    expect(formatDistance(5000, 'metric')).toBe('5.00 km');
  });

  it('formats imperial distances and weights', () => {
    expect(formatDistance(5000, 'imperial')).toBe('3.11 mi');
    expect(formatWeight(20, 'imperial')).toBe('44.1 lb');
  });

  it('converts typed values back to stored units', () => {
    expect(distanceToMetres(2.5, 'metric')).toBe(2500);
    expect(Math.round(distanceToMetres(1, 'imperial'))).toBe(1609);
    expect(weightToKg(100, 'imperial')).toBeCloseTo(45.36, 2);
  });
});
