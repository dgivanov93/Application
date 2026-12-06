import { VERTICAL_AXIS_LABELS, itemVolumeMm3, type BaggageItem } from '../../domain/baggage';
import { formatLength, formatVolume, formatWeight, type UnitSystem } from '../../domain/units';

interface ItemListProps {
  items: BaggageItem[];
  unitSystem: UnitSystem;
  onEdit: (item: BaggageItem) => void;
  onDuplicate: (item: BaggageItem) => void;
  onDelete: (item: BaggageItem) => void;
}

export function ItemList({ items, unitSystem, onEdit, onDuplicate, onDelete }: ItemListProps) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>No baggage items yet.</p>
        <p className="muted">Use “Add item” to enter dimensions, weight and quantity.</p>
      </div>
    );
  }
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id} className="item-card">
          <div className="item-main">
            <div className="item-title">
              <span className="item-code">{item.code}</span>
              <span className="item-name">{item.name}</span>
              {item.quantity > 1 && <span className="tag">× {item.quantity}</span>}
            </div>
            <dl className="item-specs">
              <div>
                <dt>L × W × H</dt>
                <dd>
                  {formatLength(item.lengthMm, unitSystem)} × {formatLength(item.widthMm, unitSystem)} ×{' '}
                  {formatLength(item.heightMm, unitSystem)}
                </dd>
              </div>
              <div>
                <dt>Weight / piece</dt>
                <dd>{formatWeight(item.weightKg, unitSystem)}</dd>
              </div>
              <div>
                <dt>Volume / piece</dt>
                <dd>{formatVolume(itemVolumeMm3(item), unitSystem)}</dd>
              </div>
              <div>
                <dt>Rotations</dt>
                <dd>{item.allowedVerticalAxes.map((a) => VERTICAL_AXIS_LABELS[a].split(' (')[0]).join(', ')}</dd>
              </div>
              <div>
                <dt>Stacking</dt>
                <dd>{item.stackable ? 'Stackable' : 'Non-stackable'}</dd>
              </div>
            </dl>
          </div>
          <div className="item-actions">
            <button type="button" className="btn btn-secondary" onClick={() => onEdit(item)}>
              Edit
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => onDuplicate(item)}>
              Duplicate
            </button>
            <button type="button" className="btn btn-danger-outline" onClick={() => onDelete(item)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
