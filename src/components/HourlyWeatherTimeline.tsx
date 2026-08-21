import React, { useState } from 'react';
import { CloudRain, Sun, Cloud, CloudLightning, CloudDrizzle, Clock, Calendar, Umbrella } from 'lucide-react';
import { HourlyWeather } from '../types';

interface HourlyWeatherTimelineProps {
  hourly: HourlyWeather[];
}

export const HourlyWeatherTimeline: React.FC<HourlyWeatherTimelineProps> = ({ hourly }) => {
  const [viewCount, setViewCount] = useState<12 | 24>(12);
  const displayHours = hourly.slice(0, viewCount);

  const getWeatherIcon = (code: number, rainProb: number) => {
    if (code >= 95) return <CloudLightning className="w-5 h-5 text-amber-400" />;
    if (code >= 61 || rainProb >= 60) return <CloudRain className="w-5 h-5 text-blue-400" />;
    if (code >= 51 || rainProb >= 30) return <CloudDrizzle className="w-5 h-5 text-cyan-400" />;
    if (code >= 1 && code <= 3) return <Cloud className="w-5 h-5 text-slate-300" />;
    return <Sun className="w-5 h-5 text-amber-400" />;
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Hourly Precipitation &amp; Commute Timeline</h3>
            <p className="text-xs text-slate-400">Departure windows synchronized with weather radar and rain likelihood</p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center rounded-2xl bg-white/5 p-1 border border-white/10 text-xs">
          <button
            onClick={() => setViewCount(12)}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              viewCount === 12 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Next 12 Hours
          </button>
          <button
            onClick={() => setViewCount(24)}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              viewCount === 24 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            24 Hours
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline */}
      <div className="overflow-x-auto pb-3 pt-2 scrollbar-thin scrollbar-thumb-white/10">
        <div className="flex gap-3 min-w-max">
          {displayHours.map((item, index) => {
            const isHighRain = item.rainProbability >= 60;
            const isMediumRain = item.rainProbability >= 30 && item.rainProbability < 60;

            return (
              <div
                key={index}
                className={`relative flex flex-col items-center justify-between w-24 p-3.5 rounded-2xl border transition-all ${
                  item.isCommuteWindow
                    ? 'bg-blue-500/15 border-blue-500/40 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/30'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                {/* Commute Window Badge */}
                {item.isCommuteWindow && (
                  <span className="absolute -top-2.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500 text-white tracking-wider uppercase shadow-sm">
                    Commute
                  </span>
                )}

                {/* Time */}
                <span className="text-xs font-bold text-slate-300 mt-1 font-mono">{item.time}</span>

                {/* Weather Icon */}
                <div className="my-2.5">{getWeatherIcon(item.weatherCode, item.rainProbability)}</div>

                {/* Temperature */}
                <span className="text-sm font-extrabold text-white">{item.temperature}°</span>

                {/* Rain Probability Bar */}
                <div className="w-full mt-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 text-[10px] font-medium">Rain</span>
                    <span
                      className={`font-bold ${
                        isHighRain
                          ? 'text-blue-400'
                          : isMediumRain
                          ? 'text-cyan-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.rainProbability}%
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHighRain
                          ? 'bg-blue-400 shadow-sm shadow-blue-400/50'
                          : isMediumRain
                          ? 'bg-cyan-400'
                          : 'bg-emerald-400/60'
                      }`}
                      style={{ width: `${item.rainProbability}%` }}
                    />
                  </div>
                </div>

                {/* Umbrella Icon if needed in this hour */}
                {isHighRain && (
                  <div className="mt-2 text-[10px] text-blue-300 font-bold flex items-center gap-1 bg-blue-500/20 px-2 py-0.5 rounded-full border border-blue-500/30">
                    <Umbrella className="w-3 h-3" />
                    <span>Pack</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3.5 border-t border-white/10 text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <span>Heavy Rain (&gt;60%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <span>Moderate (30-60%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span>Low Risk (&lt;30%)</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-blue-300 font-semibold">
          <Umbrella className="w-3.5 h-3.5" />
          <span>Auto-alert triggers when commute rain risk exceeds threshold</span>
        </div>
      </div>
    </div>
  );
};

