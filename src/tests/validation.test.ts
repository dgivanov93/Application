import { describe, expect, it } from 'vitest';
import type { BaggageItem } from '../domain/baggage';
import { parseDecimal, validateItemDraft, type ItemDraft } from '../domain/validation';

const draft = (over: Partial<ItemDraft> = {}): ItemDraft => ({
  code: 'BAG-001',
  name: 'Suitcase',
  length: '70',
  width: '45',
  height: '30',
  weight: '20',
  quantity: '1',
  allowedVerticalAxes: ['height'],
  stackable: true,
  ...over,
});

describe('parseDecimal', () => {
  it('accepts dot and comma decimals', () => {
    expect(parseDecimal('12.5')).toBe(12.5);
    expect(parseDecimal(' 12,5 ')).toBe(12.5);
    expect(parseDecimal('7')).toBe(7);
  });
  it('rejects non-numbers', () => {
    for (const bad of ['', 'abc', '-3', '1e3', '1.2.3', '12 cm', 'Infinity']) expect(parseDecimal(bad)).toBeNull();
  });
});

describe('validateItemDraft', () => {
  const ctx = { unitSystem: 'metric' as const, otherCodes: [] };

  it('converts valid metric input to mm and kg', () => {
    const r = validateItemDraft(draft(), ctx);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toMatchObject({ lengthMm: 700, widthMm: 450, heightMm: 300, weightKg: 20, quantity: 1 });
    }
  });

  it('converts valid imperial input', () => {
    const r = validateItemDraft(draft({ length: '10', weight: '10' }), { ...ctx, unitSystem: 'imperial' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.lengthMm).toBe(254);
      expect(r.value.weightKg).toBeCloseTo(4.5359237, 9);
    }
  });

  it('normalises the code to upper case', () => {
    const r = validateItemDraft(draft({ code: 'bag-7' }), ctx);
    expect(r.ok && r.value.code).toBe('BAG-7');
  });

  it('reports every invalid field', () => {
    const r = validateItemDraft(
      draft({ name: ' ', code: 'a b', length: '0', width: '-1', height: 'x', weight: '', quantity: '1.5', allowedVerticalAxes: [] }),
      ctx,
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(Object.keys(r.errors).sort()).toEqual(
        ['allowedVerticalAxes', 'code', 'height', 'length', 'name', 'quantity', 'weight', 'width'].sort(),
      );
    }
  });

  it('rejects duplicate codes (case-insensitive)', () => {
    const r = validateItemDraft(draft({ code: 'bag-001' }), { ...ctx, otherCodes: ['BAG-001'] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.code).toMatch(/already used/);
  });

  it('rejects quantity out of range and absurd sizes', () => {
    expect(validateItemDraft(draft({ quantity: '0' }), ctx).ok).toBe(false);
    expect(validateItemDraft(draft({ quantity: '100' }), ctx).ok).toBe(false);
    expect(validateItemDraft(draft({ length: '501' }), ctx).ok).toBe(false);
    expect(validateItemDraft(draft({ weight: '1001' }), ctx).ok).toBe(false);
  });

  it('keeps exact stored values for fields the user did not change', () => {
    const original: BaggageItem = {
      id: 'x', code: 'BAG-001', name: 'Suitcase', lengthMm: 555, widthMm: 333, heightMm: 222,
      weightKg: 23.456, quantity: 1, allowedVerticalAxes: ['height'], stackable: true,
    };
    // Shown in inches, rounded to 2 decimals.
    const initialDraft = draft({ length: '21.85', width: '13.11', height: '8.74', weight: '51.71' });
    const edited = { ...initialDraft, name: 'Renamed' };
    const r = validateItemDraft(edited, { unitSystem: 'imperial', otherCodes: [], original, initialDraft });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.lengthMm).toBe(555);
      expect(r.value.widthMm).toBe(333);
      expect(r.value.heightMm).toBe(222);
      expect(r.value.weightKg).toBe(23.456);
      expect(r.value.name).toBe('Renamed');
    }
  });
});
