import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Shield, BatteryCharging, Plus, Edit2, Trash2, Crosshair, Search, Check, AlertCircle, Compass, Radio, Sparkles, Loader2, Building, Home, Briefcase, Dumbbell, Navigation } from 'lucide-react';
import { LocationTag, GeofenceEngineState, BatteryOptimizationMode } from '../types';
import { getBatteryModeSpecs } from '../services/geofenceService';
import { searchLocationCoordinates, GeocodingResult } from '../services/weatherService';

interface TaggedLocationsGeofenceProps {
  locations: LocationTag[];
  geofenceState: GeofenceEngineState;
  onUpdateLocation: (location: LocationTag) => void;
  onAddLocation: (location: Omit<LocationTag, 'id'>) => void;
  onDeleteLocation: (id: string) => void;
  onSelectBatteryMode: (mode: BatteryOptimizationMode) => void;
  onSimulateExit: (locationId: string) => void;
  onUseCurrentLocationForTag: (locationId: string) => void;
}

export const TaggedLocationsGeofence: React.FC<TaggedLocationsGeofenceProps> = ({
  locations,
  geofenceState,
  onUpdateLocation,
  onAddLocation,
  onDeleteLocation,
  onSelectBatteryMode,
  onSimulateExit,
  onUseCurrentLocationForTag
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [type, setType] = useState<LocationTag['type']>('office');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(37.7749);
  const [lng, setLng] = useState(-122.4194);
  const [radius, setRadius] = useState(150);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeModeSpec = getBatteryModeSpecs(geofenceState.mode);

  // Debounced search
  const handleSearchInput = (q: string) => {
    setSearchQuery(q);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (q.trim().length >= 2) {
      setIsSearching(true);
      setHasSearched(true);
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const results = await searchLocationCoordinates(q);
          setSearchResults(results);
        } catch (err) {
          console.warn('Location search error:', err);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      }, 250);
    } else {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
    }
  };

  const handleSelectSearchResult = (item: GeocodingResult) => {
    setName(item.name);
    setAddress(item.formattedAddress || `${item.name}, ${item.admin1 ? `${item.admin1}, ` : ''}${item.country}`);
    setLat(item.latitude);
    setLng(item.longitude);
    
    // Auto-select type if residential or office detected
    if (item.type?.toLowerCase().includes('residential') || item.type?.toLowerCase().includes('apartment')) {
      setType('home');
    } else if (item.type?.toLowerCase().includes('commercial') || item.type?.toLowerCase().includes('office')) {
      setType('office');
    }

    setSearchResults([]);
    setSearchQuery('');
    setHasSearched(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const existing = locations.find((l) => l.id === editingId);
      if (existing) {
        onUpdateLocation({
          ...existing,
          name,
          type,
          address: address || `${name} Location`,
          latitude: Number(lat),
          longitude: Number(lng),
          radiusMeters: radius
        });
      }
      setEditingId(null);
    } else {
      onAddLocation({
        name,
        type,
        address: address || `${name} Location`,
        latitude: Number(lat),
        longitude: Number(lng),
        radiusMeters: radius,
        isAlertEnabled: true,
        color: type === 'home' ? '#3B82F6' : type === 'office' ? '#10B981' : type === 'gym' ? '#F59E0B' : '#8B5CF6'
      });
      setIsAdding(false);
    }
    setName('');
    setAddress('');
  };

  const startEdit = (loc: LocationTag) => {
    setEditingId(loc.id);
    setName(loc.name);
    setType(loc.type);
    setAddress(loc.address);
    setLat(loc.latitude);
    setLng(loc.longitude);
    setRadius(loc.radiusMeters);
    setIsAdding(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const getTypeIcon = (t: LocationTag['type']) => {
    switch (t) {
      case 'home':
        return <Home className="w-4 h-4 text-blue-400" />;
      case 'office':
      case 'work':
        return <Briefcase className="w-4 h-4 text-emerald-400" />;
      case 'gym':
        return <Dumbbell className="w-4 h-4 text-amber-400" />;
      default:
        return <MapPin className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Tagged Geofence Locations &amp; Battery Engine</h3>
            <p className="text-xs text-slate-400">
              Low-power background departure triggers for Home, Office, Work &amp; Custom destinations
            </p>
          </div>
        </div>

        <button
          id="btn-add-location"
          onClick={() => {
            setIsAdding(!isAdding);
            setEditingId(null);
            setName('');
            setAddress('');
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all shadow-lg shadow-white/5"
        >
          <Plus className="w-4 h-4" />
          <span>Tag New Location</span>
        </button>
      </div>

      {/* Battery Optimization Selector Bar */}
      <div className="p-5 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BatteryCharging className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Background Geofence Battery Optimizer
            </span>
          </div>
          <span className="text-xs font-bold text-emerald-400">
            Estimated Drain: ~{activeModeSpec.drainPerHour}% / hour ({geofenceState.savedBatteryPercent}% power saved)
          </span>
        </div>

        {/* 3 Modes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['battery_saver', 'balanced', 'high_accuracy'] as BatteryOptimizationMode[]).map((mode) => {
            const spec = getBatteryModeSpecs(mode);
            const isSelected = geofenceState.mode === mode;

            return (
              <button
                key={mode}
                onClick={() => onSelectBatteryMode(mode)}
                className={`p-4 rounded-2xl text-left border transition-all ${
                  isSelected
                    ? 'bg-blue-500/15 border-blue-500/40 ring-1 ring-blue-500/40 shadow-lg shadow-blue-500/10'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {spec.label.split('(')[0]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      mode === 'battery_saver'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : mode === 'balanced'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    ~{spec.drainPerHour}%/h
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{spec.accuracyDescription}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Form */}
      {(isAdding || editingId) && (
        <form onSubmit={handleSave} className="p-5 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">
              {editingId ? 'Edit Tagged Geofence Location' : 'Tag New Commute Location'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          {/* Quick Search */}
          <div className="relative">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-blue-400" />
                <span>Search Location, Society, Landmark, or Address</span>
              </label>
              <span className="text-[10px] text-slate-400">Global POIs, Villas &amp; Offices indexed</span>
            </div>
            
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Chaithanya Samarpan, Whitefield, Manyata Tech Park, Apple Park..."
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                className="w-full bg-slate-950/70 border border-white/20 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              {isSearching && (
                <Loader2 className="w-4 h-4 text-blue-400 animate-spin absolute right-3.5 top-3" />
              )}
            </div>

            {/* Results Dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-[#0b1329]/95 backdrop-blur-2xl border border-blue-500/30 rounded-2xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto">
                <div className="p-2 text-[10px] font-bold uppercase tracking-wider text-blue-300 border-b border-white/10 bg-blue-500/10 flex items-center justify-between">
                  <span>Found {searchResults.length} places &amp; landmarks</span>
                  <span>Click to auto-populate</span>
                </div>
                {searchResults.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSearchResult(item)}
                    className="w-full text-left px-4 py-3 text-xs text-slate-200 hover:bg-blue-600/25 hover:text-white border-b border-white/5 last:border-0 transition-colors flex items-start gap-3"
                  >
                    <div className="mt-0.5 w-7 h-7 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
                      {item.type?.includes('residential') ? (
                        <Home className="w-3.5 h-3.5" />
                      ) : item.type?.includes('office') || item.type?.includes('commercial') ? (
                        <Briefcase className="w-3.5 h-3.5" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white tracking-tight text-xs truncate">{item.name}</span>
                        {item.type && (
                          <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-white/10 text-blue-300">
                            {item.type}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5 leading-snug">
                        {item.formattedAddress}
                      </p>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        GPS: {item.latitude.toFixed(4)}°, {item.longitude.toFixed(4)}°
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {hasSearched && !isSearching && searchResults.length === 0 && searchQuery.length >= 2 && (
              <div className="absolute z-30 top-full left-0 right-0 mt-1.5 p-4 bg-[#0b1329]/95 backdrop-blur-2xl border border-white/20 rounded-2xl text-center shadow-2xl">
                <AlertCircle className="w-5 h-5 text-amber-400 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-white">No exact match for "{searchQuery}"</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  You can enter custom coordinates or specify the city name below.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Location Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chaithanya Samarpan"
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              >
                <option value="home">Home (Departure Origin)</option>
                <option value="office">Office (Corporate HQ)</option>
                <option value="work">Work (Studio/Client Hub)</option>
                <option value="gym">Gym / Fitness</option>
                <option value="custom">Custom Commute Point</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1 font-medium">
                Geofence Radius ({radius} meters)
              </label>
              <input
                type="range"
                min={50}
                max={500}
                step={25}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-blue-400"
              />
              <span className="text-[10px] text-slate-400">Alert triggers on departure</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="text-xs text-slate-300 block mb-1 font-medium">Detailed Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Kannamangala, Bangalore East, Bengaluru, Karnataka, India"
                className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1 font-mono">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1 font-mono">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="px-4 py-2 rounded-xl bg-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider hover:bg-white/20 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {editingId ? 'Update Tagged Location' : 'Save Geofence Location'}
            </button>
          </div>
        </form>
      )}

      {/* Locations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {locations.map((loc) => {
          const isInside = geofenceState.activeInsideLocationIds.includes(loc.id);

          return (
            <div
              key={loc.id}
              className={`p-5 rounded-2xl border transition-all ${
                isInside
                  ? 'bg-white/10 backdrop-blur-xl border-blue-500/50 shadow-xl ring-1 ring-blue-500/30'
                  : 'bg-white/5 backdrop-blur-lg border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3.5 h-3.5 rounded-full ring-2 ring-white/20 shadow-sm"
                    style={{ backgroundColor: loc.color }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{loc.name}</h4>
                      {isInside && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
                          Inside Perimeter
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{loc.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(loc)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                    title="Edit location"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteLocation(loc.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-white/10 rounded-xl transition-colors"
                    title="Delete location"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Geofence specs */}
              <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-white/10 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Geofence Radius</span>
                  <span className="text-slate-200 font-semibold">{loc.radiusMeters} meters perimeter</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Trigger Action</span>
                  <span className="text-blue-300 font-semibold">Weather &amp; Rain Alert on Exit</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 mt-3.5 pt-2">
                <button
                  onClick={() => onUseCurrentLocationForTag(loc.id)}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium"
                  title="Update coordinates to current device location"
                >
                  <Crosshair className="w-3.5 h-3.5 text-blue-400" />
                  <span>Calibrate with GPS</span>
                </button>

                <button
                  onClick={() => onSimulateExit(loc.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-blue-300 border border-white/15 text-xs font-bold transition-all hover:scale-[1.02]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Simulate Exiting {loc.name.split(' ')[0]}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
