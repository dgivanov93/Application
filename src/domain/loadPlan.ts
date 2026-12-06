import type { BaggageItem } from './baggage';

export const LOAD_PLAN_SCHEMA_VERSION = 1;

export interface LoadPlan {
  schemaVersion: typeof LOAD_PLAN_SCHEMA_VERSION;
  id: string;
  name: string;
  aircraftId: string;
  configurationId: string;
  compartmentId: string;
  items: BaggageItem[];
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}

export function createId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  // Fallback for non-secure contexts where randomUUID is unavailable.
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
