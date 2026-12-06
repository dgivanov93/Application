import { describe, expect, it } from 'vitest';
import {
  ft3ToMm3,
  kgToWeight,
  lengthToMm,
  mm3ToVolume,
  mmToLength,
  weightToKg,
  formatVolume,
  formatWeight,
  lengthInputValue,
} from '../domain/units';

describe('units', () => {
  it('converts lengths exactly', () => {
    expect(lengthToMm(10, 'metric')).toBe(100);
    expect(lengthToMm(1, 'imperial')).toBe(25.4);
    expect(mmToLength(254, 'imperial')).toBeCloseTo(10, 12);
    expect(mmToLength(555, 'metric')).toBe(55.5);
  });

  it('converts weights exactly', () => {
    expect(weightToKg(1, 'imperial')).toBe(0.45359237);
    expect(weightToKg(23, 'metric')).toBe(23);
    expect(kgToWeight(0.45359237, 'imperial')).toBeCloseTo(1, 12);
  });

  it('converts volumes', () => {
    expect(ft3ToMm3(1)).toBeCloseTo(28_316_846.592, 3);
    expect(mm3ToVolume(1_000_000, 'metric')).toBe(1);
    expect(mm3ToVolume(ft3ToMm3(66), 'imperial')).toBeCloseTo(66, 9);
  });

  it('round-trips metric -> imperial -> metric without drift in stored values', () => {
    const mm = lengthToMm(55.5, 'metric');
    const inches = mmToLength(mm, 'imperial');
    expect(lengthToMm(inches, 'imperial')).toBeCloseTo(mm, 9);
  });

  it('formats for display', () => {
    expect(formatWeight(23, 'metric')).toBe('23 kg');
    expect(formatWeight(0.45359237, 'imperial')).toBe('1 lb');
    expect(formatVolume(2_000_000, 'metric')).toBe('2 L');
    expect(lengthInputValue(254, 'imperial')).toBe('10');
  });
});
