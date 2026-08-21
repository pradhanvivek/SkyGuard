import React from 'react';
import { Car, Navigation, Clock, AlertTriangle, ArrowRight, ShieldAlert, Sparkles, Bell, Check, Map } from 'lucide-react';
import { TrafficRouteInfo } from '../types';

interface CommuteTrafficCardProps {
  traffic: TrafficRouteInfo;
  isPushEnabled: boolean;
  onTogglePush: () => void;
  onSimulateTrafficIncident: () => void;
}

export const CommuteTrafficCard: React.FC<CommuteTrafficCardProps> = ({
  traffic,
  isPushEnabled,
  onTogglePush,
  onSimulateTrafficIncident
}) => {
  const getCongestionColor = (level: string) => {
    switch (level) {
      case 'clear':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'moderate':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'heavy':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'severe':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">Live Commute Traffic &amp; Push Updates</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${getCongestionColor(
                  traffic.congestion
                )}`}
              >
                {traffic.congestion} Flow
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Active route monitoring between {traffic.originName} and {traffic.destinationName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Push Notification Toggle */}
          <button
            id="btn-toggle-traffic-push"
            onClick={onTogglePush}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold border transition-all ${
              isPushEnabled
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-md shadow-emerald-500/10'
                : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{isPushEnabled ? 'Push Alerts Active' : 'Enable Traffic Push'}</span>
          </button>

          {/* Simulate Traffic Spike */}
          <button
            id="btn-simulate-traffic-jam"
            onClick={onSimulateTrafficIncident}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-amber-500/10"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate Delay (+14m)</span>
          </button>
        </div>
      </div>

      {/* Main Commute Metric Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Travel Time Display */}
        <div className="p-5 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Estimated Travel Time</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-light text-white font-mono">{traffic.currentMinutes}</span>
              <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">mins</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Normal baseline: {traffic.normalMinutes}m ({traffic.distanceKm} km route)
            </p>
          </div>
          {traffic.delayMinutes > 0 && (
            <div className="px-3 py-1.5 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>+{traffic.delayMinutes} min incident delay on route</span>
            </div>
          )}
        </div>

        {/* Live Route Description & Incidents */}
        <div className="md:col-span-2 p-5 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Road Condition Advisory</span>
            <span className="text-[11px] text-slate-500">Updated {traffic.lastUpdated}</span>
          </div>

          <p className="text-xs text-slate-200 font-medium leading-relaxed">
            {traffic.conditionDescription}
          </p>

          {traffic.incidents.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {traffic.incidents.map((incident, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-amber-300/90 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>{incident}</span>
                </div>
              ))}
            </div>
          )}

          {/* Alternate Route Suggestion if Delayed */}
          {traffic.alternateRoute && (
            <div className="p-3.5 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Navigation className="w-4 h-4 text-blue-400" />
                <div>
                  <span className="text-white block font-bold">{traffic.alternateRoute.name}</span>
                  <span className="text-slate-300 text-[11px]">
                    Est. {traffic.alternateRoute.minutes} mins (Bypasses delay by{' '}
                    {traffic.currentMinutes - traffic.alternateRoute.minutes} mins)
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500 text-white uppercase tracking-wider shadow-sm">
                Recommended
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
