import React from 'react';
import {
  LayoutDashboard,
  Sprout,
  Droplets,
  BarChart3,
  Bell,
  Settings,
  X,
  Play,
  Pause,
  Cpu,
} from 'lucide-react';
import { useIrrigation } from '../../context/IrrigationContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Plant Monitoring', icon: Sprout },
  { id: 'control', label: 'Irrigation Control', icon: Droplets },
  { id: 'analytics', label: 'Analytics & History', icon: BarChart3 },
  { id: 'alerts', label: 'Alerts & Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const {
    activePage,
    setActivePage,
    unreadAlertsCount,
    settings,
    updateSettings,
    backendStatus,
  } = useIrrigation();

  const handleSelect = (id) => {
    setActivePage(id);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0f3d26] via-[#134e31] to-[#0c3320] text-white">
      {/* Brand Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-emerald-950/40">
            <Sprout className="h-5 w-5 text-emerald-950" strokeWidth={2.4} />
          </div>
          <div>
            <span className="font-display text-base font-bold tracking-tight text-white block leading-tight">
              Smart Irrigation
            </span>
            <span className="text-[11px] font-medium text-emerald-300/90 tracking-wide uppercase">
              AgroPulse IoT
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-emerald-200 hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-3 py-5 overflow-y-auto">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/60">
          Navigation
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-emerald-500/20 text-white shadow-sm ring-1 ring-emerald-400/40'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4.5 w-4.5 transition-transform duration-150 group-hover:scale-105 ${
                    isActive ? 'text-emerald-300' : 'text-emerald-300/75'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.id === 'alerts' && unreadAlertsCount > 0 && (
                <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Simulation & Architecture Card */}
      <div className="p-4 space-y-3 border-t border-white/10 bg-black/15">
        <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm border border-white/10">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              Demo Mode
            </span>
            <button
              type="button"
              onClick={() =>
                updateSettings({ simulationRunning: !settings.simulationRunning })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 px-2 py-1 text-[11px] font-semibold text-emerald-100 transition cursor-pointer"
              title={settings.simulationRunning ? 'Pause Simulation' : 'Resume Simulation'}
            >
              {settings.simulationRunning ? (
                <>
                  <Pause className="h-3 w-3" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" /> Play
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-emerald-100/80">
            Simulated sensor data active. Real hardware is not connected.
          </p>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-emerald-200/80">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-emerald-300" />
            ESP32 API:
          </span>
          <span
            className={`font-semibold ${
              backendStatus.online ? 'text-emerald-300' : 'text-emerald-200/60'
            }`}
          >
            {backendStatus.online ? 'Server Ready' : 'Local Demo'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 shadow-xl shadow-emerald-950/10">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <div className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
