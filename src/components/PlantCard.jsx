import React from 'react';
import { Droplets, Clock, ArrowRight, Power, Gauge } from 'lucide-react';
import { getMoistureStatus, formatRelativeTime } from '../utils/irrigationEngine';

export default function PlantCard({ plant, onViewDetails }) {
  const status = getMoistureStatus(
    plant.moisture,
    plant.minThreshold,
    plant.targetMoisture
  );

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-emerald-100/90 shadow-sm hover:shadow-lg hover:shadow-emerald-900/5 hover:-translate-y-0.5 transition-all duration-200">
      {/* Plant Image Header */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-emerald-50 to-green-100">
        <img
          src={plant.image}
          alt={plant.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 bg-gradient-to-b from-black/25 via-black/5 to-transparent">
          <span className="rounded-full bg-white/90 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
            {plant.zone}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
              plant.pumpOn
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900/70 text-slate-100'
            }`}
          >
            <Power
              className={`h-3 w-3 ${plant.pumpOn ? 'animate-water-pulse' : ''}`}
            />
            Pump {plant.pumpOn ? 'ON' : 'OFF'}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 leading-tight">
              {plant.name}
            </h3>
            <p className="text-xs text-slate-500 italic mt-0.5">{plant.species}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.bgClass} ${status.textClass} ${status.borderClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${status.dotClass}`} />
            {status.label}
          </span>
        </div>

        {/* Moisture Percentage & Animated Progress Bar */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Droplets className="h-3.5 w-3.5 text-emerald-600" />
              Soil Moisture
            </span>
            <span className="font-display text-xl font-extrabold text-slate-900">
              {plant.moisture}%
            </span>
          </div>

          <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${status.barClass}`}
              style={{ width: `${Math.min(100, Math.max(2, plant.moisture))}%` }}
            />
            {/* Recommended Threshold Marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-800/70"
              style={{ left: `${plant.minThreshold}%` }}
              title={`Minimum threshold: ${plant.minThreshold}%`}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Gauge className="h-3 w-3 text-slate-400" />
              Threshold: <strong className="text-slate-700">{plant.minThreshold}%</strong>
            </span>
            <span>
              Target: <strong className="text-emerald-700">{plant.targetMoisture}%</strong>
            </span>
          </div>
        </div>

        {/* Meta Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatRelativeTime(plant.lastIrrigated)}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
            Simulated
          </span>
        </div>

        {/* View Details Button */}
        <button
          type="button"
          onClick={() => onViewDetails(plant.id)}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 hover:border-emerald-600 py-2.5 text-xs font-semibold transition-all duration-150 cursor-pointer"
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
