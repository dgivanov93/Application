import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { UnitSystem } from '../domain/units';
import { browserStore } from '../storage/keyValueStore';
import { LocalPlanRepository, type PlanRepository } from '../storage/planRepository';
import { loadSettings, saveSettings, type AppSettings } from '../storage/settings';

interface AppContextValue {
  settings: AppSettings;
  setUnitSystem: (u: UnitSystem) => void;
  repository: PlanRepository;
  toast: string | null;
  notify: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useMemo(() => browserStore(), []);
  const repository = useMemo(() => new LocalPlanRepository(store), [store]);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings(store));
  const [toast, setToast] = useState<string | null>(null);
  const notify = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo<AppContextValue>(
    () => ({
      settings,
      repository,
      toast,
      notify,
      setUnitSystem: (unitSystem) => {
        const next = { ...settings, unitSystem };
        saveSettings(store, next);
        setSettings(next);
      },
    }),
    [settings, repository, store, toast, notify],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
