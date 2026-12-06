import { useApp } from '../app/AppContext';
import { paths } from '../app/router';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { AIRCRAFT } from '../data/aircraft';
import { aircraftDisplayName, compartmentStatus, weakestStatus } from '../domain/aircraft';

export function DashboardPage() {
  const { repository } = useApp();
  const plans = repository.list();
  const recent = plans.slice(0, 3);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Aviation baggage load planning" />

      <div className="tile-grid">
        <a className="tile tile-primary" href={paths.newPlan}>
          <span className="tile-icon" aria-hidden="true">＋</span>
          <span className="tile-title">New Load Plan</span>
          <span className="tile-text">Select an aircraft compartment and enter baggage.</span>
        </a>
        <a className="tile" href={paths.saved}>
          <span className="tile-icon" aria-hidden="true">▤</span>
          <span className="tile-title">Saved Plans</span>
          <span className="tile-text">
            {plans.length} plan{plans.length === 1 ? '' : 's'} saved on this device
          </span>
        </a>
        <a className="tile" href={paths.aircraft}>
          <span className="tile-icon" aria-hidden="true">✈</span>
          <span className="tile-title">Aircraft Database</span>
          <span className="tile-text">Compartment data, sources and verification status.</span>
        </a>
        <a className="tile tile-future" href={paths.cargo}>
          <span className="tile-icon" aria-hidden="true">▦</span>
          <span className="tile-title">Cargo Optimization</span>
          <span className="tile-text">Pallets and ULD containers.</span>
          <span className="tag tag-future">Coming soon</span>
        </a>
      </div>

      <section className="card">
        <h2 className="card-title">Aircraft data status</h2>
        <ul className="status-list">
          {AIRCRAFT.map((a) => {
            const status = weakestStatus(a.configurations.flatMap((c) => c.compartments).map(compartmentStatus));
            return (
              <li key={a.id}>
                <span>{a.isFictional ? `${a.model} (test only)` : aircraftDisplayName(a)}</span>
                <StatusBadge status={status} />
              </li>
            );
          })}
        </ul>
        <p className="muted small">
          Embraer Phenom 300 values are preliminary reference information, not validated operational data. Compartment
          geometry and door dimensions are not yet available, so fit cannot be verified.
        </p>
      </section>

      {recent.length > 0 && (
        <section className="card">
          <h2 className="card-title">Recent plans</h2>
          <ul className="link-list">
            {recent.map((p) => (
              <li key={p.id}>
                <a href={paths.plan(p.id)}>{p.name}</a>
                <span className="muted small">Updated {new Date(p.updatedAt).toLocaleString('en-GB')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
