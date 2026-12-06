import type { BaggageTotals } from '../../domain/baggage';
import { formatVolume, formatWeight, type UnitSystem } from '../../domain/units';

export function PlanSummary({ totals, unitSystem }: { totals: BaggageTotals; unitSystem: UnitSystem }) {
  return (
    <div className="stat-row" aria-label="Baggage totals">
      <div className="stat">
        <span className="stat-label">Pieces</span>
        <span className="stat-value">{totals.pieces}</span>
      </div>
      <div className="stat">
        <span className="stat-label">Total volume</span>
        <span className="stat-value">{formatVolume(totals.volumeMm3, unitSystem)}</span>
      </div>
      <div className="stat">
        <span className="stat-label">Total weight</span>
        <span className="stat-value">{formatWeight(totals.weightKg, unitSystem)}</span>
      </div>
    </div>
  );
}
