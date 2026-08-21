import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Umbrella,
  CloudRain,
  Navigation,
  Car,
  Clock,
  Calendar,
  Shield,
  Bell,
  Sparkles,
  Zap,
  BatteryCharging,
  Layers,
  MapPin,
  Info,
  CheckCircle2
} from 'lucide-react';
import {
  LocationTag,
  CommuteSchedule,
  CalendarEventItem,
  WeatherData,
  TrafficRouteInfo,
  GeofenceEngineState,
  BatteryOptimizationMode,
  PushAlert
} from './types';
import { fetchWeatherData, getFallbackWeatherData } from './services/weatherService';
import { evaluateTrafficConditions } from './services/trafficService';
import {
  DEFAULT_TAGGED_LOCATIONS,
  evaluateGeofenceTransitions,
  getBatteryModeSpecs
} from './services/geofenceService';
import { DEMO_CALENDAR_EVENTS } from './services/calendarService';
import { notificationService } from './services/notificationService';
import { Header } from './components/Header';
import { UmbrellaHeroCard } from './components/UmbrellaHeroCard';
import { HourlyWeatherTimeline } from './components/HourlyWeatherTimeline';
import { PreferredAlertTimes } from './components/PreferredAlertTimes';
import { CalendarDepartureSync } from './components/CalendarDepartureSync';
import { TaggedLocationsGeofence } from './components/TaggedLocationsGeofence';
import { CommuteTrafficCard } from './components/CommuteTrafficCard';
import { SimulationControls } from './components/SimulationControls';
import { NotificationDrawer } from './components/NotificationDrawer';
import confetti from 'canvas-confetti';

