import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  RotateCcw,
  Cpu,
  CheckCircle2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useIrrigation } from '../context/IrrigationContext';

export default function SettingsPage() {
  const {
    plants,
    settings,
    backendStatus,
    updatePlantConfig,
    updateSettings,
    toggleAutoMode,
    resetDemoData,
  } = useIrrigation();

  const [drafts, setDrafts] = useState(() =>
    plants.reduce((acc, p) => {
      acc[p.id] = {
        name: p.name,
        minThreshold: p.minThreshold,
        targetMoisture: p.targetMoisture,
      };
      return acc;
    }, {})
  );
  const [savedFeedback, setSavedFeedback] = useState('');

  const handleDraftChange = (plantId, field, value) => {
    setDrafts((prev) => {
      const current = prev[plantId];
      const next = { ...current, [field]: value };
      if (field === 'minThreshold' && next.targetMoisture < Number(value) + 5) {
        next.targetMoisture = Math.min(95, Number(value) + 5);
      }
      return { ...prev, [plantId]: next };
    });
  };

  const handleSavePlantSettings = (e) => {
    e.preventDefault();
    plants.forEach((p) => {
      const d = drafts[p.id];
      if (d) {
        updatePlantConfig(p.id, {
          name: d.name,
          minThreshold: Number(d.minThreshold),
          targetMoisture: Number(d.targetMoisture),
        });
      }
    });
    setSavedFeedback('Settings saved to localStorage.');
    setTimeout(() => setSavedFeedback(''), 3000);
  };

  const handleReset = async () => {
    await resetDemoData();
    // Sync drafts back to initial names/thresholds
    setDrafts({
      tomato: { name: 'Tomato', minThreshold: 40, targetMoisture: 60 },
      'aloe-vera': { name: 'Aloe Vera', minThreshold: 30, targetMoisture: 55 },
      'money-plant': { name: 'Money Plant', minThreshold: 40, targetMoisture: 58 },
      rose: { name: 'Rose', minThreshold: 45, targetMoisture: 65 },
    });
    setSavedFeedback('Demo data & settings reset to defaults.');
    setTimeout(() => setSavedFeedback(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 border border-emerald-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <SettingsIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              System Settings &amp; IoT Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize plant names, moisture thresholds, refresh intervals, and ESP32 API readiness. All settings persist in localStorage.
            </p>
          </div>
        </div>

        {savedFeedback && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {savedFeedback}
          </span>
        )}
      </div>

      {/* Global Automation & Refresh Interval */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Automation &amp; Simulation Preferences
          </h3>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Automatic Irrigation (Hysteresis)
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Automatically start/stop pumps based on min &amp; target thresholds.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleAutoMode}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                settings.autoMode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.autoMode ? (
                <>
                  <ToggleRight className="h-4 w-4" /> Enabled
                </>
              ) : (
                <>
                  <ToggleLeft className="h-4 w-4" /> Disabled
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Measurement Refresh Interval
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                How frequently demo sensor readings or API polling updates.
              </p>
            </div>
            <select
              value={settings.refreshIntervalMs}
              onChange={(e) =>
                updateSettings({ refreshIntervalMs: Number(e.target.value) })
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value={2000}>Every 2 seconds</option>
              <option value={4000}>Every 4 seconds</option>
              <option value={8000}>Every 8 seconds</option>
              <option value={15000}>Every 15 seconds</option>
              <option value={30000}>Every 30 seconds</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Live Demo Simulation Loop
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Pause or resume automatic moisture drift in Demo Mode.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateSettings({ simulationRunning: !settings.simulationRunning })
              }
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                settings.simulationRunning
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {settings.simulationRunning ? 'Running' : 'Paused'}
            </button>
          </div>
        </div>

        {/* ESP32 / Backend IoT Architecture Panel */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-emerald-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                ESP32 &amp; Backend Data Source
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                backendStatus.online
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus.online ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {backendStatus.online ? 'Express API Online' : 'Backend Offline (Demo Safe)'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => updateSettings({ dataSourceMode: 'demo' })}
              className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                settings.dataSourceMode === 'demo'
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-slate-200 hover:border-emerald-300'
              }`}
            >
              <p className="text-xs font-bold text-slate-900">Local Demo Mode</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Browser simulation + localStorage (no server required)
              </p>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ dataSourceMode: 'api' })}
              className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                settings.dataSourceMode === 'api'
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-slate-200 hover:border-emerald-300'
              }`}
            >
              <p className="text-xs font-bold text-slate-900">Express ESP32 API</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Polls Node/Express endpoints for ESP32 sensor feeds
              </p>
            </button>
          </div>

          {settings.dataSourceMode === 'api' && !backendStatus.online && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Express server is not detected. Run <code className="font-mono font-bold">npm run server</code> in a terminal or switch back to Local Demo Mode.
              </span>
            </div>
          )}

          <div className="rounded-xl bg-slate-900 text-emerald-200 p-3.5 font-mono text-[11px] space-y-1">
            <p className="text-slate-400 font-sans font-semibold text-[10px] uppercase tracking-wider mb-1">
              Available REST Endpoints (server/index.js)
            </p>
            <p>GET  /api/plants</p>
            <p>GET  /api/plants/:id</p>
            <p>POST /api/plants/:id/moisture</p>
            <p>GET  /api/irrigation/status</p>
            <p>POST /api/irrigation/control</p>
          </div>
        </div>
      </div>

      {/* Per-Plant Name & Threshold Configuration */}
      <form
        onSubmit={handleSavePlantSettings}
        className="rounded-2xl bg-white p-5 sm:p-6 border border-emerald-100 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Plant Names &amp; Moisture Thresholds
            </h3>
            <p className="text-xs text-slate-500">
              Edit display names, minimum irrigation triggers, and target moisture stop levels.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save All Settings
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plants.map((plant) => {
            const draft = drafts[plant.id] || {
              name: plant.name,
              minThreshold: plant.minThreshold,
              targetMoisture: plant.targetMoisture,
            };
            return (
              <div
                key={plant.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={plant.image}
                    alt={plant.name}
                    className="h-11 w-11 rounded-lg object-cover border border-emerald-100"
                  />
                  <div className="flex-1">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase">
                      Plant Name
                    </label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        handleDraftChange(plant.id, 'name', e.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Min Threshold (%)
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="85"
                      value={draft.minThreshold}
                      onChange={(e) =>
                        handleDraftChange(
                          plant.id,
                          'minThreshold',
                          Number(e.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-red-600 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Target Moisture (%)
                    </label>
                    <input
                      type="number"
                      min={Math.min(95, Number(draft.minThreshold) + 5)}
                      max="95"
                      value={draft.targetMoisture}
                      onChange={(e) =>
                        handleDraftChange(
                          plant.id,
                          'targetMoisture',
                          Number(e.target.value)
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-emerald-700 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
}
