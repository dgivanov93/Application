import { useApp } from '../app/AppContext';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { AIRCRAFT } from '../data/aircraft';
import { aircraftDisplayName } from '../domain/aircraft';
import { CompartmentDetails } from '../features/load-plan/CompartmentDetails';
import { UnitToggle } from '../features/units/UnitToggle';

export function AircraftDatabasePage() {
  const { settings } = useApp();
  return (
    <>
      <PageHeader
        title="Aircraft Database"
        subtitle="Read-only in this version. Unknown values are shown as “Unknown” and are never estimated."
        actions={<UnitToggle />}
      />
      {AIRCRAFT.map((a) => (
        <section key={a.id} className={`card${a.isFictional ? ' card-fictional' : ''}`}>
          <div className="card-header">
            <h2 className="card-title">{a.isFictional ? `${a.model} (${a.designation})` : aircraftDisplayName(a)}</h2>
            {a.isFictional && <span className="tag tag-fictional">Fictional — not a real aircraft</span>}
          </div>

          {a.configurations.map((cfg) => (
            <div key={cfg.id} className="config-block">
              <h3 className="section-subtitle">
                Configuration: {cfg.name}{' '}
                <span className="muted small">
                  · Applicability: {cfg.applicability.value ?? 'Unknown'}
                </span>{' '}
                <StatusBadge status={cfg.applicability.status} />
              </h3>
              {cfg.compartments.map((c) => (
                <div key={c.id} className="compartment-block">
                  <h4>
                    {c.name} <span className="muted small">({c.kind === 'baggage' ? 'baggage compartment' : 'cabin storage'})</span>
                  </h4>
                  <CompartmentDetails aircraft={a} compartment={c} unitSystem={settings.unitSystem} />
                </div>
              ))}
            </div>
          ))}

          <h3 className="section-subtitle">Sources</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Source</th>
                <th scope="col">Document / revision</th>
                <th scope="col">Applicability</th>
              </tr>
            </thead>
            <tbody>
              {a.sources.map((s) => (
                <tr key={s.id}>
                  <td>
                    {s.title}
                    {s.note && <div className="muted small">{s.note}</div>}
                  </td>
                  <td>
                    {s.documentReference ?? <span className="unknown">Not identified</span>}
                    {' · '}
                    {s.documentRevision ? `Rev. ${s.documentRevision}` : <span className="unknown">No revision</span>}
                    {s.revisionDate && ` (${s.revisionDate})`}
                  </td>
                  <td>{s.applicability ?? <span className="unknown">Unknown</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
