import type { AircraftConfiguration, AircraftType, Compartment } from '../../domain/aircraft';
import { PHENOM_300 } from './phenom300';
import { TEST_RECTANGULAR } from './testRectangular';

/** Real aircraft first; fictional test data last. */
export const AIRCRAFT: AircraftType[] = [PHENOM_300, TEST_RECTANGULAR];

export function findAircraft(id: string): AircraftType | undefined {
  return AIRCRAFT.find((a) => a.id === id);
}

export function findConfiguration(aircraft: AircraftType, id: string): AircraftConfiguration | undefined {
  return aircraft.configurations.find((c) => c.id === id);
}

export function findCompartment(config: AircraftConfiguration, id: string): Compartment | undefined {
  return config.compartments.find((c) => c.id === id);
}

export interface ResolvedSelection {
  aircraft: AircraftType;
  configuration: AircraftConfiguration;
  compartment: Compartment;
}

export function resolveSelection(
  aircraftId: string,
  configurationId: string,
  compartmentId: string,
): ResolvedSelection | undefined {
  const aircraft = findAircraft(aircraftId);
  if (!aircraft) return undefined;
  const configuration = findConfiguration(aircraft, configurationId);
  if (!configuration) return undefined;
  const compartment = findCompartment(configuration, compartmentId);
  if (!compartment) return undefined;
  return { aircraft, configuration, compartment };
}
