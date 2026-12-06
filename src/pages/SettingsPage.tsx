import { useState } from 'react';
import { useApp } from '../app/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DISCLAIMER_TEXT } from '../components/Disclaimer';
import { PageHeader } from '../components/PageHeader';
import { UnitToggle } from '../features/units/UnitToggle';

export function SettingsPage() {
  const { repository, notify } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <>
      <PageHeader title="Settings" />
      <section className="card">
        <h2 className="card-title">Units</h2>
        <p className="muted">
          Choose how values are entered and displayed. Calculations always use millimetres and kilograms internally.
        </p>
        <UnitToggle />
      </section>

      <section className="card">
        <h2 className="card-title">Data on this device</h2>
        <p className="muted">
          Load plans are stored in this browser only. Clearing Safari website data also deletes them.
        </p>
        <button type="button" className="btn btn-danger-outline" onClick={() => setConfirmClear(true)}>
          Delete all saved plans
        </button>
      </section>

      <section className="card">
        <h2 className="card-title">About</h2>
        <p>AeroLoad 3D · version {__APP_VERSION__} · Milestone 1 (frontend MVP)</p>
        <p className="muted">{DISCLAIMER_TEXT}</p>
      </section>

      {confirmClear && (
        <ConfirmDialog
          title="Delete all saved plans?"
          message="All load plans stored on this device will be deleted. This cannot be undone."
          confirmLabel="Delete all"
          danger
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            repository.clear();
            setConfirmClear(false);
            notify('All saved plans deleted.');
          }}
        />
      )}
    </>
  );
}