export default function App() {
  // 1. Core State
  const [locations, setLocations] = useState<LocationTag[]>(() => {
    const saved = localStorage.getItem('skyguard_locations');
    return saved ? JSON.parse(saved) : DEFAULT_TAGGED_LOCATIONS;
  });

  const [schedules, setSchedules] = useState<CommuteSchedule[]>(() => {
    const saved = localStorage.getItem('skyguard_schedules');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'sched-morning',
            label: 'Morning Departure to Office',
            time: '08:15',
            daysOfWeek: [1, 2, 3, 4, 5],
            originLocationId: 'loc-home',
            destinationLocationId: 'loc-office',
            advanceAlertMinutes: 15,
            umbrellaAlertThreshold: 25,
            trafficAlertEnabled: true,
            enabled: true,
            source: 'manual'
          },
          {
            id: 'sched-evening',
            label: 'Evening Commute Back Home',
            time: '17:30',
            daysOfWeek: [1, 2, 3, 4, 5],
            originLocationId: 'loc-office',
            destinationLocationId: 'loc-home',
            advanceAlertMinutes: 15,
            umbrellaAlertThreshold: 25,
            trafficAlertEnabled: true,
            enabled: true,
            source: 'manual'
          }
        ];
  });

  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>(() => {
    const saved = localStorage.getItem('skyguard_cal_events');
    return saved ? JSON.parse(saved) : DEMO_CALENDAR_EVENTS;
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [traffic, setTraffic] = useState<TrafficRouteInfo | null>(null);
  const [trafficOffset, setTrafficOffset] = useState<number>(0);
  const [isTrafficPushEnabled, setIsTrafficPushEnabled] = useState<boolean>(true);

  // 2. Geofence & Battery Engine State
  const [geofenceState, setGeofenceState] = useState<GeofenceEngineState>({
    isMonitoring: true,
    mode: 'battery_saver',
    batteryLevel: 92,
    estimatedDrainPerHour: 0.7,
    currentCoords: {
      latitude: DEFAULT_TAGGED_LOCATIONS[0].latitude,
      longitude: DEFAULT_TAGGED_LOCATIONS[0].longitude,
      accuracy: 10
    },
    currentLocationName: DEFAULT_TAGGED_LOCATIONS[0].name,
    activeInsideLocationIds: ['loc-home'],
    totalGeofenceChecksToday: 48,
    savedBatteryPercent: 82
  });

  // 3. Alerts & UI State
  const [alerts, setAlerts] = useState<PushAlert[]>(() => {
    const saved = localStorage.getItem('skyguard_alerts');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'initial-alert',
            timestamp: Date.now() - 3600000,
            type: 'umbrella',
            title: 'Commute Weather Briefing',
            message: '70% rain probability forecast during your 08:15 AM departure. Remember to pack an umbrella!',
            severity: 'warning',
            locationName: 'Home Residence',
            read: false,
            rainChance: 70
          }
        ];
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedules' | 'locations' | 'traffic'>('dashboard');
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('skyguard_locations', JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem('skyguard_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('skyguard_cal_events', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  useEffect(() => {
    localStorage.setItem('skyguard_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // Check Notification Permission on Mount
  useEffect(() => {
    setPermissionStatus(notificationService.getPermissionStatus());
  }, []);

  // 4. Initial Weather & GPS Fetch
  useEffect(() => {
    const initWeather = async () => {
      const home = locations[0];
      const wData = await fetchWeatherData(home.latitude, home.longitude, home.name);
      setWeather(wData);
    };
    initWeather();
  }, [locations]);

  // 5. Evaluate Traffic Conditions when weather or locations change
  useEffect(() => {
    if (locations.length >= 2) {
      const origin = locations[0];
      const dest = locations[1];
      const rainProb = weather ? weather.rainProbabilityCurrent : 40;
      const tInfo = evaluateTrafficConditions(origin, dest, rainProb, trafficOffset);
      setTraffic(tInfo);
    }
  }, [locations, weather, trafficOffset]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleRequestPushPermission = async () => {
    const status = await notificationService.requestPushPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      showToast('System push notifications enabled!');
      confetti({ particleCount: 30, spread: 50 });
    } else {
      showToast('Push permission denied. In-app alerts will be used.');
    }
  };

  // Add Alert to log and trigger device channels
  const dispatchAlert = useCallback(
    (newAlert: Omit<PushAlert, 'id' | 'timestamp' | 'read'>) => {
      const alert: PushAlert = {
        ...newAlert,
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: Date.now(),
        read: false
      };

      setAlerts((prev) => [alert, ...prev]);

      // Play Sound
      notificationService.playSoundChime(alert.type === 'umbrella' ? 'umbrella' : alert.type === 'traffic' ? 'traffic' : 'reminder');

      // Send System Push Notification
      notificationService.sendPushNotification(alert.title, {
        body: alert.message,
        tag: alert.type
      });

      // Voice briefing
      if (alert.severity === 'warning' || alert.severity === 'urgent') {
        notificationService.speakAlert(`${alert.title}. ${alert.message}`);
      }

      showToast(`🔔 ${alert.title}: ${alert.message.substring(0, 50)}...`);
    },
    []
  );

  // Trigger Departure Alert (Geofence Exit simulation or schedule event)
  const handleTriggerDepartureAlert = useCallback(
    (originLocationId: string) => {
      const origin = locations.find((l) => l.id === originLocationId) || locations[0];
      const activeSchedule = schedules.find((s) => s.originLocationId === origin.id && s.enabled);
      const rainProb = weather ? Math.max(weather.rainProbabilityCurrent, weather.hourly[0]?.rainProbability || 0) : 75;

      const isRainLikely = rainProb >= (activeSchedule?.umbrellaAlertThreshold || 25);

      if (isRainLikely) {
        dispatchAlert({
          type: 'umbrella',
          title: `Leaving ${origin.name}: Umbrella Alert!`,
          message: `${rainProb}% chance of rain forecast for your upcoming commute. Don't forget to pack an umbrella before heading out!`,
          severity: 'warning',
          locationName: origin.name,
          rainChance: rainProb
        });
      } else {
        dispatchAlert({
          type: 'departure_reminder',
          title: `Leaving ${origin.name}`,
          message: `Have a safe commute! Clear skies forecasted (${rainProb}% rain chance).`,
          severity: 'info',
          locationName: origin.name,
          rainChance: rainProb
        });
      }

      // Check traffic delay as well
      if (traffic && traffic.delayMinutes > 5 && isTrafficPushEnabled) {
        setTimeout(() => {
          dispatchAlert({
            type: 'traffic',
            title: `Traffic Alert on Commute Corridor`,
            message: `+${traffic.delayMinutes} min delay detected between ${traffic.originName} and ${traffic.destinationName}. ${traffic.conditionDescription}`,
            severity: 'warning',
            trafficDelay: traffic.delayMinutes
          });
        }, 1200);
      }

      confetti({ particleCount: 40, spread: 60 });
    },
    [locations, schedules, weather, traffic, isTrafficPushEnabled, dispatchAlert]
  );

  // Voice advice on click
  const handlePlayVoiceAdvice = () => {
    if (!weather) return;
    const msg = `SkyGuard Commute Briefing. Current temperature is ${weather.currentTemp} degrees with ${weather.conditionText}. ${weather.umbrellaReason}`;
    notificationService.speakAlert(msg);
    showToast('Playing audible commute briefing...');
  };

  // Battery Mode Switcher
  const handleSelectBatteryMode = (mode: BatteryOptimizationMode) => {
    const spec = getBatteryModeSpecs(mode);
    setGeofenceState((prev) => ({
      ...prev,
      mode,
      estimatedDrainPerHour: spec.drainPerHour,
      savedBatteryPercent: mode === 'battery_saver' ? 85 : mode === 'balanced' ? 60 : 20
    }));
    showToast(`Switched to ${spec.label}`);
  };

  // Schedules CRUD
  const handleToggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleUpdateSchedule = (updated: CommuteSchedule) => {
    setSchedules((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    showToast('Departure schedule removed');
  };

  const handleAddSchedule = (newSched: Omit<CommuteSchedule, 'id'>) => {
    const created: CommuteSchedule = {
      ...newSched,
      id: `sched-${Date.now()}`
    };
    setSchedules((prev) => [...prev, created]);
    showToast(`Added "${created.label}" at ${created.time}`);
    confetti({ particleCount: 35, spread: 50 });
  };

  // Calendar event adoption
  const handleApplySuggestedCalendarEvent = (event: CalendarEventItem) => {
    const matchedDest = locations.find((l) => l.type === event.targetLocationType) || locations[1] || locations[0];
    const newSched: CommuteSchedule = {
      id: `cal-sched-${event.id}`,
      label: `Meeting: ${event.title}`,
      time: event.suggestedDepartureTime,
      daysOfWeek: [new Date(event.startTime).getDay()],
      originLocationId: locations[0].id,
      destinationLocationId: matchedDest.id,
      advanceAlertMinutes: 15,
      umbrellaAlertThreshold: 25,
      trafficAlertEnabled: true,
      enabled: true,
      source: 'calendar_suggested',
      calendarEventTitle: event.title
    };

    setSchedules((prev) => [newSched, ...prev]);
    setCalendarEvents((prev) =>
      prev.map((e) => (e.id === event.id ? { ...e, applied: true } : e))
    );
    showToast(`Departure alert set for ${event.suggestedDepartureTime} (${event.title})`);
  };

  // Locations CRUD
  const handleUpdateLocation = (loc: LocationTag) => {
    setLocations((prev) => prev.map((l) => (l.id === loc.id ? loc : l)));
    showToast(`Updated geofence for ${loc.name}`);
  };

  const handleAddLocation = (loc: Omit<LocationTag, 'id'>) => {
    const created: LocationTag = {
      ...loc,
      id: `loc-${Date.now()}`
    };
    setLocations((prev) => [...prev, created]);
    showToast(`Tagged new location: ${created.name}`);
  };

  const handleDeleteLocation = (id: string) => {
    if (locations.length <= 1) {
      showToast('You must keep at least 1 tagged location');
      return;
    }
    setLocations((prev) => prev.filter((l) => l.id !== id));
    showToast('Location removed');
  };

  const handleUseCurrentLocationForTag = (locationId: string) => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocations((prev) =>
            prev.map((l) => (l.id === locationId ? { ...l, latitude, longitude } : l))
          );
          showToast('Updated location coordinates with device GPS position');
        },
        () => {
          showToast('Location permission denied or unavailable');
        }
      );
    }
  };

  // Geofence Simulation triggers
  const handleSimulateGeofenceExit = (locationId: string) => {
    const exited = locations.find((l) => l.id === locationId);
    if (!exited) return;

    setGeofenceState((prev) => ({
      ...prev,
      activeInsideLocationIds: prev.activeInsideLocationIds.filter((id) => id !== locationId),
      lastExitEvent: {
        locationId,
        locationName: exited.name,
        timestamp: Date.now()
      }
    }));

    handleTriggerDepartureAlert(locationId);
  };

  const handleSimulateTrafficSpike = () => {
    setTrafficOffset(14);
    if (traffic) {
      dispatchAlert({
        type: 'traffic',
        title: '⚠️ Severe Commute Congestion Spike',
        message: '+14 min sudden delay on primary route. Heavy bottleneck detected. Alternate route recommended.',
        severity: 'urgent',
        trafficDelay: 14
      });
    }
  };

  const handleSimulateRainDownpour = () => {
    if (weather) {
      setWeather({
        ...weather,
        currentTemp: 16,
        rainProbabilityCurrent: 85,
        conditionText: 'Heavy rain & thunderstorms',
        umbrellaNeeded: true,
        umbrellaUrgency: 'high',
        umbrellaReason: 'Severe thunderstorm & downpour alert (85% probability). Essential: Grab an umbrella now before departure!'
      });
      dispatchAlert({
        type: 'umbrella',
        title: '⛈️ Sudden Downpour & Storm Alert',
        message: 'Precipitation spiked to 85% with heavy thunderstorms during upcoming travel window. Take an umbrella!',
        severity: 'urgent',
        rainChance: 85
      });
    }
  };

  const unreadAlertCount = alerts.filter((a) => !a.read).length;
  const currentInsideLocation = locations.find((l) =>
    geofenceState.activeInsideLocationIds.includes(l.id)
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white relative overflow-x-hidden">
      {/* Dynamic Frosted Glass Ambient Lighting Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[150px]" />
        <div className="absolute -bottom-40 left-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px]" />
      </div>

      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 animate-bounce-short">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white/15 border border-white/20 shadow-2xl text-xs font-bold text-white backdrop-blur-2xl">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <Header
        weather={weather}
        geofenceState={geofenceState}
        unreadCount={unreadAlertCount}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
        onSelectBatteryMode={handleSelectBatteryMode}
        onToggleMonitoring={() => {
          setGeofenceState((prev) => ({ ...prev, isMonitoring: !prev.isMonitoring }));
          showToast(geofenceState.isMonitoring ? 'Geofence monitoring paused' : 'Geofence monitoring resumed');
        }}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        currentInsideName={currentInsideLocation?.name || null}
      />

      {/* Navigation Sub-bar */}
      <div className="border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between overflow-x-auto py-3 gap-3 scrollbar-none">
          <div className="flex items-center gap-2 min-w-max">
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-lg shadow-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              <Umbrella className="w-4 h-4" />
              <span>Live Radar &amp; Departure</span>
            </button>

            <button
              id="tab-schedules"
              onClick={() => setActiveTab('schedules')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'schedules'
                  ? 'bg-white text-slate-900 shadow-lg shadow-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Alert Schedules &amp; Calendar</span>
              {calendarEvents.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              )}
            </button>

            <button
              id="tab-locations"
              onClick={() => setActiveTab('locations')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'locations'
                  ? 'bg-white text-slate-900 shadow-lg shadow-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Tagged Geofences ({locations.length})</span>
            </button>

            <button
              id="tab-traffic"
              onClick={() => setActiveTab('traffic')}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all uppercase tracking-wider ${
                activeTab === 'traffic'
                  ? 'bg-white text-slate-900 shadow-lg shadow-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>Commute Traffic</span>
              {traffic && traffic.delayMinutes > 5 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  +{traffic.delayMinutes}m
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 min-w-max">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 hidden lg:inline bg-white/5 border border-white/10 px-3 py-1 rounded-full">
              ⚡ Battery-Efficient Geofencing Active
            </span>
          </div>
        </div>
      </div>

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 w-full">
        {weather && (
          <>
            {/* VIEW 1: DASHBOARD & LIVE RADAR */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 animate-fade-in">
                {/* Hero Umbrella Status Card */}
                <UmbrellaHeroCard
                  weather={weather}
                  schedules={schedules}
                  locations={locations}
                  onTriggerDepartureAlert={handleSimulateGeofenceExit}
                  onPlayVoiceAdvice={handlePlayVoiceAdvice}
                />

                {/* Hourly Weather Radar Timeline */}
                <HourlyWeatherTimeline hourly={weather.hourly} />

                {/* Split Row: Traffic Overview & Quick Departure Schedule */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {traffic && (
                    <CommuteTrafficCard
                      traffic={traffic}
                      isPushEnabled={isTrafficPushEnabled}
                      onTogglePush={() => {
                        setIsTrafficPushEnabled(!isTrafficPushEnabled);
                        showToast(isTrafficPushEnabled ? 'Traffic push paused' : 'Traffic push notifications enabled');
                      }}
                      onSimulateTrafficIncident={handleSimulateTrafficSpike}
                    />
                  )}

                  <CalendarDepartureSync
                    events={calendarEvents}
                    locations={locations}
                    rainProbability={weather.rainProbabilityCurrent}
                    onApplySuggestedSchedule={handleApplySuggestedCalendarEvent}
                    onLoadEvents={(evs) => setCalendarEvents(evs)}
                    onShowToast={showToast}
                  />
                </div>
              </div>
            )}

            {/* VIEW 2: SCHEDULES & CALENDAR SYNC */}
            {activeTab === 'schedules' && (
              <div className="space-y-6 animate-fade-in">
                <PreferredAlertTimes
                  schedules={schedules}
                  locations={locations}
                  onToggleSchedule={handleToggleSchedule}
                  onUpdateSchedule={handleUpdateSchedule}
                  onDeleteSchedule={handleDeleteSchedule}
                  onAddSchedule={handleAddSchedule}
                />

                <CalendarDepartureSync
                  events={calendarEvents}
                  locations={locations}
                  rainProbability={weather.rainProbabilityCurrent}
                  onApplySuggestedSchedule={handleApplySuggestedCalendarEvent}
                  onLoadEvents={(evs) => setCalendarEvents(evs)}
                  onShowToast={showToast}
                />
              </div>
            )}

            {/* VIEW 3: TAGGED LOCATIONS & GEOFENCING */}
            {activeTab === 'locations' && (
              <div className="space-y-6 animate-fade-in">
                <TaggedLocationsGeofence
                  locations={locations}
                  geofenceState={geofenceState}
                  onUpdateLocation={handleUpdateLocation}
                  onAddLocation={handleAddLocation}
                  onDeleteLocation={handleDeleteLocation}
                  onSelectBatteryMode={handleSelectBatteryMode}
                  onSimulateExit={handleSimulateGeofenceExit}
                  onUseCurrentLocationForTag={handleUseCurrentLocationForTag}
                />
              </div>
            )}

            {/* VIEW 4: COMMUTE TRAFFIC & ROUTES */}
            {activeTab === 'traffic' && (
              <div className="space-y-6 animate-fade-in">
                {traffic && (
                  <CommuteTrafficCard
                    traffic={traffic}
                    isPushEnabled={isTrafficPushEnabled}
                    onTogglePush={() => {
                      setIsTrafficPushEnabled(!isTrafficPushEnabled);
                      showToast(isTrafficPushEnabled ? 'Traffic push notifications toggled' : 'Traffic push notifications enabled');
                    }}
                    onSimulateTrafficIncident={handleSimulateTrafficSpike}
                  />
                )}

                {/* Route Geofence Context */}
                <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-3 shadow-xl">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2.5 tracking-tight">
                    <Navigation className="w-4 h-4 text-blue-400" />
                    <span>Commute Corridor Navigation Rules</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    SkyGuard continuously evaluates traffic congestion, accident stalls, and wet-road slowdown factors across your registered origin ({locations[0]?.name}) and destination ({locations[1]?.name || 'Office'}). Push notifications are dispatched immediately if unexpected bottlenecks add &gt; 5 minutes to your scheduled commute.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Simulation Sandbox Modal */}
      <SimulationControls
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        locations={locations}
        onSimulateExitWithRain={handleSimulateGeofenceExit}
        onSimulateTrafficSpike={handleSimulateTrafficSpike}
        onSimulateRainDownpour={handleSimulateRainDownpour}
        onTestSoundAndPush={() => {
          dispatchAlert({
            type: 'umbrella',
            title: 'Test Notification & Chime',
            message: 'Audio chime and push notification system are fully operational!',
            severity: 'info'
          });
        }}
        onTestVoiceAlert={() => {
          notificationService.speakAlert('SkyGuard audio alert test. All systems operational.');
          showToast('Testing Web Speech Voice Alert...');
        }}
      />

      {/* Notification History Drawer */}
      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        alerts={alerts}
        onClearAlerts={() => {
          setAlerts([]);
          showToast('Alert history cleared');
        }}
        onMarkAsRead={(id) => {
          setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
        }}
        onReplayAlert={(alert) => {
          notificationService.playSoundChime(alert.type === 'umbrella' ? 'umbrella' : 'traffic');
          notificationService.speakAlert(`${alert.title}. ${alert.message}`);
        }}
        permissionStatus={permissionStatus}
        onRequestPermission={handleRequestPushPermission}
      />
    </div>
  );
}
