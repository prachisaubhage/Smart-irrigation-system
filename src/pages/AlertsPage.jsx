import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  Droplets,
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { formatDateTime } from '../utils/irrigationEngine';

export default function AlertsPage() {
  const {
    alerts,
    plants,
    unreadAlertsCount,
    markAlertRead,
    markAllAlertsRead,
  } = useIrrigation();

  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | plantId

  const filteredAlerts = alerts.filter((a) => {
    if (filter === 'unread') return !a.read;
    if (filter !== 'all') return a.plantId === filter;
    return true;
  });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'critical':
        return {
          icon: AlertTriangle,
          bg: 'bg-red-50 border-red-200',
          iconColor: 'text-red-600',
          pill: 'bg-red-100 text-red-700',
        };
      case 'warning':
        return {
          icon: Droplets,
          bg: 'bg-amber-50 border-amber-200',
          iconColor: 'text-amber-600',
          pill: 'bg-amber-100 text-amber-800',
        };
      case 'success':
        return {
          icon: CheckCircle2,
          bg: 'bg-emerald-50 border-emerald-200',
          iconColor: 'text-emerald-600',
          pill: 'bg-emerald-100 text-emerald-700',
        };
      default:
        return {
          icon: Info,
          bg: 'bg-blue-50 border-blue-200',
          iconColor: 'text-blue-600',
          pill: 'bg-blue-100 text-blue-700',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Alerts &amp; Notifications
              </h2>
              {unreadAlertsCount > 0 && (
                <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-xs font-bold text-white">
                  {unreadAlertsCount} Unread
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time moisture warnings, hysteresis irrigation triggers, and status updates.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={markAllAlertsRead}
          disabled={unreadAlertsCount === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:cursor-not-allowed"
        >
          <CheckCheck className="h-4 w-4" />
          Mark All as Read
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filter === 'all'
              ? 'bg-emerald-700 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
          }`}
        >
          All ({alerts.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filter === 'unread'
              ? 'bg-rose-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-rose-300'
          }`}
        >
          Unread ({unreadAlertsCount})
        </button>
        {plants.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setFilter(p.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === p.id
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center border border-emerald-100 shadow-sm">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
            <p className="font-display text-base font-bold text-slate-800">
              No matching notifications
            </p>
            <p className="text-xs text-slate-500 mt-1">
              You are all caught up for this filter.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const style = getSeverityBadge(alert.severity);
            const Icon = style.icon;

            return (
              <div
                key={alert.id}
                onClick={() => !alert.read && markAlertRead(alert.id)}
                className={`rounded-2xl bg-white p-4 sm:p-5 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !alert.read
                    ? 'border-emerald-300 shadow-sm ring-1 ring-emerald-500/15 cursor-pointer hover:bg-emerald-50/20'
                    : 'border-slate-200/80 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.bg}`}
                  >
                    <Icon className={`h-5 w-5 ${style.iconColor}`} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {alert.plantName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.pill}`}
                      >
                        {alert.alertType}
                      </span>
                      {!alert.read && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{alert.message}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      {formatDateTime(alert.timestamp)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      alert.status === 'Active'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {alert.status}
                  </span>
                  {!alert.read && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAlertRead(alert.id);
                      }}
                      className="rounded-lg border border-slate-200 hover:border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-emerald-700 cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
