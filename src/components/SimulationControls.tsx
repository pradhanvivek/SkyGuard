import React from 'react';
import { X, Zap, Umbrella, Car, Calendar, Volume2, Bell, Sparkles, Navigation, ShieldCheck } from 'lucide-react';
import { LocationTag } from '../types';

interface SimulationControlsProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationTag[];
  onSimulateExitWithRain: (locationId: string) => void;
  onSimulateTrafficSpike: () => void;
  onSimulateRainDownpour: () => void;
  onTestSoundAndPush: () => void;
  onTestVoiceAlert: () => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  isOpen,
  onClose,
  locations,
  onSimulateExitWithRain,
  onSimulateTrafficSpike,
  onSimulateRainDownpour,
  onTestSoundAndPush,
  onTestVoiceAlert
}) => {
  if (!isOpen) return null;

  const homeLoc = locations.find((l) => l.type === 'home') || locations[0];
  const officeLoc = locations.find((l) => l.type === 'office') || locations[1] || locations[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/80 backdrop-blur-xl animate-fade-in">
      <div className="bg-slate-950/80 backdrop-blur-2xl border border-white/20 rounded-[32px] max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 relative overflow-hidden">
        {/* Ambient Ring */}
        <div className="absolute -right-8 -bottom-8 opacity-10 w-48 h-48 border-[16px] border-white rounded-full pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Commute &amp; Alert Sandbox Simulator</h3>
              <p className="text-xs text-slate-400">Test location geofence departures, rain alerts, and push updates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Simulation Buttons Grid */}
        <div className="space-y-3 relative z-10">
          {/* Scenario 1: Exit Home with Rain */}
          <button
            id="sim-exit-home-rain"
            onClick={() => {
              onSimulateExitWithRain(homeLoc.id);
              onClose();
            }}
            className="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-blue-500/10 border border-white/10 hover:border-blue-500/40 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <Umbrella className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white group-hover:text-blue-300">
                  Simulate Exiting Home with Rain Forecast
                </h4>
                <span className="text-[10px] font-bold text-orange-400 bg-orange-500/20 border border-orange-500/30 px-2 py-0.5 rounded-full uppercase">
                  Geofence Exit
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Simulates crossing the {homeLoc.radiusMeters}m perimeter of {homeLoc.name} with 75% rain probability. Fires umbrella alert + audio.
              </p>
            </div>
          </button>

          {/* Scenario 2: Exit Office with Traffic Spike */}
          <button
            id="sim-exit-office-traffic"
            onClick={() => {
              onSimulateExitWithRain(officeLoc.id);
              onSimulateTrafficSpike();
              onClose();
            }}
            className="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/40 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Car className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white group-hover:text-amber-300">
                  Simulate Leaving Office with Traffic Delay (+14m)
                </h4>
                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase">
                  Traffic Spike
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Simulates evening departure from {officeLoc.name} during sudden highway congestion. Recommends alternate route.
              </p>
            </div>
          </button>

          {/* Scenario 3: Sudden Weather Downpour */}
          <button
            id="sim-downpour"
            onClick={() => {
              onSimulateRainDownpour();
              onClose();
            }}
            className="w-full text-left p-4 rounded-2xl bg-white/5 hover:bg-blue-500/10 border border-white/10 hover:border-blue-500/40 transition-all flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <Zap className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white group-hover:text-blue-300">
                  Simulate Sudden Storm &amp; Umbrella Urgency
                </h4>
                <span className="text-[10px] font-bold text-blue-400 bg-blue-500/20 border border-blue-500/30 px-2 py-0.5 rounded-full uppercase">
                  85% Storm
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Injects high precipitation probability (85%) and heavy rain showers into current hour forecast.
              </p>
            </div>
          </button>

          {/* Audio & Web Push Testing */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                onTestSoundAndPush();
                onClose();
              }}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-blue-400" />
              <span>Test Push &amp; Chime</span>
            </button>

            <button
              onClick={() => {
                onTestVoiceAlert();
                onClose();
              }}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Test Voice Briefing</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
