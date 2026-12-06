/**
 * Embraer Phenom 300 (EMB-505) — PRELIMINARY reference data.
 *
 * Source: values supplied by the project founder as preliminary reference
 * information. They are NOT validated operational data.
 *
 * Compartment geometry and baggage door dimensions are unknown and are
 * stored as `null`. Do not fill them in without an approved document with a
 * known revision. See AIRCRAFT_DATA_SOURCES.md.
 */

import type { AircraftType, Compartment } from '../../domain/aircraft';
import { ft3ToMm3 } from '../../domain/units';

const SRC = 'founder-preliminary-2026-12';

function compartment(
  id: string,
  name: string,
  kind: Compartment['kind'],
  volumeFt3: number,
  maxWeightKg: number,
): Compartment {
  return {
    id,
    name,
    kind,
    volumeMm3: {
      value: ft3ToMm3(volumeFt3),
      original: { value: volumeFt3, unit: 'ft³' },
      sourceIds: [SRC],
      status: 'preliminary',
    },
    maxWeightKg: {
      value: maxWeightKg,
      original: { value: maxWeightKg, unit: 'kg' },
      sourceIds: [SRC],
      status: 'preliminary',
      note: 'Reference weight limit.',
    },
    geometry: {
      value: null,
      sourceIds: [],
      status: 'unverified',
      note: 'Exact compartment geometry is currently unavailable.',
    },
    door: {
      value: null,
      sourceIds: [],
      status: 'unverified',
      note: 'Door opening dimensions are currently unavailable.',
    },
  };
}

export const PHENOM_300: AircraftType = {
  id: 'embraer-phenom-300',
  manufacturer: 'Embraer',
  model: 'Phenom 300',
  designation: 'EMB-505',
  isFictional: false,
  sources: [
    {
      id: SRC,
      title: 'Founder-provided preliminary reference data',
      documentReference: null,
      documentRevision: null,
      revisionDate: null,
      applicability: null,
      note: 'Preliminary reference information supplied on 2026-12-06. Not validated operational data. Originating document not identified.',
    },
  ],
  configurations: [
    {
      id: 'default',
      name: 'Configuration not specified',
      applicability: {
        value: null,
        sourceIds: [],
        status: 'unverified',
        note: 'Serial number / configuration applicability unknown.',
      },
      compartments: [
        compartment('aft-baggage', 'Aft baggage compartment', 'baggage', 66, 210),
        compartment('forward-baggage', 'Forward baggage compartment', 'baggage', 8, 50),
        compartment('forward-cabin-storage', 'Forward cabin storage', 'cabin-storage', 6, 20),
        compartment('aft-cabin-storage', 'Aft cabin storage', 'cabin-storage', 4, 15),
      ],
    },
  ],
};
