import { useState } from 'react';
import { useApp } from '../app/AppContext';
import { paths } from '../app/router';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { resolveSelection } from '../data/aircraft';
import { computeTotals } from '../domain/baggage';
import type { LoadPlan } from '../domain/loadPlan';
import { formatWeight } from '../domain/units';

export function SavedPlansPage() {
  const { repository, settings, notify } = useApp();
  const [plans, setPlans] = useState<LoadPlan[]>(() => repository.list());
  const [toDelete, setToDelete] = useState<LoadPlan | null>(null);

  return (
    <>
      <PageHeader
        title="Saved Plans"
        subtitle="Plans are stored only in this browser on this device."
        actions={
          <a className="btn btn-primary" href={paths.newPlan}>
            ＋ New Load Plan
          </a>
        }
      />

      {repository.warnings.length > 0 && (
        <div className="callout callout-warning">
          {repository.warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
        </div>
      )}

      {plans.length === 0 ? (
        <div className="card empty-state">
          <p>No saved plans yet.</p>
        </div>
      ) : (
        <ul className="plan-list">
          {plans.map((p) => {
            const sel = resolveSelection(p.aircraftId, p.configurationId, p.compartmentId);
            const totals = computeTotals(p.items);
            return (
              <li key={p.id} className="card plan-card">
                <div className="plan-info">
                  <a className="plan-name" href={paths.plan(p.id)}>
                    {p.name}
                  </a>
                  <div className="muted small">
                    {sel
                      ? `${sel.aircraft.isFictional ? 'FICTIONAL TEST — ' : ''}${sel.aircraft.model} · ${sel.compartment.name}`
                      : 'Aircraft data no longer available'}
                  </div>
                  <div className="muted small">
                    {totals.pieces} piece{totals.pieces === 1 ? '' : 's'} · {formatWeight(totals.weightKg, settings.unitSystem)} · Updated{' '}
                    {new Date(p.updatedAt).toLocaleString('en-GB')}
                  </div>
                </div>
                <div className="item-actions">
                  <a className="btn btn-secondary" href={paths.plan(p.id)}>
                    Open
                  </a>
                  <button type="button" className="btn btn-danger-outline" onClick={() => setToDelete(p)}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete plan?"
          message={`Delete “${toDelete.name}”? This cannot be undone.`}
          confirmLabel="Delete plan"
          danger
          onCancel={() => setToDelete(null)}
          onConfirm={() => {
            repository.delete(toDelete.id);
            setPlans(repository.list());
            setToDelete(null);
            notify('Plan deleted.');
          }}
        />
      )}
    </>
  );
}
