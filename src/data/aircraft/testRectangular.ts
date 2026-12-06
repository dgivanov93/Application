/**
 * FICTIONAL rectangular test compartment for algorithm development.
 *
 * This is NOT real aircraft data and must never be presented as
 * Embraer Phenom 300 (or any other aircraft) geometry.
 */

import type { AircraftType } from '../../domain/aircraft';

const SRC = 'fictional-test-data';

const LENGTH_MM = 1500;
const WIDTH_MM = 1000;
const HEIGHT_MM = 800;

export const TEST_RECTANGULAR: AircraftType = {
  id: 'fictional-test-aircraft',
  manufacturer: 'TEST',
  model: 'Fictional Test Aircraft',
  designation: 'TEST-RECT',
  isFictional: true,
  sources: [
    {
      id: SRC,
      title: 'Fictional values invented for software testing',
      documentReference: null,
      documentRevision: null,
      revisionDate: null,
      applicability: 'Software testing only',
      note: 'Not real aircraft data.',
    },
  ],
  configurations: [
    {
      id: 'test',
      name: 'Test configuration',
      applicability: { value: 'Software testing only', sourceIds: [SRC], status: 'fictional' },
      compartments: [
        {
          id: 'test-box',
          name: 'Rectangular test compartment',
          kind: 'baggage',
          volumeMm3: { value: LENGTH_MM * WIDTH_MM * HEIGHT_MM, sourceIds: [SRC], status: 'fictional' },
          maxWeightKg: { value: 200, sourceIds: [SRC], status: 'fictional' },
          geometry: {
            value: { kind: 'box', lengthMm: LENGTH_MM, widthMm: WIDTH_MM, heightMm: HEIGHT_MM },
            sourceIds: [SRC],
            status: 'fictional',
          },
          door: { value: { widthMm: 800, heightMm: 600 }, sourceIds: [SRC], status: 'fictional' },
        },
      ],
    },
  ],
};
