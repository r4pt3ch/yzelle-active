/**
 * Units. The database always stores metres and kilograms;
 * the app converts only for display when the user prefers imperial.
 */

export type UnitSystem = 'metric' | 'imperial';

const METRES_PER_MILE = 1609.344;
const KG_PER_LB = 0.45359237;

export function formatDistance(metres: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${(metres / METRES_PER_MILE).toFixed(2)} mi`;
  }
  return metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(2)} km`;
}

export function formatWeight(kg: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${Math.round((kg / KG_PER_LB) * 10) / 10} lb`;
  }
  return `${Math.round(kg * 10) / 10} kg`;
}

/** Converts a value the user typed into the stored unit (metres). */
export function distanceToMetres(value: number, units: UnitSystem): number {
  return units === 'imperial' ? value * METRES_PER_MILE : value * 1000;
}

/** Converts a value the user typed into the stored unit (kilograms). */
export function weightToKg(value: number, units: UnitSystem): number {
  return units === 'imperial' ? value * KG_PER_LB : value;
}
