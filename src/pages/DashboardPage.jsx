import React, { useMemo } from 'react';
import {
  Sprout,
  Droplets,
  Power,
  Sparkles,
  FlaskConical,
  ArrowUpRight,
  BellRing,
  History,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useIrrigation } from '../context/IrrigationContext';
import PlantCard from '../components/PlantCard';
import { formatRelativeTime } from '../utils/irrigationEngine';

const PLANT_COLORS = ['#059669', '#10b981', '#0ea5e9', '#f43f5e'];

export default function DashboardPage() {
  const {
    plants,
    alerts,
    activityLogs,
    settings,
    navigateToPlant,
    setActivePage,
    toggleAutoMode,
  } = useIrrigation();

  const totalPlants = plants.length;
  const averageMoisture = useMemo(() => {
    if (!plants.length) return 0;
    const sum = plants.reduce((acc, p) => acc + p.moisture, 0);
    return Math.round(sum / plants.length);
  }, [plants]);

  const activePumps = useMemo(
    () => plants.filter((p) => p.pumpOn).length,
    [plants]
  );

  // Merge latest history points across the 4 plants for the overview trend chart
  const chartData = useMemo(() => {
    const maxLen = Math.max(...plants.map((p) => (p.history || []).length), 0);
    const rows = [];
    for (let i = 0; i < maxLen; i += 1) {
      const point = {
        time: plants[0]?.history?.[i]?.time || `T${i + 1}`,
      };
      plants.forEach((p) => {
        point[p.name] = p.history?.[i]?.moisture ?? p.moisture;
      });
      rows.push(point);
    }
    return rows;
  }, [plants]);

  return (
    <div className="space-y-6">
      {/* TOP: Welcome & System Status Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#11482c] via-[#156039] to-[#1e7e4b] p-6 sm:p-7 text-white shadow-lg shadow-emerald-950/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-amber-200 border border-white/15">
              <FlaskConical className="h-3.5 w-3.5" />
              DEMO MODE – SIMULATED SENSOR DATA (ESP32-Ready Architecture)
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Intelligent Plant Monitoring &amp; Water Management
            </h2>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Real-time simulated soil telemetry with hysteresis-controlled pump automation.
              Adjust thresholds, test moisture changes, or switch to manual demo overrides anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleAutoMode}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-3 text-sm font-semibold text-white transition cursor-pointer"
            >
              {settings.autoMode ? (
                <ToggleRight className="h-5 w-5 text-emerald-300" />
              ) : (
                <ToggleLeft className="h-5 w-5 text-amber-300" />
              )}
              <span>Auto Mode: {settings.autoMode ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('control')}
              className="inline-flex items-center gap-2 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 px-4 py-3 text-sm font-bold shadow-sm transition cursor-pointer"
            >
              Irrigation Controls
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        {/* Decorative background circles */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-green-300/10 blur-2xl" />
      </section>

      {/* SECOND SECTION: Four Summary Statistic Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Plants
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Sprout className="h-5 w-5" />
            </div>
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-3">
            {totalPlants}
          </p>
          <p className="text-xs text-slate-500 mt-1">Active monitored demo zones</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Average Soil Moisture
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Droplets className="h-5 w-5" />
            </div>
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-3">
            {averageMoisture}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Dynamically calculated across {totalPlants} plants
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Water Pumps
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Power className="h-5 w-5" />
            </div>
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-3">
            {activePumps}{' '}
            <span className="text-base font-semibold text-slate-400">
              / {totalPlants}
            </span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {activePumps > 0
              ? 'Simulated pumps irrigating dry zones'
              : 'All simulated pumps idle'}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Water Saved
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
          <p className="font-display text-3xl font-extrabold text-emerald-700 mt-3">
            ~{settings.estimatedWaterSavedLiters.toFixed(1)} L
          </p>
          <p className="text-xs text-amber-700 font-medium mt-1">
            Estimated (Demo statistic)
          </p>
        </div>
      </section>

      {/* THIRD SECTION: Live Plant Monitoring */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Live Plant Monitoring
            </h3>
            <p className="text-xs text-slate-500">
              Editable demonstration readings — click View Details to inspect or adjust simulated moisture.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('monitoring')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            Open Detailed Monitoring
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              onViewDetails={navigateToPlant}
            />
          ))}
        </div>
      </section>

      {/* FOURTH SECTION: Moisture Analytics Chart */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Soil Moisture Trend (Simulated Live Buffer)
            </h3>
            <p className="text-xs text-slate-500">
              Tracks recent simulated moisture readings (%) across all four plants
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('analytics')}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition cursor-pointer"
          >
            Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <defs>
                {plants.map((plant, idx) => (
                  <linearGradient
                    key={plant.id}
                    id={`grad-${plant.id}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={PLANT_COLORS[idx % PLANT_COLORS.length]}
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor={PLANT_COLORS[idx % PLANT_COLORS.length]}
                      stopOpacity={0}
                    />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #d1fae5',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {plants.map((plant, idx) => (
                <Area
                  key={plant.id}
                  type="monotone"
                  dataKey={plant.name}
                  stroke={PLANT_COLORS[idx % PLANT_COLORS.length]}
                  strokeWidth={2.2}
                  fill={`url(#grad-${plant.id})`}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* FIFTH SECTION: Recent Irrigation Activity & Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Irrigation Activity */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <History className="h-4 w-4" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent Irrigation Activity
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('analytics')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              View History
            </button>
          </div>
          <div className="space-y-3">
            {activityLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800">
                    {log.plantName} — {log.event}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{log.detail}</p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                  {formatRelativeTime(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <BellRing className="h-4 w-4" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent Alerts
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('alerts')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              All Alerts
            </button>
          </div>
          <div className="space-y-3">
            {alerts.slice(0, 4).map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                      alert.severity === 'critical'
                        ? 'bg-red-500'
                        : alert.severity === 'warning'
                        ? 'bg-amber-500'
                        : alert.severity === 'success'
                        ? 'bg-emerald-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      {alert.alertType}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{alert.message}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                  {formatRelativeTime(alert.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
