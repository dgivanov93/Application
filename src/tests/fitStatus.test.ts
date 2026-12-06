import { describe, expect, it } from 'vitest';
import { PHENOM_300 } from '../data/aircraft/phenom300';
import { TEST_RECTANGULAR } from '../data/aircraft/testRectangular';
import type { BaggageItem } from '../domain/baggage';
import { assessFit, ENGINE_UNAVAILABLE_MESSAGE, GEOMETRY_REQUIRED_MESSAGE } from '../domain/fitStatus';

const small: BaggageItem = {
  id: 'a', code: 'BAG-001', name: 'Bag', lengthMm: 100, widthMm: 100, heightMm: 100,
  weightKg: 5, quantity: 1, allowedVerticalAxes: ['height'], stackable: true,
};

const phenomAft = PHENOM_300.configurations[0].compartments.find((c) => c.id === 'aft-baggage')!;
const testBox = TEST_RECTANGULAR.configurations[0].compartments[0];

describe('assessFit', () => {
  it('shows the exact geometry-required message for the Phenom 300', () => {
    const r = assessFit(phenomAft, [small]);
    expect(r.code).toBe('geometry-required');
    expect(r.message).toBe('Fit cannot be verified — aircraft geometry required.');
    expect(r.message).toBe(GEOMETRY_REQUIRED_MESSAGE);
  });

  it('never claims a fit, even when volume and weight are far below limits', () => {
    for (const c of [phenomAft, testBox]) {
      const r = assessFit(c, [small]);
      expect(r.volume.state).toBe('within');
      expect(r.weight.state).toBe('within');
      expect(['geometry-required', 'not-evaluated']).toContain(r.code);
      expect(r.message.toLowerCase()).not.toMatch(/\bfits\b|success/);
    }
  });

  it('reports not-evaluated for the fictional compartment', () => {
    expect(assessFit(testBox, [small]).message).toBe(ENGINE_UNAVAILABLE_MESSAGE);
    expect(assessFit(testBox, []).code).toBe('no-items');
  });

  it('flags totals above reference limits', () => {
    const heavy = { ...small, weightKg: 60, quantity: 4 }; // 240 kg > 210 kg
    const r = assessFit(phenomAft, [heavy]);
    expect(r.weight.state).toBe('exceeds');
    expect(r.weight.limit).toBe(210);
    expect(r.weight.limitStatus).toBe('preliminary');
  });
});
