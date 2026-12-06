import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { navigate, paths } from '../../app/router';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { AIRCRAFT, findAircraft, resolveSelection } from '../../data/aircraft';
import { aircraftDisplayName, compartmentStatus } from '../../domain/aircraft';
import { computeTotals, duplicateItem, type BaggageItem } from '../../domain/baggage';
import { assessFit } from '../../domain/fitStatus';
import { createId, LOAD_PLAN_SCHEMA_VERSION, type LoadPlan } from '../../domain/loadPlan';
import { ItemFormDialog } from '../../features/baggage-items/ItemFormDialog';
import { ItemList } from '../../features/baggage-items/ItemList';
import { CompartmentDetails } from '../../features/load-plan/CompartmentDetails';
import { FitStatusPanel } from '../../features/load-plan/FitStatusPanel';
import { PlanSummary } from '../../features/load-plan/PlanSummary';
import { UnitToggle } from '../../features/units/UnitToggle';

function newPlan(): LoadPlan {
  const aircraft = AIRCRAFT[0];
  const configuration = aircraft.configurations[0];
  const now = new Date().toISOString();
  return {
    schemaVersion: LOAD_PLAN_SCHEMA_VERSION,
    id: createId(),
    name: 'Untitled load plan',
    aircraftId: aircraft.id,
    configurationId: configuration.id,
    compartmentId: configuration.compartments[0].id,
    items: [],
    createdAt: now,
    updatedAt: now,
  };
}

type Dialog =
  | { kind: 'add' }
  | { kind: 'edit'; item: BaggageItem }
  | { kind: 'delete'; item: BaggageItem }
  | null;

export function PlanEditorPage({ planId }: { planId: string | null }) {
  const { repository, settings, notify } = useApp();
  const unitSystem = settings.unitSystem;

  const stored = useMemo(() => (planId ? repository.get(planId) : undefined), [planId, repository]);
  const [plan, setPlan] = useState<LoadPlan>(() => stored ?? newPlan());
  const [isSaved, setIsSaved] = useState<boolean>(!!stored);
  const [dirty, setDirty] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  if (planId && !stored) {
    return (
      <>
        <PageHeader title="Plan not found" />
        <div className="card">
          <p>This load plan does not exist on this device. It may have been deleted.</p>
          <a className="btn btn-primary" href={paths.saved}>
            Go to Saved Plans
          </a>
        </div>
      </>
    );
  }

  const selection = resolveSelection(plan.aircraftId, plan.configurationId, plan.compartmentId);
  const aircraft = findAircraft(plan.aircraftId) ?? AIRCRAFT[0];
  const configuration = selection?.configuration ?? aircraft.configurations[0];
  const compartment = selection?.compartment ?? configuration.compartments[0];

  const totals = computeTotals(plan.items);
  const assessment = assessFit(compartment, plan.items);

  const update = (patch: Partial<LoadPlan>) => {
    setPlan((p) => ({ ...p, ...patch }));
    setDirty(true);
  };

  const selectAircraft = (id: string) => {
    const a = findAircraft(id);
    if (!a) return;
    const cfg = a.configurations[0];
    update({ aircraftId: a.id, configurationId: cfg.id, compartmentId: cfg.compartments[0].id });
  };

  const save = () => {
    const toSave: LoadPlan = { ...plan, name: plan.name.trim() || 'Untitled load plan', updatedAt: new Date().toISOString() };
    repository.save(toSave);
    setPlan(toSave);
    setDirty(false);
    notify('Plan saved on this device.');
    if (!isSaved) {
      setIsSaved(true);
      navigate(paths.plan(toSave.id), true);
    }
  };

  const onSaveItem = (value: Omit<BaggageItem, 'id'>) => {
    if (dialog?.kind === 'edit') {
      update({ items: plan.items.map((i) => (i.id === dialog.item.id ? { ...value, id: i.id } : i)) });
    } else {
      update({ items: [...plan.items, { ...value, id: createId() }] });
    }
    setDialog(null);
  };

  return (
    <>
      <PageHeader
        title={isSaved ? 'Load Plan' : 'New Load Plan'}
        subtitle="Module A · Business Aviation Baggage"
        actions={
          <>
            {dirty && <span className="tag tag-warning">Unsaved changes</span>}
            <button type="button" className="btn btn-primary" onClick={save}>
              Save plan
            </button>
          </>
        }
      />

      <section className="card">
        <h2 className="card-title">Plan</h2>
        <div className="form-grid form-grid-2">
          <label className="field">
            <span className="field-label">Plan name</span>
            <input type="text" value={plan.name} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className="field">
            <span className="field-label">Units</span>
            <UnitToggle />
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">Aircraft and compartment</h2>
        <div className="form-grid form-grid-3">
          <label className="field">
            <span className="field-label">Aircraft</span>
            <select value={aircraft.id} onChange={(e) => selectAircraft(e.target.value)}>
              {AIRCRAFT.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.isFictional ? `${a.model} — FICTIONAL TEST DATA` : aircraftDisplayName(a)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Configuration</span>
            <select
              value={configuration.id}
              onChange={(e) => {
                const cfg = aircraft.configurations.find((c) => c.id === e.target.value);
                if (cfg) update({ configurationId: cfg.id, compartmentId: cfg.compartments[0].id });
              }}
            >
              {aircraft.configurations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Compartment</span>
            <select value={compartment.id} onChange={(e) => update({ compartmentId: e.target.value })}>
              {configuration.compartments.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="data-status-line">
          <span className="muted">Compartment data status:</span> <StatusBadge status={compartmentStatus(compartment)} />
        </div>
        <CompartmentDetails aircraft={aircraft} compartment={compartment} unitSystem={unitSystem} />
      </section>

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">Baggage</h2>
          <button type="button" className="btn btn-primary" onClick={() => setDialog({ kind: 'add' })}>
            ＋ Add item
          </button>
        </div>
        <PlanSummary totals={totals} unitSystem={unitSystem} />
        <ItemList
          items={plan.items}
          unitSystem={unitSystem}
          onEdit={(item) => setDialog({ kind: 'edit', item })}
          onDuplicate={(item) => {
            const index = plan.items.findIndex((i) => i.id === item.id);
            const copy = duplicateItem(item, plan.items, createId());
            update({ items: [...plan.items.slice(0, index + 1), copy, ...plan.items.slice(index + 1)] });
          }}
          onDelete={(item) => setDialog({ kind: 'delete', item })}
        />
      </section>

      <section className="card">
        <h2 className="card-title">Plan status</h2>
        <FitStatusPanel assessment={assessment} unitSystem={unitSystem} />
      </section>

      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <ItemFormDialog
          item={dialog.kind === 'edit' ? dialog.item : null}
          items={plan.items}
          unitSystem={unitSystem}
          onSave={onSaveItem}
          onCancel={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete item?"
          message={`Delete ${dialog.item.code} “${dialog.item.name}” from this plan?`}
          confirmLabel="Delete"
          danger
          onCancel={() => setDialog(null)}
          onConfirm={() => {
            update({ items: plan.items.filter((i) => i.id !== dialog.item.id) });
            setDialog(null);
          }}
        />
      )}
    </>
  );
}
