import { useMemo, useState } from 'react';
import { Modal } from '../../components/Modal';
import {
  VERTICAL_AXES,
  VERTICAL_AXIS_LABELS,
  nextItemCode,
  type BaggageItem,
  type VerticalAxis,
} from '../../domain/baggage';
import { UNIT_LABELS, lengthInputValue, weightInputValue, type UnitSystem } from '../../domain/units';
import { validateItemDraft, type DraftErrors, type DraftField, type ItemDraft } from '../../domain/validation';

interface ItemFormDialogProps {
  /** Item being edited, or null to add a new one. */
  item: BaggageItem | null;
  /** All items currently in the plan. */
  items: BaggageItem[];
  unitSystem: UnitSystem;
  onSave: (value: Omit<BaggageItem, 'id'>) => void;
  onCancel: () => void;
}

function toDraft(item: BaggageItem | null, items: BaggageItem[], unitSystem: UnitSystem): ItemDraft {
  if (!item) {
    return {
      code: nextItemCode(items),
      name: '',
      length: '',
      width: '',
      height: '',
      weight: '',
      quantity: '1',
      allowedVerticalAxes: ['height'],
      stackable: true,
    };
  }
  return {
    code: item.code,
    name: item.name,
    length: lengthInputValue(item.lengthMm, unitSystem),
    width: lengthInputValue(item.widthMm, unitSystem),
    height: lengthInputValue(item.heightMm, unitSystem),
    weight: weightInputValue(item.weightKg, unitSystem),
    quantity: String(item.quantity),
    allowedVerticalAxes: [...item.allowedVerticalAxes],
    stackable: item.stackable,
  };
}

export function ItemFormDialog({ item, items, unitSystem, onSave, onCancel }: ItemFormDialogProps) {
  const initialDraft = useMemo(() => toDraft(item, items, unitSystem), [item, items, unitSystem]);
  const [draft, setDraft] = useState<ItemDraft>(initialDraft);
  const [errors, setErrors] = useState<DraftErrors>({});
  const labels = UNIT_LABELS[unitSystem];

  const set = <K extends DraftField>(field: K, value: ItemDraft[K]) => {
    setDraft((d) => ({ ...d, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const toggleAxis = (axis: VerticalAxis) => {
    const has = draft.allowedVerticalAxes.includes(axis);
    set(
      'allowedVerticalAxes',
      has ? draft.allowedVerticalAxes.filter((a) => a !== axis) : VERTICAL_AXES.filter((a) => a === axis || draft.allowedVerticalAxes.includes(a)),
    );
  };

  const submit = () => {
    const result = validateItemDraft(draft, {
      unitSystem,
      otherCodes: items.filter((i) => i.id !== item?.id).map((i) => i.code),
      original: item ?? undefined,
      initialDraft: item ? initialDraft : undefined,
    });
    if (result.ok) onSave(result.value);
    else setErrors(result.errors);
  };

  const field = (name: 'length' | 'width' | 'height' | 'weight', label: string, unit: string) => (
    <label className={`field${errors[name] ? ' has-error' : ''}`}>
      <span className="field-label">
        {label} <span className="field-unit">({unit})</span>
      </span>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={draft[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={!!errors[name]}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </label>
  );

  return (
    <Modal
      title={item ? `Edit ${item.code}` : 'Add baggage item'}
      onClose={onCancel}
      wide
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={submit}>
            {item ? 'Save changes' : 'Add item'}
          </button>
        </>
      }
    >
      <form
        className="item-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        noValidate
      >
        <div className="form-grid form-grid-2">
          <label className={`field${errors.name ? ' has-error' : ''}`}>
            <span className="field-label">Name</span>
            <input
              type="text"
              value={draft.name}
              placeholder="e.g. Large suitcase"
              onChange={(e) => set('name', e.target.value)}
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
          <label className={`field${errors.code ? ' has-error' : ''}`}>
            <span className="field-label">Unique ID</span>
            <input
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              value={draft.code}
              onChange={(e) => set('code', e.target.value)}
              aria-invalid={!!errors.code}
            />
            {errors.code && <span className="field-error">{errors.code}</span>}
          </label>
        </div>

        <div className="form-grid form-grid-3">
          {field('length', 'Length', labels.length)}
          {field('width', 'Width', labels.length)}
          {field('height', 'Height', labels.length)}
        </div>

        <div className="form-grid form-grid-2">
          {field('weight', 'Weight per piece', labels.weight)}
          <label className={`field${errors.quantity ? ' has-error' : ''}`}>
            <span className="field-label">Quantity</span>
            <div className="stepper">
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                aria-label="Decrease quantity"
                onClick={() => set('quantity', String(Math.max(1, (parseInt(draft.quantity, 10) || 1) - 1)))}
              >
                −
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={draft.quantity}
                onChange={(e) => set('quantity', e.target.value)}
                aria-invalid={!!errors.quantity}
              />
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                aria-label="Increase quantity"
                onClick={() => set('quantity', String(Math.min(99, (parseInt(draft.quantity, 10) || 0) + 1)))}
              >
                +
              </button>
            </div>
            {errors.quantity && <span className="field-error">{errors.quantity}</span>}
          </label>
        </div>

        <fieldset className={`field${errors.allowedVerticalAxes ? ' has-error' : ''}`}>
          <legend className="field-label">Allowed rotations</legend>
          <p className="field-hint">Rotating flat on the floor (90° turn) is always allowed.</p>
          <div className="choice-row">
            {VERTICAL_AXES.map((axis) => (
              <label key={axis} className={`choice${draft.allowedVerticalAxes.includes(axis) ? ' is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={draft.allowedVerticalAxes.includes(axis)}
                  onChange={() => toggleAxis(axis)}
                />
                <span>{VERTICAL_AXIS_LABELS[axis]}</span>
              </label>
            ))}
          </div>
          {errors.allowedVerticalAxes && <span className="field-error">{errors.allowedVerticalAxes}</span>}
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">Stacking</legend>
          <div className="choice-row">
            <label className={`choice${draft.stackable ? ' is-checked' : ''}`}>
              <input type="radio" name="stackable" checked={draft.stackable} onChange={() => set('stackable', true)} />
              <span>Stackable (items may go on top)</span>
            </label>
            <label className={`choice${!draft.stackable ? ' is-checked' : ''}`}>
              <input type="radio" name="stackable" checked={!draft.stackable} onChange={() => set('stackable', false)} />
              <span>Non-stackable (nothing on top)</span>
            </label>
          </div>
        </fieldset>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
