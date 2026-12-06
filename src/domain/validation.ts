/**
 * Input validation for baggage items.
 *
 * Form fields are strings in the user's unit system. Valid input is converted
 * to mm / kg. Fields the user did not change keep their exact stored value,
 * so switching units and saving never introduces rounding drift.
 */

import type { BaggageItem, VerticalAxis } from './baggage';
import { lengthToMm, weightToKg, type UnitSystem } from './units';

export interface ItemDraft {
  code: string;
  name: string;
  length: string;
  width: string;
  height: string;
  weight: string;
  quantity: string;
  allowedVerticalAxes: VerticalAxis[];
  stackable: boolean;
}

export type DraftField = keyof ItemDraft;
export type DraftErrors = Partial<Record<DraftField, string>>;

/** Sanity limits for input checking only. They are NOT aircraft limits. */
export const LIMITS = {
  nameMaxLength: 60,
  codeMaxLength: 20,
  maxDimensionMm: 5000,
  maxWeightKg: 1000,
  maxQuantity: 99,
} as const;

const CODE_PATTERN = /^[A-Za-z0-9_-]+$/;
const NUMBER_PATTERN = /^\d+([.,]\d+)?$/;

/** Parses a positive decimal number. Accepts "." or "," as decimal separator. */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  if (!NUMBER_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

export interface ValidationContext {
  unitSystem: UnitSystem;
  /** Codes of the OTHER items in the plan (for uniqueness). */
  otherCodes: string[];
  /** When editing: the stored item and the draft as first shown in the form. */
  original?: BaggageItem;
  initialDraft?: ItemDraft;
}

export type ValidationResult =
  | { ok: true; value: Omit<BaggageItem, 'id'> }
  | { ok: false; errors: DraftErrors };

export function validateItemDraft(draft: ItemDraft, ctx: ValidationContext): ValidationResult {
  const errors: DraftErrors = {};
  const unitLength = ctx.unitSystem === 'metric' ? 'cm' : 'in';

  const name = draft.name.trim();
  if (!name) errors.name = 'Enter a name.';
  else if (name.length > LIMITS.nameMaxLength)
    errors.name = `Use at most ${LIMITS.nameMaxLength} characters.`;

  const code = draft.code.trim().toUpperCase();
  if (!code) errors.code = 'Enter an ID.';
  else if (code.length > LIMITS.codeMaxLength)
    errors.code = `Use at most ${LIMITS.codeMaxLength} characters.`;
  else if (!CODE_PATTERN.test(code)) errors.code = 'Use only letters, digits, "-" and "_".';
  else if (ctx.otherCodes.some((c) => c.toUpperCase() === code))
    errors.code = 'This ID is already used in this plan.';

  const unchanged = (field: DraftField) =>
    ctx.original !== undefined && ctx.initialDraft !== undefined && ctx.initialDraft[field] === draft[field];

  const readLength = (field: 'length' | 'width' | 'height', storedMm: number | undefined): number | null => {
    if (unchanged(field) && storedMm !== undefined) return storedMm;
    const n = parseDecimal(draft[field]);
    if (n === null || n <= 0) {
      errors[field] = `Enter a number greater than 0 (${unitLength}).`;
      return null;
    }
    const mm = lengthToMm(n, ctx.unitSystem);
    if (mm > LIMITS.maxDimensionMm) {
      errors[field] = `Must not exceed ${LIMITS.maxDimensionMm / 10} cm (input check).`;
      return null;
    }
    return mm;
  };

  const lengthMm = readLength('length', ctx.original?.lengthMm);
  const widthMm = readLength('width', ctx.original?.widthMm);
  const heightMm = readLength('height', ctx.original?.heightMm);

  let weightKg: number | null = null;
  if (unchanged('weight') && ctx.original) {
    weightKg = ctx.original.weightKg;
  } else {
    const n = parseDecimal(draft.weight);
    if (n === null || n <= 0) {
      errors.weight = `Enter a number greater than 0 (${ctx.unitSystem === 'metric' ? 'kg' : 'lb'}).`;
    } else {
      weightKg = weightToKg(n, ctx.unitSystem);
      if (weightKg > LIMITS.maxWeightKg) {
        errors.weight = `Must not exceed ${LIMITS.maxWeightKg} kg per piece (input check).`;
        weightKg = null;
      }
    }
  }

  const qtyText = draft.quantity.trim();
  const quantity = /^\d+$/.test(qtyText) ? Number(qtyText) : NaN;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > LIMITS.maxQuantity) {
    errors.quantity = `Enter a whole number from 1 to ${LIMITS.maxQuantity}.`;
  }

  if (draft.allowedVerticalAxes.length === 0) {
    errors.allowedVerticalAxes = 'Allow at least one orientation.';
  }

  if (
    Object.keys(errors).length > 0 ||
    lengthMm === null ||
    widthMm === null ||
    heightMm === null ||
    weightKg === null
  ) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      code,
      name,
      lengthMm,
      widthMm,
      heightMm,
      weightKg,
      quantity,
      allowedVerticalAxes: [...draft.allowedVerticalAxes],
      stackable: draft.stackable,
    },
  };
}
