import { StatusBadge } from '../../components/StatusBadge';
import type { AircraftType, Compartment, SourcedValue } from '../../domain/aircraft';
import { formatLength, formatVolume, formatWeight, type UnitSystem } from '../../domain/units';

function Row<T>({ label, value, render, original }: { label: string; value: SourcedValue<T>; render: (v: T) => string; original?: boolean }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>
        {value.value === null ? <span className="unknown">Unknown</span> : render(value.value)}
        {original && value.original && (
          <span className="muted small"> (source: {value.original.value} {value.original.unit})</span>
        )}
        {value.note && <div className="muted small">{value.note}</div>}
      </td>
      <td>
        <StatusBadge status={value.status} />
      </td>
    </tr>
  );
}

export function CompartmentDetails({
  aircraft,
  compartment,
  unitSystem,
}: {
  aircraft: AircraftType;
  compartment: Compartment;
  unitSystem: UnitSystem;
}) {
  return (
    <div className="compartment-details">
      {aircraft.isFictional && (
        <div className="callout callout-fictional">
          <strong>Fictional test compartment — not real aircraft data.</strong> Used only for software development.
        </div>
      )}
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Property</th>
            <th scope="col">Value</th>
            <th scope="col">Data status</th>
          </tr>
        </thead>
        <tbody>
          <Row label="Volume" value={compartment.volumeMm3} render={(v) => formatVolume(v, unitSystem)} original />
          <Row label="Weight limit" value={compartment.maxWeightKg} render={(v) => formatWeight(v, unitSystem)} />
          <Row
            label="Geometry"
            value={compartment.geometry}
            render={(g) =>
              `${formatLength(g.lengthMm, unitSystem)} × ${formatLength(g.widthMm, unitSystem)} × ${formatLength(g.heightMm, unitSystem)} (box)`
            }
          />
          <Row
            label="Door opening"
            value={compartment.door}
            render={(d) => `${formatLength(d.widthMm, unitSystem)} W × ${formatLength(d.heightMm, unitSystem)} H`}
          />
        </tbody>
      </table>
    </div>
  );
}
