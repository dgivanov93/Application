import { useApp } from '../../app/AppContext';
import type { UnitSystem } from '../../domain/units';

const OPTIONS: { value: UnitSystem; label: string }[] = [
  { value: 'metric', label: 'Metric (cm, kg)' },
  { value: 'imperial', label: 'Imperial (in, lb)' },
];

export function UnitToggle() {
  const { settings, setUnitSystem } = useApp();
  return (
    <div className="segmented" role="radiogroup" aria-label="Units">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={settings.unitSystem === o.value}
          className={`segmented-option${settings.unitSystem === o.value ? ' is-selected' : ''}`}
          onClick={() => setUnitSystem(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
