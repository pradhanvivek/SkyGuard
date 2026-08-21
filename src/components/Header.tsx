import React from 'react';
import { Umbrella, Bell, Shield, Navigation, BatteryCharging, Zap, CloudRain, CheckCircle2, Radio } from 'lucide-react';
import { WeatherData, GeofenceEngineState, BatteryOptimizationMode } from '../types';
import { getBatteryModeSpecs } from '../services/geofenceService';

interface HeaderProps {
  weather: WeatherData | null;
  geofenceState: GeofenceEngineState;
  unreadCount: number;
  onOpenNotifications: () => void;
  onSelectBatteryMode: (mode: BatteryOptimizationMode) => void;
  onToggleMonitoring: () => void;
  onOpenSimulator: () => void;
  currentInsideName: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  weather,
  geofenceState,
  unreadCount,
  onOpenNotifications,
  onSelectBatteryMode,
  onToggleMonitoring,
  onOpenSimulator,
  currentInsideName
}) => {
  const modeSpec = getBatteryModeSpecs(geofenceState.mode);

  return (
    <header className="sticky top-0 z-40 bg-[#020617]/75 backdrop-blur-2xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 text-white">
            <Umbrella className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white">
                SkyGuard <span className="text-blue-400">Pro</span>
              </h1>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-white/10 text-blue-300 border border-white/10">
                Commute &amp; Umbrella AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium hidden sm:block">
              Intelligent Commute Assistant
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Geofence Chip */}
          <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 text-xs">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-sm shadow-emerald-400/50"></div>
            <div className="text-left leading-tight">
              <span className="text-[10px] text-slate-400 block font-medium">Tagged Zone</span>
              <span className="font-semibold text-slate-200 truncate max-w-[130px] block">
                {currentInsideName || 'En Route / Transit'}
              </span>
            </div>
          </div>

          {/* Battery Efficiency Indicator */}
          <button
            onClick={() => {
              const nextMode: BatteryOptimizationMode =
                geofenceState.mode === 'battery_saver'
                  ? 'balanced'
                  : geofenceState.mode === 'balanced'
                  ? 'high_accuracy'
                  : 'battery_saver';
              onSelectBatteryMode(nextMode);
            }}
            title="Click to toggle battery optimization mode"
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 text-xs transition-all"
          >
            <BatteryCharging className="w-4 h-4 text-emerald-400" />
            <div className="text-left leading-tight hidden sm:block">
              <span className="text-[10px] text-slate-400 block font-medium">Battery Impact</span>
              <span className="text-emerald-400 font-bold text-[11px]">Low ({modeSpec.drainPerHour}%/h)</span>
            </div>
          </button>

          {/* Weather Pill */}
          {weather && (
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 text-xs">
              <CloudRain className="w-4 h-4 text-blue-400" />
              <div className="text-left leading-tight">
                <span className="text-slate-200 font-bold">{weather.currentTemp}°C</span>
                <span className="text-blue-300 block text-[10px] font-medium">{weather.rainProbabilityCurrent}% Rain</span>
              </div>
            </div>
          )}

          {/* Quick Sandbox Simulator */}
          <button
            id="btn-open-simulator"
            onClick={onOpenSimulator}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 text-xs font-bold transition-all shadow-lg shadow-blue-500/10 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Zap className="w-3.5 h-3.5 text-blue-400" />
            <span>Simulate</span>
          </button>

          {/* Notification Center Trigger */}
          <button
            id="btn-notifications"
            onClick={onOpenNotifications}
            className="relative w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
            aria-label="Open notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white shadow-md ring-2 ring-[#020617]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

