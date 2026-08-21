import React from 'react';
import { X, Bell, Umbrella, Car, Navigation, Shield, Trash2, CheckCircle2, Volume2, AlertCircle } from 'lucide-react';
import { PushAlert } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: PushAlert[];
  onClearAlerts: () => void;
  onMarkAsRead: (id: string) => void;
  onReplayAlert: (alert: PushAlert) => void;
  permissionStatus: NotificationPermission;
  onRequestPermission: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onClearAlerts,
  onMarkAsRead,
  onReplayAlert,
  permissionStatus,
  onRequestPermission
}) => {
  if (!isOpen) return null;

  const getAlertIcon = (type: PushAlert['type'], severity: PushAlert['severity']) => {
    if (type === 'umbrella') {
      return (
        <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
          <Umbrella className="w-4 h-4" />
        </div>
      );
    }
    if (type === 'traffic') {
      return (
        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
          <Car className="w-4 h-4" />
        </div>
      );
    }
    if (type === 'geofence_exit') {
      return (
        <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
          <Navigation className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
        <Bell className="w-4 h-4" />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#020617]/70 backdrop-blur-xl animate-fade-in">
      <div className="bg-slate-950/85 backdrop-blur-2xl border-l border-white/15 w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Alert Notifications Log</h3>
              <p className="text-xs text-slate-400">{alerts.length} total commute notifications</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {alerts.length > 0 && (
              <button
                onClick={onClearAlerts}
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors"
                title="Clear all alerts"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Permission Banner if not granted */}
        {permissionStatus !== 'granted' && (
          <div className="m-4 p-4 rounded-2xl bg-blue-500/15 border border-blue-500/30 backdrop-blur-xl flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs">
              <span className="font-bold text-white block">Enable System Push Notifications</span>
              <span className="text-slate-300 text-[11px] block mt-1 leading-relaxed">
                Receive umbrella reminders and live traffic updates even when your browser is in the background.
              </span>
              <button
                onClick={onRequestPermission}
                className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 shadow-md"
              >
                Allow Push Notifications
              </button>
            </div>
          </div>
        )}

        {/* Alert List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {alerts.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-14 h-14 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3 text-slate-500">
                <Bell className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-slate-300">No Notifications Yet</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                Fired umbrella alerts and traffic updates will appear here when you leave tagged geofence locations or hit scheduled commute times.
              </p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => onMarkAsRead(alert.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  alert.read
                    ? 'bg-white/5 backdrop-blur-lg border-white/10 text-slate-400'
                    : 'bg-white/10 backdrop-blur-xl border-blue-500/40 text-slate-200 shadow-lg ring-1 ring-blue-500/20'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {getAlertIcon(alert.type, alert.severity)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white tracking-tight">{alert.title}</h4>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(alert.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 mt-1 leading-snug">{alert.message}</p>

                    <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-white/10 text-[11px]">
                      {alert.locationName && (
                        <span className="text-blue-300 font-semibold">📍 {alert.locationName}</span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onReplayAlert(alert);
                        }}
                        className="flex items-center gap-1.5 text-slate-400 hover:text-white ml-auto font-medium"
                        title="Replay audio announcement"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                        <span>Replay</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
