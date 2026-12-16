/**
 * Core Irrigation & Moisture Classification Engine
 *
 * Implements hysteresis-based pump control independently for each plant
 * to avoid rapid ON/OFF relay chattering around a single moisture setpoint.
 */

/**
 * Classifies a plant's moisture reading into one of four visual bands:
 * - Red (Very Dry): < 28% (critically dry)
 * - Yellow (Low Moisture): >= 28% and < minThreshold
 * - Green (Healthy): >= minThreshold and <= max(70, targetMoisture + 8)
 * - Blue (High / Moist): > max(70, targetMoisture + 8)
 */
export function getMoistureStatus(moisture, minThreshold, targetMoisture) {
  const highCutoff = Math.max(70, targetMoisture + 8);

  if (moisture < 28) {
    return {
      key: 'very_dry',
      label: 'Dry',
      detailedLabel: 'Very Dry',
      colorHex: '#ef4444',
      textClass: 'text-red-700',
      bgClass: 'bg-red-50',
      borderClass: 'border-red-200',
      barClass: 'bg-gradient-to-r from-red-600 to-rose-500',
      dotClass: 'bg-red-500',
    };
  }

  if (moisture < minThreshold) {
    return {
      key: 'low',
      label: 'Dry',
      detailedLabel: 'Low Moisture',
      colorHex: '#f59e0b',
      textClass: 'text-amber-700',
      bgClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
      barClass: 'bg-gradient-to-r from-amber-500 to-yellow-400',
      dotClass: 'bg-amber-500',
    };
  }

  if (moisture <= highCutoff) {
    return {
      key: 'healthy',
      label: 'Healthy',
      detailedLabel: 'Healthy Range',
      colorHex: '#10b981',
      textClass: 'text-emerald-700',
      bgClass: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
      barClass: 'bg-gradient-to-r from-emerald-600 to-green-400',
      dotClass: 'bg-emerald-500',
    };
  }

  return {
    key: 'high',
    label: 'Moist',
    detailedLabel: 'High Moisture',
    colorHex: '#3b82f6',
    textClass: 'text-blue-700',
    bgClass: 'bg-blue-50',
    borderClass: 'border-blue-200',
    barClass: 'bg-gradient-to-r from-blue-600 to-sky-400',
    dotClass: 'bg-blue-500',
  };
}

/**
 * Evaluates a single plant using hysteresis control:
 *
 * 1. If moisture < minThreshold and pump is OFF -> Turn Pump ON, emit Low Moisture alert & Irrigation Started log.
 * 2. If moisture >= targetMoisture and pump is ON -> Turn Pump OFF, update lastIrrigated, increment cycle count & Irrigation Completed log.
 * 3. If minThreshold <= moisture < targetMoisture -> Keep current pump state (hysteresis deadband).
 *
 * @param {object} plant - Current plant object
 * @param {boolean} autoMode - Whether automatic irrigation is enabled
 * @returns {{ plant: object, newAlerts: array, newLogs: array, waterSavedDelta: number }}
 */
export function evaluatePlantHysteresis(plant, autoMode) {
  if (!autoMode) {
    return { plant, newAlerts: [], newLogs: [], waterSavedDelta: 0 };
  }

  const nowIso = new Date().toISOString();
  const newAlerts = [];
  const newLogs = [];
  let waterSavedDelta = 0;
  let updated = { ...plant };

  // Condition 1: Soil fell below minimum threshold -> Start pump
  if (!updated.pumpOn && updated.moisture < updated.minThreshold) {
    updated.pumpOn = true;

    newAlerts.push({
      id: `alert-${Date.now()}-${updated.id}-low`,
      plantId: updated.id,
      plantName: updated.name,
      alertType: 'Low Moisture Detected',
      message: `${updated.name}: Low soil moisture detected (${updated.moisture}% < ${updated.minThreshold}% min).`,
      severity: 'critical',
      status: 'Active',
      read: false,
      timestamp: nowIso,
    });

    newLogs.push({
      id: `log-${Date.now()}-${updated.id}-start`,
      plantId: updated.id,
      plantName: updated.name,
      event: 'Irrigation Started',
      detail: `Moisture dropped to ${updated.moisture}% (below ${updated.minThreshold}% threshold). Pump ON (Demo).`,
      mode: 'auto',
      timestamp: nowIso,
    });
  }
  // Condition 2: Soil reached target moisture -> Stop pump
  else if (updated.pumpOn && updated.moisture >= updated.targetMoisture) {
    updated.pumpOn = false;
    updated.lastIrrigated = nowIso;
    updated.cyclesToday = (updated.cyclesToday || 0) + 1;
    updated.estimatedWaterLiters = Number(((updated.estimatedWaterLiters || 0) + 0.45).toFixed(2));
    waterSavedDelta = 0.25; // Hysteresis avoids unnecessary partial cycles

    newAlerts.push({
      id: `alert-${Date.now()}-${updated.id}-done`,
      plantId: updated.id,
      plantName: updated.name,
      alertType: 'Irrigation Completed',
      message: `${updated.name}: Target moisture (${updated.targetMoisture}%) reached. Pump turned OFF.`,
      severity: 'success',
      status: 'Resolved',
      read: false,
      timestamp: nowIso,
    });

    newLogs.push({
      id: `log-${Date.now()}-${updated.id}-stop`,
      plantId: updated.id,
      plantName: updated.name,
      event: 'Irrigation Completed',
      detail: `Moisture reached ${updated.moisture}% (target ${updated.targetMoisture}%). Pump OFF (Demo).`,
      mode: 'auto',
      timestamp: nowIso,
    });
  }

  return { plant: updated, newAlerts, newLogs, waterSavedDelta };
}

/**
 * Advances the simulated soil moisture for a single tick in Demo Mode.
 * - If pumpOn is true: moisture rises smoothly (+3% to +5% per tick) up to 96%.
 * - If pumpOn is false: moisture evaporates slowly (-1% to -2% per tick, slower for succulents like Aloe Vera).
 */
export function stepSimulatedMoisture(plant) {
  const isSucculent = plant.id === 'aloe-vera' || plant.minThreshold <= 32;
  let nextMoisture = plant.moisture;

  if (plant.pumpOn) {
    const gain = Math.floor(Math.random() * 3) + 3; // +3 to +5%
    nextMoisture = Math.min(96, plant.moisture + gain);
  } else {
    const dropChance = isSucculent ? 0.35 : 0.7;
    const loss = Math.random() < dropChance ? (Math.random() < 0.25 ? 2 : 1) : 0;
    nextMoisture = Math.max(10, plant.moisture - loss);
  }

  const timeLabel = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const nextHistory = [
    ...(plant.history || []).slice(-15),
    { time: timeLabel, moisture: nextMoisture },
  ];

  return {
    ...plant,
    moisture: nextMoisture,
    history: nextHistory,
  };
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Never';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
