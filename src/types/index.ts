export type LocationType = 'home' | 'work' | 'office' | 'gym' | 'custom';

export interface LocationTag {
  id: string;
  name: string;
  type: LocationType;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number; // Geofence radius (e.g., 100m, 200m)
  isAlertEnabled: boolean;
  color: string;
}

export interface CommuteSchedule {
  id: string;
  label: string;
  time: string; // "08:15" (24h format)
  daysOfWeek: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  originLocationId: string;
  destinationLocationId: string;
  advanceAlertMinutes: number; // e.g. 15 or 30 mins before
  umbrellaAlertThreshold: number; // e.g. 25% rain probability
  trafficAlertEnabled: boolean;
  enabled: boolean;
  source: 'manual' | 'calendar_suggested';
  calendarEventTitle?: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  location?: string;
  suggestedDepartureTime: string; // "08:20"
  rainRiskPercent: number;
  estimatedTravelMinutes: number;
  trafficDelayMinutes: number;
  targetLocationType: LocationType;
  applied: boolean;
}

export interface HourlyWeather {
  time: string; // "08:00"
  fullTime: string; // ISO string
  temperature: number; // °C or °F
  rainProbability: number; // 0 - 100%
  precipitationMm: number; // mm
  weatherCode: number;
  conditionText: string;
  isCommuteWindow?: boolean;
}

export interface WeatherData {
  currentTemp: number;
  apparentTemp: number;
  weatherCode: number;
  conditionText: string;
  rainProbabilityCurrent: number;
  precipitationCurrent: number;
  humidity: number;
  windSpeed: number;
  hourly: HourlyWeather[];
  umbrellaNeeded: boolean;
  umbrellaUrgency: 'low' | 'moderate' | 'high';
  umbrellaReason: string;
  nextRainTime?: string;
  locationName: string;
  lastUpdated: string;
}

export type CongestionLevel = 'clear' | 'moderate' | 'heavy' | 'severe';

export interface TrafficRouteInfo {
  originName: string;
  destinationName: string;
  distanceKm: number;
  normalMinutes: number;
  currentMinutes: number;
  delayMinutes: number;
  congestion: CongestionLevel;
  conditionDescription: string;
  incidents: string[];
  alternateRoute?: {
    name: string;
    minutes: number;
    delayMinutes: number;
  };
  lastUpdated: string;
}

export type BatteryOptimizationMode = 'battery_saver' | 'balanced' | 'high_accuracy';

export interface GeofenceEngineState {
  isMonitoring: boolean;
  mode: BatteryOptimizationMode;
  batteryLevel: number; // 0 - 100
  estimatedDrainPerHour: number; // percentage
  currentCoords: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  currentLocationName: string;
  activeInsideLocationIds: string[];
  lastExitEvent?: {
    locationId: string;
    locationName: string;
    timestamp: number;
  };
  totalGeofenceChecksToday: number;
  savedBatteryPercent: number;
}

export interface PushAlert {
  id: string;
  timestamp: number;
  type: 'umbrella' | 'traffic' | 'departure_reminder' | 'geofence_exit';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'urgent';
  locationName?: string;
  read: boolean;
  rainChance?: number;
  trafficDelay?: number;
  actionTaken?: string;
}
