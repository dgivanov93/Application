/**
 * Aircraft data model.
 *
 * Rules (see AIRCRAFT_DATA_SOURCES.md):
 * - Never invent aircraft specifications. Unknown values are `null`.
 * - Every value carries source references and a verification status.
 * - Fictional test data must be flagged with `isFictional` and status `fictional`.
 */

export type VerificationStatus =
  /** No source at all. */
  | 'unverified'
  /** Reference information from a source that is not validated operational data. */
  | 'preliminary'
  /** Checked against an approved document with a known revision. */
  | 'verified'
  /** Invented for software testing. Never real aircraft data. */
  | 'fictional';

export interface SourcedValue<T> {
  /** `null` means unknown. Never replace `null` with a guess. */
  value: T | null;
  /** IDs of entries in the aircraft's `sources` list. */
  sourceIds: string[];
  status: VerificationStatus;
  /** The value exactly as given by the source, before unit conversion. */
  original?: { value: number; unit: string };
  note?: string;
}

export interface DataSource {
  id: string;
  title: string;
  /** e.g. document number. `null` when not identified. */
  documentReference: string | null;
  documentRevision: string | null;
  revisionDate: string | null;
  /** Serial numbers / configurations the document applies to. */
  applicability: string | null;
  note?: string;
}

/** Axis-aligned rectangular box, interior dimensions. */
export interface BoxGeometry {
  kind: 'box';
  lengthMm: number;
  widthMm: number;
  heightMm: number;
}

/**
 * Compartment geometry. Only boxes exist today; irregular shapes
 * (e.g. polygon cross-sections, tapered walls) will be added as new union members.
 */
export type CompartmentGeometry = BoxGeometry;

export interface DoorOpening {
  widthMm: number;
  heightMm: number;
}

export type CompartmentKind = 'baggage' | 'cabin-storage';

export interface Compartment {
  id: string;
  name: string;
  kind: CompartmentKind;
  /** Volume in mm³. */
  volumeMm3: SourcedValue<number>;
  maxWeightKg: SourcedValue<number>;
  geometry: SourcedValue<CompartmentGeometry>;
  door: SourcedValue<DoorOpening>;
}

export interface AircraftConfiguration {
  id: string;
  name: string;
  applicability: SourcedValue<string>;
  compartments: Compartment[];
}

export interface AircraftType {
  id: string;
  manufacturer: string;
  model: string;
  /** Official type designation, e.g. EMB-505. */
  designation: string;
  isFictional: boolean;
  sources: DataSource[];
  configurations: AircraftConfiguration[];
}

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  unverified: 'Unverified',
  preliminary: 'Preliminary — not validated',
  verified: 'Verified',
  fictional: 'Fictional test data',
};

/** The weakest status wins: one preliminary value makes the whole set preliminary. */
const STATUS_RANK: Record<VerificationStatus, number> = {
  fictional: 0,
  unverified: 1,
  preliminary: 2,
  verified: 3,
};

export function weakestStatus(statuses: VerificationStatus[]): VerificationStatus {
  if (statuses.length === 0) return 'unverified';
  return statuses.reduce((weakest, s) => (STATUS_RANK[s] < STATUS_RANK[weakest] ? s : weakest));
}

export function compartmentStatus(c: Compartment): VerificationStatus {
  return weakestStatus([c.volumeMm3.status, c.maxWeightKg.status, c.geometry.status, c.door.status]);
}

export function aircraftDisplayName(a: AircraftType): string {
  return `${a.manufacturer} ${a.model} (${a.designation})`;
}
