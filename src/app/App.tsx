import { Disclaimer } from '../components/Disclaimer';
import { PlanEditorPage } from '../modules/baggage/PlanEditorPage';
import { AircraftDatabasePage } from '../pages/AircraftDatabasePage';
import { CargoPage } from '../pages/CargoPage';
import { DashboardPage } from '../pages/DashboardPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SavedPlansPage } from '../pages/SavedPlansPage';
import { SettingsPage } from '../pages/SettingsPage';
import { useApp } from './AppContext';
import { Navigation } from './Navigation';
import { useRoute, type Route } from './router';

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'dashboard':
      return <DashboardPage />;
    case 'new-plan':
      return <PlanEditorPage key="new" planId={null} />;
    case 'edit-plan':
      return <PlanEditorPage key={route.id} planId={route.id} />;
    case 'aircraft':
      return <AircraftDatabasePage />;
    case 'saved':
      return <SavedPlansPage />;
    case 'settings':
      return <SettingsPage />;
    case 'cargo':
      return <CargoPage />;
    default:
      return <NotFoundPage />;
  }
}

export function App() {
  const route = useRoute();
  const { toast } = useApp();
  return (
    <div className="app-shell">
      <Navigation route={route} />
      <div className="app-main">
        <main className="app-content">
          <Page route={route} />
        </main>
        <Disclaimer />
      </div>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
