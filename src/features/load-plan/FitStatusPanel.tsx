import { VERIFICATION_LABELS } from '../../domain/aircraft';
import type { FitAssessment, ReferenceCheck } from '../../domain/fitStatus';
import { formatVolume, formatWeight, type UnitSystem } from '../../domain/units';

function CheckRow({ label, check, format }: { label: string; check: ReferenceCheck; format: (v: number) => string }) {
  let text: string;
  let cls: string;
  if (check.state === 'unknown') {
    text = 'Reference limit unknown';
    cls = 'check-unknown';
  } else if (check.state === 'exceeds') {
    text = `Exceeds reference limit of ${format(check.limit!)}`;
    cls = 'check-exceeds';
  } else {
    text = `Below reference limit of ${format(check.limit!)} — this does not confirm a fit`;
    cls = 'check-within';
  }
  return (
    <li className={`check ${cls}`}>
      <span className="check-label">{label}</span>
      <span className="check-total">{format(check.total)}</span>
      <span className="check-text">
        {text}
        {check.limitStatus && check.state !== 'unknown' && (
          <span className="muted small"> · limit data: {VERIFICATION_LABELS[check.limitStatus]}</span>
        )}
      </span>
    </li>
  );
}

export function FitStatusPanel({ assessment, unitSystem }: { assessment: FitAssessment; unitSystem: UnitSystem }) {
  return (
    <section className="fit-panel" aria-live="polite">
      <div className={`fit-status fit-${assessment.code}`}>
        <span className="fit-icon" aria-hidden="true">{assessment.code === 'geometry-required' ? '⛔' : 'ℹ'}</span>
        <strong>{assessment.message}</strong>
      </div>
      <h3 className="section-subtitle">Reference checks (information only)</h3>
      <ul className="check-list">
        <CheckRow label="Weight" check={assessment.weight} format={(v) => formatWeight(v, unitSystem)} />
        <CheckRow label="Volume" check={assessment.volume} format={(v) => formatVolume(v, unitSystem)} />
      </ul>
      <p className="muted small">
        Total volume cannot show that baggage fits. Fit requires compartment geometry, door dimensions and a verified
        packing calculation, which are not available in this version.
      </p>
    </section>
  );
}
