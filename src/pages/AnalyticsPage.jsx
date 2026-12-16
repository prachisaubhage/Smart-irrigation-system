import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Droplets,
  Repeat,
  FlaskConical,
  History,
  Waves,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useIrrigation } from '../context/IrrigationContext';
import { SIMULATED_WEEKLY_DATA } from '../data/initialData';
import { formatDateTime } from '../utils/irrigationEngine';

const LINE_COLORS = ['#059669', '#10b981', '#0ea5e9', '#e11d48'];

export default function AnalyticsPage() {
  const { plants, activityLogs, settings } = useIrrigation();
  const [timeframe, setTimeframe] = useState('daily'); // 'daily' | 'weekly'

  const totalCycles = useMemo(
    () => plants.reduce((acc, p) => acc + (p.cyclesToday || 0), 0),
    [plants]
  );

  const totalWaterLiters = useMemo(
    () =>
      plants
        .reduce((acc, p) => acc + (p.estimatedWaterLiters || 0), 0)
        .toFixed(1),
    [plants]
  );

  const dailySeries = useMemo(() => {
    const maxLen = Math.max(...plants.map((p) => (p.history || []).length), 0);
    const rows = [];
    for (let i = 0; i < maxLen; i += 1) {
      const entry = {
        label: plants[0]?.history?.[i]?.time || `T${i + 1}`,
      };
      plants.forEach((p) => {
        entry[p.name] = p.history?.[i]?.moisture ?? p.moisture;
      });
      rows.push(entry);
    }
    return rows;
  }, [plants]);

  const weeklySeries = useMemo(() => {
    const [p0, p1, p2, p3] = plants;
    return SIMULATED_WEEKLY_DATA.map((row) => ({
      label: row.day,
      [p0?.name || 'Tomato']: row.tomato,
      [p1?.name || 'Aloe Vera']: row.aloeVera,
      [p2?.name || 'Money Plant']: row.moneyPlant,
      [p3?.name || 'Rose']: row.rose,
    }));
  }, [plants]);

  const comparisonData = useMemo(
    () =>
      plants.map((p) => ({
        name: p.name,
        Moisture: p.moisture,
        MinThreshold: p.minThreshold,
        Target: p.targetMoisture,
        WaterLiters: p.estimatedWaterLiters || 0,
        Cycles: p.cyclesToday || 0,
      })),
    [plants]
  );

  return (
    <div className="space-y-6">
      {/* Simulated Historical Data Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 mb-1.5">
            <FlaskConical className="h-3 w-3" />
            SIMULATED HISTORICAL DATA (DEMO MODE)
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Analytics &amp; Irrigation History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Moisture trends, per-plant threshold comparison, estimated water usage, and activity history.
          </p>
        </div>

        {/* Daily vs Weekly Toggle */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setTimeframe('daily')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              timeframe === 'daily'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Daily (Live Buffer)
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('weekly')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              timeframe === 'weekly'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Weekly (7 Days)
          </button>
        </div>
      </div>

      {/* Summary Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Irrigation Cycles (Demo)</span>
            <Repeat className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {totalCycles}
          </p>
          <p className="text-xs text-slate-500 mt-1">Completed simulated cycles today</p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Est. Water Consumption</span>
            <Waves className="h-4.5 w-4.5 text-sky-600" />
          </div>
          <p className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            {totalWaterLiters} L
          </p>
          <p className="text-xs text-amber-700 font-medium mt-1">
            Simulated estimate across 4 plants
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Est. Water Saved</span>
            <Droplets className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="font-display text-3xl font-extrabold text-emerald-700 mt-2">
            ~{settings.estimatedWaterSavedLiters.toFixed(1)} L
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Hysteresis efficiency (Simulated)
          </p>
        </div>
      </div>

      {/* Soil Moisture Trend Line Chart */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Soil Moisture Trend ({timeframe === 'daily' ? 'Daily Readings' : 'Weekly Readings'})
          </h3>
          <p className="text-xs text-slate-500">
            {timeframe === 'daily'
              ? 'Simulated real-time moisture trajectory per plant'
              : 'Simulated 7-day average soil moisture overview'}
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timeframe === 'daily' ? dailySeries : weeklySeries}
              margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #d1fae5',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {plants.map((plant, idx) => (
                <Line
                  key={plant.id}
                  type="monotone"
                  dataKey={plant.name}
                  stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-Column Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Individual Plant Moisture vs Threshold Comparison */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4.5 w-4.5 text-emerald-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Individual Plant Moisture Comparison
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #d1fae5',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Moisture" name="Current %" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="MinThreshold" name="Min Threshold %" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Target" name="Target %" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Estimated Water Consumption & Cycles */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Waves className="h-4.5 w-4.5 text-sky-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Estimated Water Consumption (Simulated)
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SIMULATED_WEEKLY_DATA}
                margin={{ top: 8, right: 10, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #d1fae5',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="waterLiters" name="Est. Water (L)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cycles" name="Irrigation Cycles" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Irrigation Activity History Table */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-emerald-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Irrigation Activity History
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Showing latest {Math.min(activityLogs.length, 15)} events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                <th className="pb-3 pr-4">Plant</th>
                <th className="pb-3 pr-4">Event</th>
                <th className="pb-3 pr-4">Details</th>
                <th className="pb-3 pr-4">Mode</th>
                <th className="pb-3">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activityLogs.slice(0, 15).map((log) => (
                <tr key={log.id} className="hover:bg-emerald-50/30">
                  <td className="py-3 pr-4 font-bold text-slate-800 whitespace-nowrap">
                    {log.plantName}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        log.event.includes('Started')
                          ? 'bg-amber-50 text-amber-800'
                          : log.event.includes('Completed')
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {log.event}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{log.detail}</td>
                  <td className="py-3 pr-4 uppercase font-semibold text-[11px] text-slate-500">
                    {log.mode}
                  </td>
                  <td className="py-3 text-slate-500 whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
