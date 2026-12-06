import { describe, expect, it } from 'vitest';
import {
  allowedOrientations,
  computeTotals,
  duplicateItem,
  nextItemCode,
  type BaggageItem,
} from '../domain/baggage';

const item = (over: Partial<BaggageItem> = {}): BaggageItem => ({
  id: 'a',
  code: 'BAG-001',
  name: 'Suitcase',
  lengthMm: 700,
  widthMm: 450,
  heightMm: 300,
  weightKg: 20,
  quantity: 1,
  allowedVerticalAxes: ['height'],
  stackable: true,
  ...over,
});

describe('baggage totals', () => {
  it('is zero for an empty list', () => {
    expect(computeTotals([])).toEqual({ pieces: 0, volumeMm3: 0, weightKg: 0 });
  });

  it('multiplies by quantity', () => {
    const t = computeTotals([item({ quantity: 2 }), item({ id: 'b', lengthMm: 100, widthMm: 100, heightMm: 100, weightKg: 1.5, quantity: 3 })]);
    expect(t.pieces).toBe(5);
    expect(t.volumeMm3).toBe(700 * 450 * 300 * 2 + 1_000_000 * 3);
    expect(t.weightKg).toBe(44.5);
  });
});

describe('orientations', () => {
  it('upright only gives two floor rotations', () => {
    const o = allowedOrientations(item());
    expect(o).toHaveLength(2);
    expect(o.every((x) => x.zMm === 300)).toBe(true);
  });

  it('all axes give six orientations for a box with distinct sides', () => {
    expect(allowedOrientations(item({ allowedVerticalAxes: ['height', 'width', 'length'] }))).toHaveLength(6);
  });

  it('removes duplicate orientations for a cube', () => {
    const cube = item({ lengthMm: 400, widthMm: 400, heightMm: 400, allowedVerticalAxes: ['height', 'width', 'length'] });
    expect(allowedOrientations(cube)).toHaveLength(1);
  });
});

describe('codes and duplication', () => {
  it('suggests the next free code', () => {
    expect(nextItemCode([])).toBe('BAG-001');
    expect(nextItemCode([{ code: 'BAG-001' }, { code: 'bag-002' }])).toBe('BAG-003');
    expect(nextItemCode([{ code: 'BAG-002' }])).toBe('BAG-001');
  });

  it('duplicates with a new id and code', () => {
    const original = item();
    const copy = duplicateItem(original, [original], 'new-id');
    expect(copy.id).toBe('new-id');
    expect(copy.code).toBe('BAG-002');
    expect(copy.name).toBe('Suitcase (copy)');
    expect(copy.lengthMm).toBe(original.lengthMm);
    expect(copy.allowedVerticalAxes).not.toBe(original.allowedVerticalAxes);
  });
});
