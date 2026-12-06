/**
 * Load plan persistence.
 *
 * `PlanRepository` hides the storage technology. Milestone 1 uses browser
 * localStorage; a Supabase implementation can be added later without
 * changing the screens.
 */

import type { BaggageItem, VerticalAxis } from '../domain/baggage';
import { LOAD_PLAN_SCHEMA_VERSION, type LoadPlan } from '../domain/loadPlan';
import type { KeyValueStore } from './keyValueStore';

export interface PlanRepository {
  list(): LoadPlan[];
  get(id: string): LoadPlan | undefined;
  save(plan: LoadPlan): void;
  delete(id: string): void;
  clear(): void;
  /** Problems found while reading stored data (corrupt JSON, skipped records). */
  readonly warnings: string[];
}

export const PLANS_KEY = 'aeroload3d.plans.v1';

interface StoredPlans {
  schemaVersion: number;
  plans: unknown[];
}

const AXES: VerticalAxis[] = ['height', 'width', 'length'];

const isPositive = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const isString = (v: unknown): v is string => typeof v === 'string';

function isItem(v: unknown): v is BaggageItem {
  if (!v || typeof v !== 'object') return false;
  const i = v as Record<string, unknown>;
  return (
    isString(i.id) &&
    isString(i.code) &&
    isString(i.name) &&
    isPositive(i.lengthMm) &&
    isPositive(i.widthMm) &&
    isPositive(i.heightMm) &&
    isPositive(i.weightKg) &&
    Number.isInteger(i.quantity) &&
    (i.quantity as number) >= 1 &&
    Array.isArray(i.allowedVerticalAxes) &&
    i.allowedVerticalAxes.length > 0 &&
    i.allowedVerticalAxes.every((a) => AXES.includes(a as VerticalAxis)) &&
    typeof i.stackable === 'boolean'
  );
}

export function isLoadPlan(v: unknown): v is LoadPlan {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return (
    p.schemaVersion === LOAD_PLAN_SCHEMA_VERSION &&
    isString(p.id) &&
    isString(p.name) &&
    isString(p.aircraftId) &&
    isString(p.configurationId) &&
    isString(p.compartmentId) &&
    isString(p.createdAt) &&
    isString(p.updatedAt) &&
    Array.isArray(p.items) &&
    p.items.every(isItem)
  );
}

export class LocalPlanRepository implements PlanRepository {
  readonly warnings: string[] = [];
  private store: KeyValueStore;

  constructor(store: KeyValueStore) {
    this.store = store;
  }

  private read(): LoadPlan[] {
    const raw = this.store.getItem(PLANS_KEY);
    if (raw === null) return [];
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      this.warn('Saved plans could not be read (corrupt data). A backup copy was kept.');
      this.store.setItem(`${PLANS_KEY}.corrupt-backup`, raw);
      return [];
    }
    const data = parsed as StoredPlans;
    if (!data || typeof data !== 'object' || !Array.isArray(data.plans)) {
      this.warn('Saved plans have an unknown format and were ignored.');
      return [];
    }
    const valid = data.plans.filter(isLoadPlan);
    const skipped = data.plans.length - valid.length;
    if (skipped > 0) this.warn(`${skipped} saved plan(s) were invalid and were skipped.`);
    return valid;
  }

  private warn(message: string) {
    if (!this.warnings.includes(message)) this.warnings.push(message);
  }

  private write(plans: LoadPlan[]) {
    const data: StoredPlans = { schemaVersion: LOAD_PLAN_SCHEMA_VERSION, plans };
    this.store.setItem(PLANS_KEY, JSON.stringify(data));
  }

  list(): LoadPlan[] {
    return this.read().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  get(id: string): LoadPlan | undefined {
    return this.read().find((p) => p.id === id);
  }

  save(plan: LoadPlan): void {
    const plans = this.read();
    const index = plans.findIndex((p) => p.id === plan.id);
    if (index >= 0) plans[index] = plan;
    else plans.push(plan);
    this.write(plans);
  }

  delete(id: string): void {
    this.write(this.read().filter((p) => p.id !== id));
  }

  clear(): void {
    this.store.removeItem(PLANS_KEY);
  }
}
