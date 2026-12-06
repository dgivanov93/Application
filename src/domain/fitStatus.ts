/**
 * Fit status for a load plan.
 *
 * Milestone 1 contains NO packing algorithm. This module therefore never
 * reports that baggage fits. Total volume is never used to claim a fit.
 * Volume and weight are compared with reference limits for information only.
 */

import type { Compartment, VerificationStatus } from './aircraft';
import { computeTotals, type BaggageItem } from './baggage';

export const GEOMETRY_REQUIRED_MESSAGE = 'Fit cannot be verified — aircraft geometry required.';
export const ENGINE_UNAVAILABLE_MESSAGE = 'Not evaluated — packing engine not yet available.';
export const NO_ITEMS_MESSAGE = 'Add baggage items to see the plan status.';

export type FitStatusCode =
  /** Compartment geometry or door data is missing. */
  | 'geometry-required'
  /** Geometry exists, but no packing engine is available yet. */
  | 'not-evaluated'
  | 'no-items';
// Future codes (only from a verified packing engine): 'placed-all', 'unplaced-items'.

export type ReferenceCheckState = 'within' | 'exceeds' | 'unknown';

export interface ReferenceCheck {
  total: number;
  limit: number | null;
  limitStatus: VerificationStatus | null;
  state: ReferenceCheckState;
}

export interface FitAssessment {
  code: FitStatusCode;
  message: string;
  /** Total weight vs. compartment weight limit (information only). */
  weight: ReferenceCheck;
  /** Total item volume vs. compartment volume (information only; never proves a fit). */
  volume: ReferenceCheck;
}

function check(total: number, limit: number | null, limitStatus: VerificationStatus | null): ReferenceCheck {
  if (limit === null) return { total, limit, limitStatus, state: 'unknown' };
  return { total, limit, limitStatus, state: total > limit ? 'exceeds' : 'within' };
}

export function assessFit(compartment: Compartment, items: BaggageItem[]): FitAssessment {
  const totals = computeTotals(items);
  const weight = check(totals.weightKg, compartment.maxWeightKg.value, compartment.maxWeightKg.status);
  const volume = check(totals.volumeMm3, compartment.volumeMm3.value, compartment.volumeMm3.status);

  const geometryMissing = compartment.geometry.value === null || compartment.door.value === null;

  let code: FitStatusCode;
  let message: string;
  if (geometryMissing) {
    code = 'geometry-required';
    message = GEOMETRY_REQUIRED_MESSAGE;
  } else if (totals.pieces === 0) {
    code = 'no-items';
    message = NO_ITEMS_MESSAGE;
  } else {
    code = 'not-evaluated';
    message = ENGINE_UNAVAILABLE_MESSAGE;
  }

  return { code, message, weight, volume };
}
