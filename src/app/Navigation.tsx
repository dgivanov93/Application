import { paths, type Route } from './router';

interface NavItem {
  href: string;
  label: string;
  icon: string;
  active: (r: Route) => boolean;
  future?: boolean;
}

const NAV: NavItem[] = [
  { href: paths.dashboard, label: 'Dashboard', icon: '◧', active: (r) => r.name === 'dashboard' },
  { href: paths.newPlan, label: 'New Load Plan', icon: '＋', active: (r) => r.name === 'new-plan' || r.name === 'edit-plan' },
  { href: paths.aircraft, label: 'Aircraft Database', icon: '✈', active: (r) => r.name === 'aircraft' },
  { href: paths.saved, label: 'Saved Plans', icon: '▤', active: (r) => r.name === 'saved' },
  { href: paths.settings, label: 'Settings', icon: '⚙', active: (r) => r.name === 'settings' },
  { href: paths.cargo, label: 'Cargo Optimization', icon: '▦', active: (r) => r.name === 'cargo', future: true },
];

export function Navigation({ route }: { route: Route }) {
  return (
    <nav className="app-nav" aria-label="Main navigation">
      <a className="brand" href={paths.dashboard}>
        <span className="brand-mark" aria-hidden="true">✈</span>
        <span className="brand-text">
          AeroLoad <strong>3D</strong>
        </span>
      </a>
      <ul className="nav-list">
        {NAV.map((item) => {
          const active = item.active(route);
          return (
            <li key={item.href}>
              <a
                href={item.href}
                className={`nav-link${active ? ' is-active' : ''}${item.future ? ' is-future' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.future && <span className="tag tag-future">Coming soon</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
