import { describe, expect, it } from 'vitest';
import { AIRCRAFT } from '../data/aircraft';
import { PHENOM_300 } from '../data/aircraft/phenom300';
import { TEST_RECTANGULAR } from '../data/aircraft/testRectangular';
import type { SourcedValue } from '../domain/aircraft';
import { mm3ToVolume } from '../domain/units';

describe('aircraft data integrity', () => {
  it('every source reference points to a declared source', () => {
    for (const a of AIRCRAFT) {
      const ids = new Set(a.sources.map((s) => s.id));
      for (const cfg of a.configurations) {
        const values: SourcedValue<unknown>[] = [cfg.applicability];
        for (const c of cfg.compartments) values.push(c.volumeMm3, c.maxWeightKg, c.geometry, c.door);
        for (const v of values) for (const id of v.sourceIds) expect(ids.has(id)).toBe(true);
      }
    }
  });

  it('a non-null value always has a source; verified values require a document revision', () => {
    for (const a of AIRCRAFT) {
      for (const c of a.configurations.flatMap((x) => x.compartments)) {
        for (const v of [c.volumeMm3, c.maxWeightKg, c.geometry, c.door] as SourcedValue<unknown>[]) {
          if (v.value !== null) expect(v.sourceIds.length).toBeGreaterThan(0);
          if (v.status === 'verified') {
            const revs = v.sourceIds.map((id) => a.sources.find((s) => s.id === id)?.documentRevision);
            expect(revs.some((r) => !!r)).toBe(true);
          }
        }
      }
    }
  });

  it('fictional status is used only by fictional aircraft and vice versa', () => {
    for (const a of AIRCRAFT) {
      for (const c of a.configurations.flatMap((x) => x.compartments)) {
        for (const v of [c.volumeMm3, c.maxWeightKg, c.geometry, c.door]) {
          if (a.isFictional) expect(v.status).toBe('fictional');
          else expect(v.status).not.toBe('fictional');
        }
      }
    }
  });

  it('Phenom 300 contains only the preliminary reference values and no geometry', () => {
    expect(PHENOM_300.isFictional).toBe(false);
    const comps = PHENOM_300.configurations[0].compartments;
    const summary = comps.map((c) => [c.id, Math.round(mm3ToVolume(c.volumeMm3.value!, 'imperial') * 1e6) / 1e6, c.maxWeightKg.value]);
    expect(summary).toEqual([
      ['aft-baggage', 66, 210],
      ['forward-baggage', 8, 50],
      ['forward-cabin-storage', 6, 20],
      ['aft-cabin-storage', 4, 15],
    ]);
    for (const c of comps) {
      expect(c.geometry.value).toBeNull();
      expect(c.door.value).toBeNull();
      expect(c.volumeMm3.status).toBe('preliminary');
      expect(c.maxWeightKg.status).toBe('preliminary');
    }
  });

  it('test compartment is clearly fictional', () => {
    expect(TEST_RECTANGULAR.isFictional).toBe(true);
    expect(TEST_RECTANGULAR.manufacturer).not.toMatch(/embraer/i);
    expect(TEST_RECTANGULAR.model).toMatch(/fictional/i);
  });
});
