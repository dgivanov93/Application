import { PageHeader } from '../components/PageHeader';

export function CargoPage() {
  return (
    <>
      <PageHeader title="Cargo Optimization" subtitle="Module B · Future module" />
      <section className="card empty-state">
        <span className="tag tag-future">Coming soon</span>
        <p>
          Planned: shipments on aircraft pallets and in ULD containers, with irregular contours, stacking restrictions,
          weight distribution and shipment priorities.
        </p>
        <p className="muted">This module is not available yet and performs no calculations.</p>
      </section>
    </>
  );
}
