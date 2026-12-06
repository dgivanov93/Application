import { useEffect, useState } from 'react';

/**
 * Minimal hash router (no dependency). Hash URLs work on any static host
 * and inside cloud IDE previews without server configuration.
 */
export type Route =
  | { name: 'dashboard' }
  | { name: 'new-plan' }
  | { name: 'edit-plan'; id: string }
  | { name: 'aircraft' }
  | { name: 'saved' }
  | { name: 'settings' }
  | { name: 'cargo' }
  | { name: 'not-found' };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/dashboard') return { name: 'dashboard' };
  if (path === '/plans/new') return { name: 'new-plan' };
  const edit = path.match(/^\/plans\/([^/]+)$/);
  if (edit) return { name: 'edit-plan', id: decodeURIComponent(edit[1]) };
  if (path === '/aircraft') return { name: 'aircraft' };
  if (path === '/saved') return { name: 'saved' };
  if (path === '/settings') return { name: 'settings' };
  if (path === '/cargo') return { name: 'cargo' };
  return { name: 'not-found' };
}

export const paths = {
  dashboard: '#/',
  newPlan: '#/plans/new',
  plan: (id: string) => `#/plans/${encodeURIComponent(id)}`,
  aircraft: '#/aircraft',
  saved: '#/saved',
  settings: '#/settings',
  cargo: '#/cargo',
};

export function navigate(href: string, replace = false) {
  if (replace) {
    history.replaceState(null, '', href);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = href.replace(/^#/, '');
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
