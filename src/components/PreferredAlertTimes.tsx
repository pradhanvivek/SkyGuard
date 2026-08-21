import React, { useState } from 'react';
import { Clock, Plus, Trash2, Bell, Umbrella, Car, Check, Calendar, ArrowRight, Settings2 } from 'lucide-react';
import { CommuteSchedule, LocationTag } from '../types';

interface PreferredAlertTimesProps {
  schedules: CommuteSchedule[];
  locations: LocationTag[];
  onToggleSchedule: (id: string) => void;
  onUpdateSchedule: (schedule: CommuteSchedule) => void;
  onDeleteSchedule: (id: string) => void;
  onAddSchedule: (newSchedule: Omit<CommuteSchedule, 'id'>) => void;
}

export const PreferredAlertTimes: React.FC<PreferredAlertTimesProps> = ({
  schedules,
  locations,
  onToggleSchedule,
  onUpdateSchedule,
  onDeleteSchedule,
  onAddSchedule
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('Morning Work Departure');
  const [newTime, setNewTime] = useState('08:15');
  const [newOrigin, setNewOrigin] = useState(locations[0]?.id || 'loc-home');
  const [newDest, setNewDest] = useState(locations[1]?.id || 'loc-office');
  const [newAdvance, setNewAdvance] = useState(15);
  const [newThreshold, setNewThreshold] = useState(30);
  const [newTrafficAlert, setNewTrafficAlert] = useState(true);

  const daysLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSchedule({
      label: newLabel,
      time: newTime,
      daysOfWeek: [1, 2, 3, 4, 5], // Mon-Fri default
      originLocationId: newOrigin,
      destinationLocationId: newDest,
      advanceAlertMinutes: newAdvance,
      umbrellaAlertThreshold: newThreshold,
      trafficAlertEnabled: newTrafficAlert,
      enabled: true,
      source: 'manual'
    });
    setIsAdding(false);
    setNewLabel('');
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Preferred Departure Alert Times</h3>
            <p className="text-xs text-slate-400">
              Set your morning, evening &amp; upcoming day commute departure alert schedules
            </p>
          </div>
        </div>

        <button
          id="btn-add-schedule"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all shadow-lg shadow-white/5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Alert Schedule</span>
        </button>
      </div>

      {/* Add Form Accordion */}
      {isAdding && (
        <form onSubmit={handleCreate} className="p-5 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">Create New Departure Alert</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Alert Label</label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Morning Commute to Office"
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Departure Time</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Advance Alert Lead Time</label>
              <select
                value={newAdvance}
                onChange={(e) => setNewAdvance(Number(e.target.value))}
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              >
                <option value={0}>At Departure Time (0m)</option>
                <option value={10}>10 minutes before</option>
                <option value={15}>15 minutes before (Recommended)</option>
                <option value={30}>30 minutes before</option>
                <option value={45}>45 minutes before</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Departure Origin</label>
              <select
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Destination</label>
              <select
                value={newDest}
                onChange={(e) => setNewDest(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Rain Alert Sensitivity ({newThreshold}%)
              </label>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={newThreshold}
                onChange={(e) => setNewThreshold(Number(e.target.value))}
                className="w-full accent-blue-400"
              />
              <span className="text-[10px] text-slate-400">Alert umbrella if rain probability &gt; {newThreshold}%</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newTrafficAlert}
                onChange={(e) => setNewTrafficAlert(e.target.checked)}
                className="rounded text-blue-500 focus:ring-0"
              />
              <span>Send live traffic push notifications during commute</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 shadow-md"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Schedule Items List */}
      <div className="space-y-3.5">
        {schedules.map((schedule) => {
          const origin = locations.find((l) => l.id === schedule.originLocationId);
          const dest = locations.find((l) => l.id === schedule.destinationLocationId);

          return (
            <div
              key={schedule.id}
              className={`p-5 rounded-2xl border transition-all ${
                schedule.enabled
                  ? 'bg-white/5 backdrop-blur-lg border-white/10 hover:border-white/20 shadow-md'
                  : 'bg-white/2 border-white/5 opacity-50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Time & Label */}
                <div className="flex items-center gap-4">
                  {/* Enable Switch */}
                  <button
                    onClick={() => onToggleSchedule(schedule.id)}
                    className={`w-11 h-6 rounded-full relative transition-colors ${
                      schedule.enabled ? 'bg-blue-500' : 'bg-slate-700'
                    }`}
                    title={schedule.enabled ? 'Disable alert' : 'Enable alert'}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 rounded-full transition-all ${
                        schedule.enabled ? 'right-1 bg-white shadow-sm' : 'left-1 bg-slate-400'
                      }`}
                    />
                  </button>

                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl font-bold text-white font-mono">{schedule.time}</span>
                      <span className="text-xs font-semibold text-slate-200">{schedule.label}</span>
                      {schedule.source === 'calendar_suggested' && (
                        <span className="px-2.5 py-0.5 text-[10px] rounded-full font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          Calendar Sync
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span>{origin?.name || 'Origin'}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500" />
                      <span>{dest?.name || 'Destination'}</span>
                    </div>
                  </div>
                </div>

                {/* Badges & Settings */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs">
                  {/* Advance Alert Badge */}
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    <Bell className="w-3 h-3 text-blue-400" />
                    <span>{schedule.advanceAlertMinutes}m before</span>
                  </span>

                  {/* Umbrella Threshold Badge */}
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    <Umbrella className="w-3 h-3 text-blue-400" />
                    <span>&gt;{schedule.umbrellaAlertThreshold}% rain</span>
                  </span>

                  {/* Traffic Push Badge */}
                  {schedule.trafficAlertEnabled && (
                    <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                      <Car className="w-3 h-3" />
                      <span>Traffic Push</span>
                    </span>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => onDeleteSchedule(schedule.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors"
                    title="Delete schedule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Days of Week Selector */}
              <div className="flex items-center gap-1.5 mt-3.5 pt-3 border-t border-white/5">
                <span className="text-[11px] text-slate-400 mr-1 font-medium">Active Days:</span>
                {daysLabels.map((dayName, dayIndex) => {
                  const isActive = schedule.daysOfWeek.includes(dayIndex);
                  return (
                    <button
                      key={dayIndex}
                      onClick={() => {
                        const newDays = isActive
                          ? schedule.daysOfWeek.filter((d) => d !== dayIndex)
                          : [...schedule.daysOfWeek, dayIndex];
                        onUpdateSchedule({
                          ...schedule,
                          daysOfWeek: newDays
                        });
                      }}
                      className={`w-7 h-6 rounded-lg text-[11px] font-bold transition-all ${
                        isActive
                          ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {dayName[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

