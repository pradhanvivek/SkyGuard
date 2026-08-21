import { LocationTag, GeofenceEngineState, BatteryOptimizationMode } from '../types';
import { calculateDistanceKm } from './trafficService';

export const DEFAULT_TAGGED_LOCATIONS: LocationTag[] = [
  {
    id: 'loc-home',
    name: 'Home Residence',
    type: 'home',
    address: '742 Evergreen Terrace, Springfield',
    latitude: 37.7749,
    longitude: -122.4194,
    radiusMeters: 150,
    isAlertEnabled: true,
    color: '#3B82F6' // blue
  },
  {
    id: 'loc-office',
    name: 'Tech Campus & Office',
    type: 'office',
    address: '500 Tech Parkway, Suite 300',
    latitude: 37.7899,
    longitude: -122.4014,
    radiusMeters: 200,
    isAlertEnabled: true,
    color: '#10B981' // emerald
  },
  {
    id: 'loc-work',
    name: 'Design Studio & Client Hub',
    type: 'work',
    address: '120 Market Street, Innovation District',
    latitude: 37.7925,
    longitude: -122.3995,
    radiusMeters: 180,
    isAlertEnabled: true,
    color: '#8B5CF6' // violet
  }
];

export function getBatteryModeSpecs(mode: BatteryOptimizationMode) {
  switch (mode) {
    case 'battery_saver':
      return {
        label: 'Battery Saver (Coarse Wakeup)',
        drainPerHour: 0.7,
        checkIntervalSeconds: 300,
        accuracyDescription: 'Significant location change & cell/WiFi boundary wakeups (saves ~85% battery)',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      };
    case 'balanced':
      return {
        label: 'Balanced (Adaptive Proximity)',
        drainPerHour: 1.6,
        checkIntervalSeconds: 60,
        accuracyDescription: 'Dynamic polling rate: idles when stationary, increases when near geofence boundaries',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
      };
    case 'high_accuracy':
      return {
        label: 'High Accuracy (Real-time GPS)',
        drainPerHour: 3.9,
        checkIntervalSeconds: 15,
        accuracyDescription: 'Continuous high-precision GPS geofencing with 15m radius filter',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      };
  }
}

export function evaluateGeofenceTransitions(
  currentLat: number,
  currentLng: number,
  locations: LocationTag[],
  previousInsideIds: string[]
): {
  insideLocationIds: string[];
  exitedLocations: LocationTag[];
  enteredLocations: LocationTag[];
} {
  const insideLocationIds: string[] = [];
  const enteredLocations: LocationTag[] = [];
  const exitedLocations: LocationTag[] = [];

  locations.forEach((loc) => {
    const distKm = calculateDistanceKm(currentLat, currentLng, loc.latitude, loc.longitude);
    const distMeters = distKm * 1000;
    const isInside = distMeters <= loc.radiusMeters;

    if (isInside) {
      insideLocationIds.push(loc.id);
      if (!previousInsideIds.includes(loc.id)) {
        enteredLocations.push(loc);
      }
    } else {
      if (previousInsideIds.includes(loc.id)) {
        exitedLocations.push(loc);
      }
    }
  });

  return {
    insideLocationIds,
    exitedLocations,
    enteredLocations
  };
}
