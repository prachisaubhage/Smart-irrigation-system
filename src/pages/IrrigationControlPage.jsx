import React from 'react';
import {
  Power,
  Droplets,
  ShieldCheck,
  FlaskConical,
  Info,
  ToggleLeft,
  ToggleRight,
  SlidersHorizontal,
  ArrowDownCircle,
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';
import { getMoistureStatus } from '../utils/irrigationEngine';

export default function IrrigationControlPage() {
  const {
    plants,
    settings,
    toggleAutoMode,
    toggleManualPump,
    updatePlantConfig,
    setSimulatedMoisture,
  } = useIrrigation();

  return (
    <div className="space-y-6">
      {/* Demo Mode Safety Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <FlaskConical className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-900">
              DEMO MODE – SIMULATED PUMP &amp; VALVE ACTIONS ONLY
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              All pump ON/OFF commands simulate irrigation logic in software. No physical ESP32 relay or water hardware is activated.
            </p>
          </div>
        </div>
      </div>

      {/* Global Mode & Hysteresis Explanation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                Master Control Mode
              </span>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                {settings.autoMode
                  ? 'Automatic Hysteresis Control Active'
                  : 'Manual Demo Override Active'}
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                {settings.autoMode
                  ? 'Each plant pump turns ON automatically when moisture falls below its minimum threshold, and stays ON until reaching its target level.'
                  : 'Automatic triggers are paused. You can turn individual simulated pumps ON or OFF independently.'}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleAutoMode}
              className={`inline-flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold shadow-xs transition cursor-pointer ${
                settings.autoMode
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-800 hover:bg-slate-900 text-white'
              }`}
            >
              {settings.autoMode ? (
                <>
                  <ToggleRight className="h-5 w-5 text-emerald-200" />
                  Auto Mode: ON
                </>
              ) : (
                <>
                  <ToggleLeft className="h-5 w-5 text-amber-300" />
                  Auto Mode: OFF (Manual)
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3.5 text-xs text-emerald-950 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong>Hysteresis Example:</strong> If Minimum = <strong>40%</strong> and Target ={' '}
              <strong>55%</strong>: at 30% pump turns <strong>ON</strong>, at 45% pump{' '}
              <strong>remains ON</strong> (preventing relay chatter), and at 55% pump turns{' '}
              <strong>OFF</strong>.
            </div>
          </div>
        </div>

        {/* Active Pumps Summary */}
        <div className="rounded-2xl bg-gradient-to-br from-[#124c2e] to-[#196b40] p-6 text-white shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Live Pump Summary
            </p>
            <p className="font-display text-4xl font-extrabold mt-2">
              {plants.filter((p) => p.pumpOn).length} / {plants.length}
            </p>
            <p className="text-xs text-emerald-100/90 mt-1">
              Simulated water pumps currently running
            </p>
          </div>
          <div className="mt-5 space-y-2">
            {plants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-xs bg-white/10 rounded-lg px-3 py-1.5"
              >
                <span className="font-medium">{p.name}</span>
                <span
                  className={`font-bold ${
                    p.pumpOn ? 'text-emerald-300' : 'text-white/65'
                  }`}
                >
                  {p.pumpOn ? 'ON' : 'OFF'} ({p.moisture}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Individual Plant Control Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {plants.map((plant) => {
          const status = getMoistureStatus(
            plant.moisture,
            plant.minThreshold,
            plant.targetMoisture
          );
          const inDeadband =
            plant.moisture >= plant.minThreshold &&
            plant.moisture < plant.targetMoisture;

          return (
            <div
              key={plant.id}
              className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm space-y-5"
            >
              {/* Plant Header & Pump Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={plant.image}
                    alt={plant.name}
                    className="h-14 w-14 rounded-xl object-cover border border-emerald-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900 truncate">
                        {plant.name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${status.bgClass} ${status.textClass}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {plant.zone} · Relay {plant.relayPin}
                    </p>
                  </div>
                </div>

                {/* Manual Pump ON/OFF Switch */}
                <button
                  type="button"
                  onClick={() => toggleManualPump(plant.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer shrink-0 ${
                    plant.pumpOn
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Power
                    className={`h-4 w-4 ${plant.pumpOn ? 'animate-water-pulse' : ''}`}
                  />
                  {plant.pumpOn ? 'Pump ON' : 'Pump OFF'}
                </button>
              </div>

              {/* Live Moisture & Hysteresis Zone Bar */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 inline-flex items-center gap-1.5">
                    <Droplets className="h-4 w-4 text-emerald-600" />
                    Current Moisture: <strong className="text-slate-900 text-sm">{plant.moisture}%</strong>
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {inDeadband
                      ? `Hysteresis Deadband (${plant.pumpOn ? 'Finishing cycle' : 'Holding OFF'})`
                      : plant.moisture < plant.minThreshold
                      ? 'Below Min Threshold'
                      : 'At / Above Target'}
                  </span>
                </div>

                <div className="relative h-3.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  {/* Hysteresis Band Highlight */}
                  <div
                    className="absolute top-0 bottom-0 bg-emerald-200/70"
                    style={{
                      left: `${plant.minThreshold}%`,
                      width: `${Math.max(0, plant.targetMoisture - plant.minThreshold)}%`,
                    }}
                    title={`Hysteresis band: ${plant.minThreshold}% – ${plant.targetMoisture}%`}
                  />
                  <div
                    className={`relative z-10 h-full rounded-full transition-all duration-500 ${status.barClass}`}
                    style={{ width: `${plant.moisture}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>0%</span>
                  <span className="font-semibold text-red-600">
                    Min {plant.minThreshold}%
                  </span>
                  <span className="font-semibold text-emerald-700">
                    Target {plant.targetMoisture}%
                  </span>
                  <span>100%</span>
                </div>
              </div>

              {/* Configurable Threshold Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                      Min Threshold
                    </span>
                    <span className="font-bold text-red-600">{plant.minThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="80"
                    value={plant.minThreshold}
                    onChange={(e) =>
                      updatePlantConfig(plant.id, {
                        minThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full accent-red-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                      Target Level
                    </span>
                    <span className="font-bold text-emerald-700">
                      {plant.targetMoisture}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={Math.min(95, plant.minThreshold + 5)}
                    max="95"
                    value={plant.targetMoisture}
                    onChange={(e) =>
                      updatePlantConfig(plant.id, {
                        targetMoisture: Number(e.target.value),
                      })
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Quick Demo Test Action */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  {settings.autoMode
                    ? 'Clicking Pump toggles Manual Mode'
                    : 'Manual Mode: Pump stays as set'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSimulatedMoisture(
                      plant.id,
                      Math.max(12, plant.minThreshold - 12)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition cursor-pointer"
                >
                  <ArrowDownCircle className="h-3.5 w-3.5" />
                  Simulate Dry Soil
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
