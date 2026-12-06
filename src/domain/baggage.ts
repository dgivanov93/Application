/**
 * Baggage items and plan totals. All values in mm / kg.
 */

/** Which item dimension may point up (vertical) when loaded. */
export type VerticalAxis = 'height' | 'width' | 'length';

export const VERTICAL_AXES: VerticalAxis[] = ['height', 'width', 'length'];

export const VERTICAL_AXIS_LABELS: Record<VerticalAxis, string> = {
  height: 'Upright (height vertical)',
  width: 'On its side (width vertical)',
  length: 'On its end (length vertical)',
};

export interface BaggageItem {
  /** Internal unique ID (never shown, never edited). */
  id: string;
  /** User-visible unique ID within a plan, e.g. "BAG-001". */
  code: string;
  name: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  /** Weight of ONE piece. */
  weightKg: number;
  quantity: number;
  /**
   * Allowed rotations. Each entry allows the item to rest with that dimension
   * vertical; rotating 90° about the vertical axis is always allowed.
   */
  allowedVerticalAxes: VerticalAxis[];
  /** Whether other items may be placed on top of this item. */
  stackable: boolean;
}

/** An axis-aligned orientation: the item's extent along x (length), y (width), z (up). */
export interface Orientation {
  xMm: number;
  yMm: number;
  zMm: number;
  verticalAxis: VerticalAxis;
}

/**
 * Lists the distinct axis-aligned orientations permitted for an item.
 * Used by the future packing engine; duplicates (e.g. cubes) are removed.
 */
export function allowedOrientations(item: BaggageItem): Orientation[] {
  const dims: Record<VerticalAxis, number> = {
    length: item.lengthMm,
    width: item.widthMm,
    height: item.heightMm,
  };
  const result: Orientation[] = [];
  const seen = new Set<string>();
  for (const axis of VERTICAL_AXES) {
    if (!item.allowedVerticalAxes.includes(axis)) continue;
    const [a, b] = VERTICAL_AXES.filter((x) => x !== axis).map((x) => dims[x]);
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const key = `${x}|${y}|${dims[axis]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({ xMm: x, yMm: y, zMm: dims[axis], verticalAxis: axis });
    }
  }
  return result;
}

export function itemVolumeMm3(item: BaggageItem): number {
  return item.lengthMm * item.widthMm * item.heightMm;
}

export interface BaggageTotals {
  pieces: number;
  volumeMm3: number;
  weightKg: number;
}

export function computeTotals(items: BaggageItem[]): BaggageTotals {
  return items.reduce<BaggageTotals>(
    (t, item) => ({
      pieces: t.pieces + item.quantity,
      volumeMm3: t.volumeMm3 + itemVolumeMm3(item) * item.quantity,
      weightKg: t.weightKg + item.weightKg * item.quantity,
    }),
    { pieces: 0, volumeMm3: 0, weightKg: 0 },
  );
}

/** Suggests the next free code: BAG-001, BAG-002, ... */
export function nextItemCode(items: Pick<BaggageItem, 'code'>[]): string {
  const used = new Set(items.map((i) => i.code.toUpperCase()));
  for (let n = 1; n < 10_000; n++) {
    const code = `BAG-${String(n).padStart(3, '0')}`;
    if (!used.has(code)) return code;
  }
  return `BAG-${Date.now()}`;
}

export function duplicateItem(item: BaggageItem, items: BaggageItem[], newId: string): BaggageItem {
  return {
    ...item,
    allowedVerticalAxes: [...item.allowedVerticalAxes],
    id: newId,
    code: nextItemCode(items),
    name: `${item.name} (copy)`,
  };
}
