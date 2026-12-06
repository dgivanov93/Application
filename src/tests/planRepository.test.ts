import { beforeEach, describe, expect, it } from 'vitest';
import type { LoadPlan } from '../domain/loadPlan';
import { MemoryStore } from '../storage/keyValueStore';
import { LocalPlanRepository, PLANS_KEY } from '../storage/planRepository';
import { loadSettings, saveSettings, SETTINGS_KEY } from '../storage/settings';

const plan = (id: string, updatedAt = '2026-12-06T10:00:00.000Z'): LoadPlan => ({
  schemaVersion: 1,
  id,
  name: `Plan ${id}`,
  aircraftId: 'embraer-phenom-300',
  configurationId: 'default',
  compartmentId: 'aft-baggage',
  items: [
    {
      id: 'i1', code: 'BAG-001', name: 'Bag', lengthMm: 700, widthMm: 450, heightMm: 300,
      weightKg: 20, quantity: 2, allowedVerticalAxes: ['height'], stackable: false,
    },
  ],
  createdAt: '2026-12-06T09:00:00.000Z',
  updatedAt,
});

describe('LocalPlanRepository', () => {
  let store: MemoryStore;
  let repo: LocalPlanRepository;
  beforeEach(() => {
    store = new MemoryStore();
    repo = new LocalPlanRepository(store);
  });

  it('saves, lists, updates and deletes plans', () => {
    repo.save(plan('a', '2026-12-06T10:00:00.000Z'));
    repo.save(plan('b', '2026-12-06T11:00:00.000Z'));
    expect(repo.list().map((p) => p.id)).toEqual(['b', 'a']);

    repo.save({ ...plan('a'), name: 'Renamed' });
    expect(repo.get('a')?.name).toBe('Renamed');
    expect(repo.list()).toHaveLength(2);

    repo.delete('a');
    expect(repo.list().map((p) => p.id)).toEqual(['b']);
  });

  it('survives a reload (new repository on same storage)', () => {
    repo.save(plan('a'));
    const reloaded = new LocalPlanRepository(store);
    expect(reloaded.get('a')).toEqual(plan('a'));
  });

  it('does not crash on corrupt storage and keeps a backup', () => {
    store.setItem(PLANS_KEY, '{not json');
    expect(repo.list()).toEqual([]);
    expect(repo.warnings.length).toBe(1);
    expect(store.getItem(`${PLANS_KEY}.corrupt-backup`)).toBe('{not json');
  });

  it('skips invalid plans but keeps valid ones', () => {
    store.setItem(PLANS_KEY, JSON.stringify({ schemaVersion: 1, plans: [plan('ok'), { id: 'broken' }] }));
    expect(repo.list().map((p) => p.id)).toEqual(['ok']);
    expect(repo.warnings[0]).toMatch(/1 saved plan/);
  });
});

describe('settings', () => {
  it('defaults to metric and persists imperial', () => {
    const store = new MemoryStore();
    expect(loadSettings(store).unitSystem).toBe('metric');
    saveSettings(store, { unitSystem: 'imperial' });
    expect(loadSettings(store).unitSystem).toBe('imperial');
    store.setItem(SETTINGS_KEY, 'garbage');
    expect(loadSettings(store).unitSystem).toBe('metric');
  });
});
