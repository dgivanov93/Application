import type { UnitSystem } from '../domain/units';
import type { KeyValueStore } from './keyValueStore';

export const SETTINGS_KEY = 'aeroload3d.settings.v1';

export interface AppSettings {
  unitSystem: UnitSystem;
}

export const DEFAULT_SETTINGS: AppSettings = { unitSystem: 'metric' };

export function loadSettings(store: KeyValueStore): AppSettings {
  try {
    const raw = store.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      unitSystem: parsed.unitSystem === 'imperial' ? 'imperial' : 'metric',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(store: KeyValueStore, settings: AppSettings): void {
  store.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function clearSettings(store: KeyValueStore): void {
  store.removeItem(SETTINGS_KEY);
}
