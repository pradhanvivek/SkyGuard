import React from 'react';
import { Umbrella, CloudRain, Sun, AlertTriangle, ArrowRight, ShieldCheck, Clock, MapPin, Sparkles, Volume2 } from 'lucide-react';
import { WeatherData, CommuteSchedule, LocationTag } from '../types';

interface UmbrellaHeroCardProps {
  weather: WeatherData;
  schedules: CommuteSchedule[];
  locations: LocationTag[];
  onTriggerDepartureAlert: (originId: string) => void;
  onPlayVoiceAdvice: () => void;
}

export const UmbrellaHeroCard: React.FC<UmbrellaHeroCardProps> = ({
  weather,
  schedules,
  locations,
  onTriggerDepartureAlert,
  onPlayVoiceAdvice
}) => {
  const nextActiveSchedule = schedules.find((s) => s.enabled);
  const originLoc = locations.find((l) => l.id === nextActiveSchedule?.originLocationId) || locations[0];
  const destLoc = locations.find((l) => l.id === nextActiveSchedule?.destinationLocationId) || locations[1];

  const isRainHigh = weather.umbrellaUrgency === 'high';
  const isRainModerate = weather.umbrellaUrgency === 'moderate';

  return (
    <div
      id="umbrella-hero-card"
      className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[36px] p-6 sm:p-8 relative overflow-hidden shadow-2xl transition-all duration-300"
    >
      {/* Ambient Decorative Frosted Background Elements */}
      <div className="absolute -right-10 -bottom-10 opacity-10 w-72 h-72 border-[24px] border-white rounded-full pointer-events-none" />
      <div className="absolute -left-12 -top-12 opacity-10 w-48 h-48 border-[16px] border-blue-400 rounded-full pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 text-white">
            <Umbrella className="w-8 h-8 animate-bounce-short" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-orange-500/20 text-orange-400 text-xs font-bold px-3 py-1 rounded-full border border-orange-500/30 uppercase tracking-wider">
                Notification Alert
              </span>
              <span className="bg-white/10 text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-white/15 uppercase tracking-wider">
                {weather.umbrellaUrgency} Priority
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {isRainHigh
                ? 'Pack an Umbrella.'
                : isRainModerate
                ? 'Take an Umbrella Just in Case.'
                : 'Clear Skies for Your Commute.'}
            </h2>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            id="btn-play-voice"
            onClick={onPlayVoiceAdvice}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 text-white text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Listen to audible commute briefing"
          >
            <Volume2 className="w-4 h-4 text-blue-400" />
            <span>Audio Brief</span>
          </button>
          <button
            id="btn-trigger-geofence-alert"
            onClick={() => onTriggerDepartureAlert(originLoc?.id || 'loc-home')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-slate-900 font-bold text-xs tracking-wider uppercase hover:bg-slate-200 transition-all shadow-xl shadow-white/10 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Leaving {originLoc?.name.split(' ')[0] || 'Home'}</span>
          </button>
        </div>
      </div>

      {/* Main Stats and Reasoning Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 relative z-10">
        {/* Left 2 Cols: Advisory & Route Sync */}
        <div className="md:col-span-2 space-y-4">
          <div className="p-5 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
            <p className="text-base text-slate-200 leading-relaxed font-medium">
              {weather.umbrellaReason}
            </p>
            {weather.nextRainTime && (
              <div className="mt-3 flex items-center gap-2 text-xs font-bold text-blue-300">
                <CloudRain className="w-4 h-4 text-blue-400" />
                <span>Next Rain Window Forecast: {weather.nextRainTime}</span>
              </div>
            )}
          </div>

          {/* Commute Route Context */}
          {nextActiveSchedule && (
            <div className="flex flex-wrap items-center justify-between p-4 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="text-slate-400 font-medium">Scheduled Commute:</span>
                <span className="text-white font-bold text-sm font-mono">{nextActiveSchedule.time}</span>
                <span className="text-slate-400">
                  ({nextActiveSchedule.advanceAlertMinutes}m advance trigger)
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-semibold text-white">{originLoc?.name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-semibold text-white">{destLoc?.name}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Frosted Metric Gauge Display */}
        <div className="flex flex-col justify-between p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Temperature</span>
              <div className="text-6xl font-light text-white tracking-tighter mt-1">{weather.currentTemp}°</div>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Precipitation</span>
              <div className="text-2xl font-bold text-blue-400 mt-1">
                {Math.max(
                  weather.rainProbabilityCurrent,
                  ...weather.hourly.slice(0, 8).map((h) => h.rainProbability)
                )}%
              </div>
            </div>
          </div>

          {/* Frosted Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium">Commute Rain Probability</span>
              <span className="text-blue-300 font-bold">{weather.rainProbabilityCurrent}%</span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-400 h-full rounded-full transition-all duration-500 shadow-sm shadow-blue-400/50"
                style={{
                  width: `${Math.max(
                    12,
                    Math.max(
                      weather.rainProbabilityCurrent,
                      ...weather.hourly.slice(0, 8).map((h) => h.rainProbability)
                    )
                  )}%`
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs border-t border-white/10 pt-3">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Condition</span>
              <span className="text-white font-semibold text-xs">{weather.conditionText}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Geofence Status</span>
              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Active &amp; Armed
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

