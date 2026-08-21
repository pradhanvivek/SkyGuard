import { TrafficRouteInfo, CongestionLevel, LocationTag } from '../types';

// Calculate distance in kilometers using Haversine formula
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function evaluateTrafficConditions(
  origin: LocationTag,
  destination: LocationTag,
  rainProbability: number = 0,
  trafficSeverityOffset: number = 0 // for manual simulation spikes
): TrafficRouteInfo {
  const distKm = calculateDistanceKm(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  );

  // Baseline speed ~ 40 km/h in city/suburban commute
  const baseMinutes = Math.max(12, Math.round((distKm / 38) * 60));

  const currentHour = new Date().getHours();
  const currentMinute = new Date().getMinutes();
  const isMorningRush = currentHour === 8 || (currentHour === 7 && currentMinute >= 30) || (currentHour === 9 && currentMinute <= 15);
  const isEveningRush = currentHour === 17 || (currentHour === 18 && currentMinute <= 45);

  let congestion: CongestionLevel = 'clear';
  let delayMinutes = 0;
  const incidents: string[] = [];

  // Rush hour impact
  if (isMorningRush || isEveningRush) {
    congestion = 'moderate';
    delayMinutes += Math.round(baseMinutes * 0.35);
    incidents.push('Peak hour commute volume on primary expressway corridors');
  }

  // Rain impact
  if (rainProbability > 60) {
    delayMinutes += Math.round(baseMinutes * 0.25) + 4;
    incidents.push('Wet road conditions causing reduced vehicular speeds & minor bottlenecks');
    if (congestion === 'moderate') congestion = 'heavy';
  } else if (rainProbability > 30) {
    delayMinutes += 3;
    incidents.push('Damp pavement advisories in effect');
  }

  // Simulation offset
  if (trafficSeverityOffset > 0) {
    delayMinutes += trafficSeverityOffset;
    if (trafficSeverityOffset >= 15) {
      congestion = 'severe';
      incidents.push('Multi-vehicle stall blocking right 2 lanes near Downtown Interchange');
    } else if (trafficSeverityOffset >= 8) {
      congestion = 'heavy';
      incidents.push('Road maintenance reduction to single lane on arterial bypass');
    }
  }

  if (delayMinutes <= 3) {
    congestion = 'clear';
  } else if (delayMinutes <= 8) {
    congestion = 'moderate';
  } else if (delayMinutes <= 16) {
    congestion = 'heavy';
  } else {
    congestion = 'severe';
  }

  const currentMinutes = baseMinutes + delayMinutes;

  let conditionDescription = 'Traffic is flowing smoothly with minimal delays.';
  if (congestion === 'moderate') {
    conditionDescription = `Moderate commute traffic (+${delayMinutes} min delay). Minor congestion observed.`;
  } else if (congestion === 'heavy') {
    conditionDescription = `Heavy commuter backlog (+${delayMinutes} min delay). Consider leaving 15 min earlier.`;
  } else if (congestion === 'severe') {
    conditionDescription = `Severe delay alert (+${delayMinutes} min delay)! Major incident affecting typical travel times.`;
  }

  const alternateMinutes = baseMinutes + Math.max(2, Math.round(delayMinutes * 0.4));
  const alternateRoute = delayMinutes > 5 ? {
    name: 'Via Parkway Bypass & North Arterial',
    minutes: alternateMinutes,
    delayMinutes: Math.max(0, alternateMinutes - baseMinutes)
  } : undefined;

  return {
    originName: origin.name,
    destinationName: destination.name,
    distanceKm: distKm,
    normalMinutes: baseMinutes,
    currentMinutes,
    delayMinutes,
    congestion,
    conditionDescription,
    incidents,
    alternateRoute,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
}
