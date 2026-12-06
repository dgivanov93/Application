/**
 * Unit handling.
 *
 * All values are stored internally in millimetres (mm), kilograms (kg) and
 * cubic millimetres (mm³). Other units exist only at the input/display edge.
 * Conversion factors below are exact by definition.
 */

export type UnitSystem = 'metric' | 'imperial';

export const MM_PER_CM = 10;
export const MM_PER_INCH = 25.4;
export const MM_PER_FOOT = 304.8;
export const KG_PER_LB = 0.45359237;
export const MM3_PER_LITRE = 1_000_000;
export const MM3_PER_M3 = 1_000_000_000;
export const MM3_PER_FT3 = MM_PER_FOOT ** 3; // 28 316 846.592

export interface UnitLabels {
  length: string;
  weight: string;
  volume: string;
}

export const UNIT_LABELS: Record<UnitSystem, UnitLabels> = {
  metric: { length: 'cm', weight: 'kg', volume: 'L' },
  imperial: { length: 'in', weight: 'lb', volume: 'ft³' },
};

/** Converts a length entered in the given unit system (cm or in) to mm. */
export function lengthToMm(value: number, system: UnitSystem): number {
  return system === 'metric' ? value * MM_PER_CM : value * MM_PER_INCH;
}

/** Converts a length in mm to the display unit of the system (cm or in). */
export function mmToLength(mm: number, system: UnitSystem): number {
  return system === 'metric' ? mm / MM_PER_CM : mm / MM_PER_INCH;
}

/** Converts a weight entered in the given unit system (kg or lb) to kg. */
export function weightToKg(value: number, system: UnitSystem): number {
  return system === 'metric' ? value : value * KG_PER_LB;
}

/** Converts a weight in kg to the display unit of the system (kg or lb). */
export function kgToWeight(kg: number, system: UnitSystem): number {
  return system === 'metric' ? kg : kg / KG_PER_LB;
}

/** Converts a volume in mm³ to the display unit of the system (L or ft³). */
export function mm3ToVolume(mm3: number, system: UnitSystem): number {
  return system === 'metric' ? mm3 / MM3_PER_LITRE : mm3 / MM3_PER_FT3;
}

export function ft3ToMm3(ft3: number): number {
  return ft3 * MM3_PER_FT3;
}

/** Rounds for display only. Never store rounded values. */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatNumber(value: number, decimals: number): string {
  return roundTo(value, decimals).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function formatLength(mm: number, system: UnitSystem): string {
  return `${formatNumber(mmToLength(mm, system), system === 'metric' ? 1 : 2)} ${UNIT_LABELS[system].length}`;
}

export function formatWeight(kg: number, system: UnitSystem): string {
  return `${formatNumber(kgToWeight(kg, system), 1)} ${UNIT_LABELS[system].weight}`;
}

export function formatVolume(mm3: number, system: UnitSystem): string {
  return `${formatNumber(mm3ToVolume(mm3, system), 2)} ${UNIT_LABELS[system].volume}`;
}

/** Text shown in a form field for a stored length value. */
export function lengthInputValue(mm: number, system: UnitSystem): string {
  return String(roundTo(mmToLength(mm, system), system === 'metric' ? 1 : 2));
}

/** Text shown in a form field for a stored weight value. */
export function weightInputValue(kg: number, system: UnitSystem): string {
  return String(roundTo(kgToWeight(kg, system), 2));
}
