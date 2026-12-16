import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  STORAGE_KEY,
  INITIAL_SETTINGS,
  createInitialPlants,
  createInitialAlerts,
  createInitialActivityLogs,
} from '../data/initialData';
import {
  evaluatePlantHysteresis,
  stepSimulatedMoisture,
} from '../utils/irrigationEngine';
import { iotService } from '../services/iotService';

const IrrigationContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.plants) || parsed.plants.length === 0) {
      return null;
    }
    return parsed;
  } catch (err) {
    console.warn('Failed to parse localStorage state, falling back to demo defaults:', err);
    return null;
  }
}

export function IrrigationProvider({ children }) {
  const initialSaved = loadPersistedState();

  const [plants, setPlants] = useState(() => initialSaved?.plants || createInitialPlants());
  const [alerts, setAlerts] = useState(() => initialSaved?.alerts || createInitialAlerts());
  const [activityLogs, setActivityLogs] = useState(
    () => initialSaved?.activityLogs || createInitialActivityLogs()
  );
  const [settings, setSettings] = useState(() => ({
    ...INITIAL_SETTINGS,
    ...(initialSaved?.settings || {}),
  }));

  const [activePage, setActivePage] = useState('dashboard');
  const [selectedPlantId, setSelectedPlantId] = useState('tomato');
  const [backendStatus, setBackendStatus] = useState({ online: false, error: null });

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          plants,
          alerts: alerts.slice(0, 50),
          activityLogs: activityLogs.slice(0, 50),
          settings,
        })
      );
    } catch (err) {
      console.error('Failed to persist irrigation state to localStorage:', err);
    }
  }, [plants, alerts, activityLogs, settings]);

  // Periodically check if optional Express backend is reachable
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const res = await iotService.checkBackendHealth(settings.apiBaseUrl);
      if (mounted) {
        setBackendStatus({ online: res.online, error: null });
      }
    };
    check();
    const timer = setInterval(check, 15000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [settings.apiBaseUrl]);

  // Core simulation / polling tick
  useEffect(() => {
    if (!settings.simulationRunning || settings.refreshIntervalMs <= 0) {
      return undefined;
    }

    const interval = setInterval(async () => {
      if (settings.dataSourceMode === 'api') {
        try {
          const data = await iotService.getPlants(settings.apiBaseUrl);
          if (Array.isArray(data?.plants)) {
            setPlants((prev) =>
              data.plants.map((remote) => {
                const existing = prev.find((p) => p.id === remote.id);
                const timeLabel = new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                const prevHist = existing?.history || [];
                return {
                  ...existing,
                  ...remote,
                  image: existing?.image || `/images/${remote.id}.svg`,
                  history: [...prevHist.slice(-15), { time: timeLabel, moisture: remote.moisture }],
                };
              })
            );
            setBackendStatus({ online: true, error: null });
          }
        } catch (err) {
          setBackendStatus({
            online: false,
            error: 'Express API unreachable. Start server with "npm run server" or switch to Local Demo Mode.',
          });
        }
        return;
      }

      // Local Demo Simulation Mode
      setPlants((prevPlants) => {
        const collectedAlerts = [];
        const collectedLogs = [];
        let waterSavedAdd = 0;

        const nextPlants = prevPlants.map((plant) => {
          const stepped = stepSimulatedMoisture(plant);
          const evaluated = evaluatePlantHysteresis(stepped, settings.autoMode);
          collectedAlerts.push(...evaluated.newAlerts);
          collectedLogs.push(...evaluated.newLogs);
          waterSavedAdd += evaluated.waterSavedDelta;
          return evaluated.plant;
        });

        if (collectedAlerts.length > 0) {
          setAlerts((prev) => [...collectedAlerts, ...prev].slice(0, 50));
        }
        if (collectedLogs.length > 0) {
          setActivityLogs((prev) => [...collectedLogs, ...prev].slice(0, 50));
        }
        if (waterSavedAdd > 0) {
          setSettings((prev) => ({
            ...prev,
            estimatedWaterSavedLiters: Number(
              (prev.estimatedWaterSavedLiters + waterSavedAdd).toFixed(2)
            ),
          }));
        }

        return nextPlants;
      });
    }, settings.refreshIntervalMs);

    return () => clearInterval(interval);
  }, [
    settings.simulationRunning,
    settings.refreshIntervalMs,
    settings.autoMode,
    settings.dataSourceMode,
    settings.apiBaseUrl,
  ]);

  const navigateToPlant = useCallback((plantId) => {
    setSelectedPlantId(plantId);
    setActivePage('monitoring');
  }, []);

  const toggleAutoMode = useCallback(async () => {
    const nextAuto = !settings.autoMode;
    setSettings((prev) => ({ ...prev, autoMode: nextAuto }));

    const nowIso = new Date().toISOString();
    setActivityLogs((prev) => [
      {
        id: `log-mode-${Date.now()}`,
        plantId: 'system',
        plantName: 'System',
        event: nextAuto ? 'Automatic Mode Enabled' : 'Switched to Manual Mode',
        detail: nextAuto
          ? 'Hysteresis controller now manages pumps automatically.'
          : 'Pumps can now be toggled manually in Demo Mode.',
        mode: nextAuto ? 'auto' : 'manual',
        timestamp: nowIso,
      },
      ...prev,
    ]);

    if (nextAuto) {
      // Immediately evaluate hysteresis across all plants when Auto Mode turns ON
      setPlants((prevPlants) => {
        const collectedAlerts = [];
        const collectedLogs = [];
        const nextPlants = prevPlants.map((plant) => {
          const res = evaluatePlantHysteresis(plant, true);
          collectedAlerts.push(...res.newAlerts);
          collectedLogs.push(...res.newLogs);
          return res.plant;
        });
        if (collectedAlerts.length) {
          setAlerts((prev) => [...collectedAlerts, ...prev].slice(0, 50));
        }
        if (collectedLogs.length) {
          setActivityLogs((prev) => [...collectedLogs, ...prev].slice(0, 50));
        }
        return nextPlants;
      });
    }

    if (settings.dataSourceMode === 'api') {
      try {
        await iotService.sendIrrigationControl({ autoMode: nextAuto }, settings.apiBaseUrl);
      } catch (err) {
        console.warn('API autoMode sync failed:', err);
      }
    }
  }, [settings.autoMode, settings.dataSourceMode, settings.apiBaseUrl]);

  const toggleManualPump = useCallback(
    async (plantId) => {
      const targetPlant = plants.find((p) => p.id === plantId);
      if (!targetPlant) return;

      const nextPumpOn = !targetPlant.pumpOn;
      const nowIso = new Date().toISOString();

      // If user toggles a pump while auto mode is ON, switch to Manual Mode so auto doesn't immediately revert it
      if (settings.autoMode) {
        setSettings((prev) => ({ ...prev, autoMode: false }));
      }

      setPlants((prev) =>
        prev.map((p) =>
          p.id === plantId
            ? {
                ...p,
                pumpOn: nextPumpOn,
                lastIrrigated: nextPumpOn ? p.lastIrrigated : nowIso,
                cyclesToday: !nextPumpOn ? (p.cyclesToday || 0) + 1 : p.cyclesToday,
              }
            : p
        )
      );

      setActivityLogs((prev) => [
        {
          id: `log-manual-${Date.now()}-${plantId}`,
          plantId,
          plantName: targetPlant.name,
          event: nextPumpOn ? 'Irrigation Started (Manual Demo)' : 'Irrigation Stopped (Manual Demo)',
          detail: `Simulated pump manually switched ${nextPumpOn ? 'ON' : 'OFF'} at ${targetPlant.moisture}% moisture.`,
          mode: 'manual',
          timestamp: nowIso,
        },
        ...prev,
      ]);

      setAlerts((prev) => [
        {
          id: `alert-manual-${Date.now()}-${plantId}`,
          plantId,
          plantName: targetPlant.name,
          alertType: nextPumpOn ? 'Manual Irrigation Started' : 'Manual Irrigation Stopped',
          message: `${targetPlant.name}: Demo pump manually turned ${nextPumpOn ? 'ON' : 'OFF'}.`,
          severity: nextPumpOn ? 'info' : 'success',
          status: nextPumpOn ? 'Active' : 'Resolved',
          read: false,
          timestamp: nowIso,
        },
        ...prev,
      ]);

      if (settings.dataSourceMode === 'api') {
        try {
          await iotService.sendIrrigationControl(
            { plantId, pumpOn: nextPumpOn, autoMode: false },
            settings.apiBaseUrl
          );
        } catch (err) {
          console.warn('API manual pump sync failed:', err);
        }
      }
    },
    [plants, settings.autoMode, settings.dataSourceMode, settings.apiBaseUrl]
  );

  const setSimulatedMoisture = useCallback(
    async (plantId, rawMoisture) => {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(rawMoisture))));
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      setPlants((prev) => {
        const collectedAlerts = [];
        const collectedLogs = [];
        let waterSavedAdd = 0;

        const next = prev.map((p) => {
          if (p.id !== plantId) return p;
          const updated = {
            ...p,
            moisture: clamped,
            history: [...(p.history || []).slice(-15), { time: timeLabel, moisture: clamped }],
          };
          const res = evaluatePlantHysteresis(updated, settings.autoMode);
          collectedAlerts.push(...res.newAlerts);
          collectedLogs.push(...res.newLogs);
          waterSavedAdd += res.waterSavedDelta;
          return res.plant;
        });

        if (collectedAlerts.length) {
          setAlerts((a) => [...collectedAlerts, ...a].slice(0, 50));
        }
        if (collectedLogs.length) {
          setActivityLogs((l) => [...collectedLogs, ...l].slice(0, 50));
        }
        if (waterSavedAdd > 0) {
          setSettings((s) => ({
            ...s,
            estimatedWaterSavedLiters: Number((s.estimatedWaterSavedLiters + waterSavedAdd).toFixed(2)),
          }));
        }
        return next;
      });

      if (settings.dataSourceMode === 'api') {
        try {
          await iotService.postPlantMoisture(plantId, clamped, settings.apiBaseUrl);
        } catch (err) {
          console.warn('API moisture update failed:', err);
        }
      }
    },
    [settings.autoMode, settings.dataSourceMode, settings.apiBaseUrl]
  );

  const updatePlantConfig = useCallback(
    async (plantId, updates) => {
      setPlants((prev) => {
        const collectedAlerts = [];
        const collectedLogs = [];

        const next = prev.map((p) => {
          if (p.id !== plantId) return p;
          const minThreshold =
            typeof updates.minThreshold === 'number'
              ? Math.max(5, Math.min(85, Math.round(updates.minThreshold)))
              : p.minThreshold;
          const rawTarget =
            typeof updates.targetMoisture === 'number'
              ? Math.round(updates.targetMoisture)
              : p.targetMoisture;
          // Enforce hysteresis gap of at least 5%
          const targetMoisture = Math.min(95, Math.max(minThreshold + 5, rawTarget));
          const name = typeof updates.name === 'string' && updates.name.trim() ? updates.name.trim() : p.name;

          const updated = { ...p, name, minThreshold, targetMoisture };
          const res = evaluatePlantHysteresis(updated, settings.autoMode);
          collectedAlerts.push(...res.newAlerts);
          collectedLogs.push(...res.newLogs);
          return res.plant;
        });

        if (collectedAlerts.length) {
          setAlerts((a) => [...collectedAlerts, ...a].slice(0, 50));
        }
        if (collectedLogs.length) {
          setActivityLogs((l) => [...collectedLogs, ...l].slice(0, 50));
        }
        return next;
      });

      if (settings.dataSourceMode === 'api') {
        try {
          await iotService.sendIrrigationControl({ plantId, ...updates }, settings.apiBaseUrl);
        } catch (err) {
          console.warn('API config sync failed:', err);
        }
      }
    },
    [settings.autoMode, settings.dataSourceMode, settings.apiBaseUrl]
  );

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const markAlertRead = useCallback((alertId) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, read: true } : a)));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const resetDemoData = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    setPlants(createInitialPlants());
    setAlerts(createInitialAlerts());
    setActivityLogs(createInitialActivityLogs());
    setSettings(INITIAL_SETTINGS);
    setSelectedPlantId('tomato');

    if (settings.dataSourceMode === 'api' || backendStatus.online) {
      try {
        await iotService.resetBackendDemo(settings.apiBaseUrl);
      } catch {
        // Ignore if Express backend isn't running
      }
    }
  }, [settings.dataSourceMode, settings.apiBaseUrl, backendStatus.online]);

  const unreadAlertsCount = alerts.filter((a) => !a.read).length;

  return (
    <IrrigationContext.Provider
      value={{
        plants,
        alerts,
        activityLogs,
        settings,
        activePage,
        setActivePage,
        selectedPlantId,
        setSelectedPlantId,
        navigateToPlant,
        backendStatus,
        unreadAlertsCount,
        toggleAutoMode,
        toggleManualPump,
        setSimulatedMoisture,
        updatePlantConfig,
        updateSettings,
        markAlertRead,
        markAllAlertsRead,
        resetDemoData,
      }}
    >
      {children}
    </IrrigationContext.Provider>
  );
}

export function useIrrigation() {
  const ctx = useContext(IrrigationContext);
  if (!ctx) {
    throw new Error('useIrrigation must be used inside IrrigationProvider');
  }
  return ctx;
}
