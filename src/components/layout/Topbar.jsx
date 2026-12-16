import React, { useEffect, useState, useRef } from 'react';
import {
  Bell,
  Menu,
  User,
  Activity,
  Clock,
  FlaskConical,
  CheckCheck,
  Sprout,
} from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';
import { formatRelativeTime } from '../../utils/irrigationEngine';

const PAGE_LABELS = {
  dashboard: 'Overview Dashboard',
  monitoring: 'Plant Monitoring',
  control: 'Irrigation Control',
  analytics: 'Analytics & History',
  alerts: 'Alerts & Notifications',
  settings: 'System Settings',
};

export default function Topbar({ onOpenMobileMenu }) {
  const {
    activePage,
    setActivePage,
    plants,
    alerts,
    unreadAlertsCount,
    settings,
    markAlertRead,
    markAllAlertsRead,
  } = useIrrigation();

  const [now, setNow] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activePumps = plants.filter((p) => p.pumpOn).length;
  const formattedDate = now.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-emerald-100 px-4 sm:px-6 lg:px-8 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Hamburger + Welcome Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/70 p-2 text-emerald-800 hover:bg-emerald-100 transition"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
                Welcome to Smart Irrigation
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <FlaskConical className="h-3 w-3 text-amber-600" />
                DEMO MODE – SIMULATED SENSOR DATA
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
              <span className="font-medium text-emerald-700">
                {PAGE_LABELS[activePage] || 'Dashboard'}
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-slate-400" />
                {formattedDate} · {formattedTime}
              </span>
            </p>
          </div>
        </div>

        {/* Right: System Status, Notifications, Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* System Status Indicator */}
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-900">
            <span
              className={`h-2 w-2 rounded-full ${
                settings.simulationRunning
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-slate-400'
              }`}
            />
            <Activity className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {settings.autoMode ? 'Auto Hysteresis' : 'Manual Mode'} ·{' '}
              <strong>{activePumps}</strong> Pump{activePumps === 1 ? '' : 's'} ON
            </span>
          </div>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-700 transition cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-xl border border-emerald-100 overflow-hidden z-40">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-emerald-50/50">
                  <span className="text-sm font-bold text-slate-800">
                    Notifications ({unreadAlertsCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllAlertsRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {alerts.slice(0, 5).map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => markAlertRead(alert.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer ${
                        !alert.read ? 'bg-emerald-50/35' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          alert.severity === 'critical'
                            ? 'bg-red-500'
                            : alert.severity === 'warning'
                            ? 'bg-amber-500'
                            : alert.severity === 'success'
                            ? 'bg-emerald-500'
                            : 'bg-blue-500'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {alert.plantName} · {alert.alertType}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {alert.message}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatRelativeTime(alert.timestamp)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="p-2.5 border-t border-slate-100 bg-slate-50/70">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActivePage('alerts');
                    }}
                    className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
                  >
                    View All Alerts & Notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Icon */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white pl-2 pr-3 py-1.5 hover:border-emerald-300 hover:bg-emerald-50/50 transition cursor-pointer"
              aria-label="User profile"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-green-700 text-white">
                <User className="h-4 w-4" />
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-700">
                IoT Operator
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-xl border border-emerald-100 p-4 z-40">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Sprout className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">College IoT Demo</p>
                    <p className="text-xs text-slate-500">Smart Greenhouse Node #1</p>
                  </div>
                </div>
                <div className="pt-3 space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Data Mode</span>
                    <span className="font-semibold text-amber-700">
                      {settings.dataSourceMode === 'api' ? 'Express API' : 'Simulated Demo'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Refresh Interval</span>
                    <span className="font-semibold text-slate-800">
                      {settings.refreshIntervalMs / 1000}s
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setActivePage('settings');
                  }}
                  className="mt-3 w-full rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                >
                  Open System Settings
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Demo Banner */}
      <div className="mt-2 sm:hidden inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
        <FlaskConical className="h-3 w-3 text-amber-600" />
        DEMO MODE – SIMULATED SENSOR DATA
      </div>
    </header>
  );
}
