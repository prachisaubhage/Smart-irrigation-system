import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Power,
  Clock,
  Sliders,
  Cpu,
  FlaskConical,
  Save,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { useIrrigation } from '../context/IrrigationContext';
import {
  getMoistureStatus,
  formatDateTime,
  formatRelativeTime,
} from '../utils/irrigationEngine';

export default function PlantMonitoringPage() {
  const {
    plants,
    selectedPlantId,
    setSelectedPlantId,
    settings,
    setSimulatedMoisture,
    updatePlantConfig,
    toggleManualPump,
  } = useIrrigation();

  const selectedPlant =
    plants.find((p) => p.id === selectedPlantId) || plants[0];
  const selectedStatus = getMoistureStatus(
    selectedPlant.moisture,
    selectedPlant.minThreshold,
    selectedPlant.targetMoisture
  );

  const [minInput, setMinInput] = useState(selectedPlant.minThreshold);
  const [targetInput, setTargetInput] = useState(selectedPlant.targetMoisture);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setMinInput(selectedPlant.minThreshold);
    setTargetInput(selectedPlant.targetMoisture);
    setSavedNotice(false);
  }, [selectedPlant.id, selectedPlant.minThreshold, selectedPlant.targetMoisture]);

  const handleSaveThresholds = (e) => {
    e.preventDefault();
    updatePlantConfig(selectedPlant.id, {
      minThreshold: Number(minInput),
      targetMoisture: Number(targetInput),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Moisture Color Legend */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Detailed Plant Monitoring
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any plant card below to inspect live simulated telemetry, moisture history, and thresholds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-2.5 py-1 text-red-700">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Very Dry
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Low Moisture
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Healthy Range
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-blue-700">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> High Moisture
          </span>
        </div>
      </div>

      {/* Selectable 4 Plant Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {plants.map((plant) => {
          const st = getMoistureStatus(
            plant.moisture,
            plant.minThreshold,
            plant.targetMoisture
          );
          const isSelected = plant.id === selectedPlant.id;

          return (
            <button
              key={plant.id}
              type="button"
              onClick={() => setSelectedPlantId(plant.id)}
              className={`text-left rounded-2xl p-4 transition-all duration-150 cursor-pointer border ${
                isSelected
                  ? 'bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'bg-white border-emerald-100 hover:border-emerald-300 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={plant.image}
                  alt={plant.name}
                  className="h-14 w-14 rounded-xl object-cover border border-emerald-100 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                      {plant.name}
                    </h3>
                    <span
                      className={`text-xs font-extrabold ${st.textClass}`}
                    >
                      {plant.moisture}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {plant.zone}
                  </p>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${st.barClass}`}
                      style={{ width: `${plant.moisture}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${st.bgClass} ${st.textClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`} />
                  {st.detailedLabel}
                </span>
                <span
                  className={`font-bold ${
                    plant.pumpOn ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  Pump: {plant.pumpOn ? 'ON' : 'OFF'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Plant Detailed Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Visual Profile, Current Status, Demo Simulator */}
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl bg-white border border-emerald-100 shadow-sm">
            <div className="relative h-52 bg-emerald-50">
              <img
                src={selectedPlant.image}
                alt={selectedPlant.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50/95 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800 shadow-xs">
                <FlaskConical className="h-3 w-3" />
                Demo Telemetry
              </span>
              <span
                className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${
                  selectedPlant.pumpOn
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900/75 text-white'
                }`}
              >
                <Power className="h-3.5 w-3.5" />
                Pump {selectedPlant.pumpOn ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl font-extrabold text-slate-900">
                    {selectedPlant.name}
                  </h3>
                  <p className="text-xs text-slate-500 italic">
                    {selectedPlant.species} · {selectedPlant.zone}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${selectedStatus.bgClass} ${selectedStatus.textClass} ${selectedStatus.borderClass}`}
                >
                  <span className={`h-2 w-2 rounded-full ${selectedStatus.dotClass}`} />
                  {selectedStatus.detailedLabel}
                </span>
              </div>

              {/* Current Moisture & Bar */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5">
                    <Droplets className="h-4 w-4 text-emerald-600" />
                    Current Soil Moisture
                  </span>
                  <span className="font-display text-3xl font-extrabold text-slate-900">
                    {selectedPlant.moisture}%
                  </span>
                </div>
                <div className="mt-2.5 h-3.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${selectedStatus.barClass}`}
                    style={{ width: `${selectedPlant.moisture}%` }}
                  />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div>
                    Ideal Range:{' '}
                    <strong className="text-emerald-700">
                      {selectedPlant.minThreshold}% – {selectedPlant.targetMoisture}%
                    </strong>
                  </div>
                  <div className="text-right">
                    Control:{' '}
                    <strong className="text-slate-800">
                      {settings.autoMode ? 'Auto' : 'Manual'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Watering & Pin Metadata */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Last Watering
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatDateTime(selectedPlant.lastIrrigated)} (
                    {formatRelativeTime(selectedPlant.lastIrrigated)})
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5" /> ESP32 Mapping
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    Sensor {selectedPlant.sensorPin} · Relay {selectedPlant.relayPin}
                  </span>
                </div>
              </div>

              {/* Manual Pump Quick Action */}
              <button
                type="button"
                onClick={() => toggleManualPump(selectedPlant.id)}
                className={`w-full rounded-xl py-2.5 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                  selectedPlant.pumpOn
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <Power className="h-4 w-4" />
                {selectedPlant.pumpOn
                  ? 'Turn Pump OFF (Demo Manual)'
                  : 'Turn Pump ON (Demo Manual)'}
              </button>
            </div>
          </div>

          {/* Demo Moisture Simulator Slider */}
          <div className="rounded-2xl bg-white p-5 border border-amber-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <FlaskConical className="h-4 w-4 text-amber-600" />
                Edit Demo Moisture Reading
              </h4>
              <span className="text-xs font-bold text-amber-700">
                {selectedPlant.moisture}%
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Drag to simulate dry or wet soil and watch automatic hysteresis react in real time.
            </p>
            <input
              type="range"
              min="5"
              max="95"
              value={selectedPlant.moisture}
              onChange={(e) =>
                setSimulatedMoisture(selectedPlant.id, Number(e.target.value))
              }
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSimulatedMoisture(selectedPlant.id, 20)}
                className="rounded-lg bg-red-50 hover:bg-red-100 text-red-700 py-1.5 text-[11px] font-semibold cursor-pointer"
              >
                Dry (20%)
              </button>
              <button
                type="button"
                onClick={() =>
                  setSimulatedMoisture(
                    selectedPlant.id,
                    Math.round((selectedPlant.minThreshold + selectedPlant.targetMoisture) / 2)
                  )
                }
                className="rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-1.5 text-[11px] font-semibold cursor-pointer"
              >
                Mid Band
              </button>
              <button
                type="button"
                onClick={() => setSimulatedMoisture(selectedPlant.id, 80)}
                className="rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 py-1.5 text-[11px] font-semibold cursor-pointer"
              >
                High (80%)
              </button>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Moisture History Graph + Threshold Settings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900">
                  {selectedPlant.name} — Moisture History Graph
                </h4>
                <p className="text-xs text-slate-500">
                  Simulated live moisture readings with minimum ({selectedPlant.minThreshold}%) and target ({selectedPlant.targetMoisture}%) reference lines
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                Cycles Today: {selectedPlant.cyclesToday || 0}
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={selectedPlant.history || []}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="plantDetailGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={selectedStatus.colorHex} stopOpacity={0.32} />
                      <stop offset="95%" stopColor={selectedStatus.colorHex} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #d1fae5',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={selectedPlant.minThreshold}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                    label={{
                      value: `Min ${selectedPlant.minThreshold}%`,
                      position: 'insideTopRight',
                      fill: '#dc2626',
                      fontSize: 11,
                    }}
                  />
                  <ReferenceLine
                    y={selectedPlant.targetMoisture}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target ${selectedPlant.targetMoisture}%`,
                      position: 'insideTopLeft',
                      fill: '#059669',
                      fontSize: 11,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="moisture"
                    name={`${selectedPlant.name} Moisture`}
                    stroke={selectedStatus.colorHex}
                    strokeWidth={2.5}
                    fill="url(#plantDetailGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Irrigation Threshold Settings Form */}
          <form
            onSubmit={handleSaveThresholds}
            className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Sliders className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    Irrigation Threshold Settings ({selectedPlant.name})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Configure hysteresis start (min) and stop (target) moisture levels
                  </p>
                </div>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Minimum Threshold (Pump ON)
                  </label>
                  <span className="font-display text-sm font-bold text-red-600">
                    {minInput}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  value={minInput}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setMinInput(val);
                    if (targetInput < val + 5) {
                      setTargetInput(Math.min(95, val + 5));
                    }
                  }}
                  className="w-full accent-red-500 cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Pump automatically starts when moisture falls below {minInput}%.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Target Moisture (Pump OFF)
                  </label>
                  <span className="font-display text-sm font-bold text-emerald-700">
                    {targetInput}%
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.min(95, minInput + 5)}
                  max="95"
                  value={targetInput}
                  onChange={(e) => setTargetInput(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Pump remains ON through the deadband until reaching {targetInput}%.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                Save Plant Thresholds
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
