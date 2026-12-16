/**
 * Initial demonstration dataset for the Smart Irrigation System.
 * IMPORTANT: All values are simulated demonstration data and are clearly
 * marked as DEMO MODE in the UI. They can be edited in Settings / Control
 * or replaced by real ESP32 sensor feeds via iotService.js.
 */

export const STORAGE_KEY = 'agropulse_smart_irrigation_v1';

export const INITIAL_SETTINGS = {
  autoMode: true,
  simulationRunning: true,
  refreshIntervalMs: 4000,
  dataSourceMode: 'demo', // 'demo' (local simulated) | 'api' (Express ESP32 API)
  apiBaseUrl: 'http://localhost:3001/api',
  estimatedWaterSavedLiters: 14.8,
};

export function createInitialPlants() {
  const now = Date.now();
  return [
    {
      id: 'tomato',
      name: 'Tomato',
      species: 'Solanum lycopersicum',
      zone: 'Zone A · Raised Bed',
      image: '/images/tomato.svg',
      moisture: 25,
      minThreshold: 40,
      targetMoisture: 60,
      pumpOn: true,
      lastIrrigated: new Date(now - 12 * 60 * 1000).toISOString(),
      cyclesToday: 2,
      estimatedWaterLiters: 2.4,
      sensorPin: 'GPIO34',
      relayPin: 'GPIO26',
      history: [
        { time: '09:00', moisture: 46 },
        { time: '10:00', moisture: 41 },
        { time: '11:00', moisture: 37 },
        { time: '12:00', moisture: 33 },
        { time: '13:00', moisture: 29 },
        { time: '14:00', moisture: 25 },
      ],
    },
    {
      id: 'aloe-vera',
      name: 'Aloe Vera',
      species: 'Aloe barbadensis',
      zone: 'Zone B · Succulent Shelf',
      image: '/images/aloe-vera.svg',
      moisture: 65,
      minThreshold: 30,
      targetMoisture: 55,
      pumpOn: false,
      lastIrrigated: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
      cyclesToday: 0,
      estimatedWaterLiters: 0.4,
      sensorPin: 'GPIO35',
      relayPin: 'GPIO27',
      history: [
        { time: '09:00', moisture: 69 },
        { time: '10:00', moisture: 68 },
        { time: '11:00', moisture: 67 },
        { time: '12:00', moisture: 66 },
        { time: '13:00', moisture: 66 },
        { time: '14:00', moisture: 65 },
      ],
    },
    {
      id: 'money-plant',
      name: 'Money Plant',
      species: 'Epipremnum aureum',
      zone: 'Zone C · Indoor Trellis',
      image: '/images/money-plant.svg',
      moisture: 30,
      minThreshold: 40,
      targetMoisture: 58,
      pumpOn: true,
      lastIrrigated: new Date(now - 5 * 60 * 1000).toISOString(),
      cyclesToday: 1,
      estimatedWaterLiters: 1.5,
      sensorPin: 'GPIO32',
      relayPin: 'GPIO14',
      history: [
        { time: '09:00', moisture: 48 },
        { time: '10:00', moisture: 44 },
        { time: '11:00', moisture: 40 },
        { time: '12:00', moisture: 36 },
        { time: '13:00', moisture: 33 },
        { time: '14:00', moisture: 30 },
      ],
    },
    {
      id: 'rose',
      name: 'Rose',
      species: 'Rosa chinensis',
      zone: 'Zone D · Patio Planter',
      image: '/images/rose.svg',
      moisture: 75,
      minThreshold: 45,
      targetMoisture: 65,
      pumpOn: false,
      lastIrrigated: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
      cyclesToday: 1,
      estimatedWaterLiters: 1.9,
      sensorPin: 'GPIO33',
      relayPin: 'GPIO12',
      history: [
        { time: '09:00', moisture: 52 },
        { time: '10:00', moisture: 66 },
        { time: '11:00', moisture: 78 },
        { time: '12:00', moisture: 77 },
        { time: '13:00', moisture: 76 },
        { time: '14:00', moisture: 75 },
      ],
    },
  ];
}

export function createInitialAlerts() {
  const now = Date.now();
  return [
    {
      id: 'alert-1',
      plantId: 'tomato',
      plantName: 'Tomato',
      alertType: 'Low Moisture Detected',
      message: 'Tomato: Low soil moisture detected (25% < 40% threshold).',
      severity: 'critical',
      status: 'Active',
      read: false,
      timestamp: new Date(now - 12 * 60 * 1000).toISOString(),
    },
    {
      id: 'alert-2',
      plantId: 'money-plant',
      plantName: 'Money Plant',
      alertType: 'Irrigation Started',
      message: 'Money Plant: Irrigation started automatically (30% moisture).',
      severity: 'warning',
      status: 'Active',
      read: false,
      timestamp: new Date(now - 5 * 60 * 1000).toISOString(),
    },
    {
      id: 'alert-3',
      plantId: 'rose',
      plantName: 'Rose',
      alertType: 'Moisture Sufficient',
      message: 'Rose: Moisture level is sufficient (75%).',
      severity: 'info',
      status: 'Resolved',
      read: true,
      timestamp: new Date(now - 45 * 60 * 1000).toISOString(),
    },
    {
      id: 'alert-4',
      plantId: 'aloe-vera',
      plantName: 'Aloe Vera',
      alertType: 'Healthy Moisture',
      message: 'Aloe Vera: Plant moisture is healthy (65%).',
      severity: 'success',
      status: 'Resolved',
      read: true,
      timestamp: new Date(now - 90 * 60 * 1000).toISOString(),
    },
  ];
}

export function createInitialActivityLogs() {
  const now = Date.now();
  return [
    {
      id: 'act-1',
      plantId: 'money-plant',
      plantName: 'Money Plant',
      event: 'Irrigation Started',
      detail: 'Auto hysteresis turned Pump ON at 30% (below 40% minimum).',
      mode: 'auto',
      timestamp: new Date(now - 5 * 60 * 1000).toISOString(),
    },
    {
      id: 'act-2',
      plantId: 'tomato',
      plantName: 'Tomato',
      event: 'Irrigation Started',
      detail: 'Auto hysteresis turned Pump ON at 25% (below 40% minimum).',
      mode: 'auto',
      timestamp: new Date(now - 12 * 60 * 1000).toISOString(),
    },
    {
      id: 'act-3',
      plantId: 'rose',
      plantName: 'Rose',
      event: 'Irrigation Completed',
      detail: 'Target moisture reached; Pump turned OFF automatically.',
      mode: 'auto',
      timestamp: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'act-4',
      plantId: 'aloe-vera',
      plantName: 'Aloe Vera',
      event: 'Irrigation Completed',
      detail: 'Moisture stabilized within healthy succulent range.',
      mode: 'auto',
      timestamp: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

// Simulated weekly overview dataset for Analytics & History
export const SIMULATED_WEEKLY_DATA = [
  { day: 'Mon', tomato: 44, aloeVera: 62, moneyPlant: 48, rose: 64, waterLiters: 4.2, cycles: 3 },
  { day: 'Tue', tomato: 39, aloeVera: 60, moneyPlant: 43, rose: 61, waterLiters: 5.1, cycles: 4 },
  { day: 'Wed', tomato: 56, aloeVera: 58, moneyPlant: 55, rose: 68, waterLiters: 6.4, cycles: 5 },
  { day: 'Thu', tomato: 48, aloeVera: 66, moneyPlant: 50, rose: 65, waterLiters: 3.8, cycles: 3 },
  { day: 'Fri', tomato: 42, aloeVera: 64, moneyPlant: 41, rose: 62, waterLiters: 4.9, cycles: 4 },
  { day: 'Sat', tomato: 54, aloeVera: 65, moneyPlant: 56, rose: 71, waterLiters: 5.6, cycles: 4 },
  { day: 'Sun', tomato: 25, aloeVera: 65, moneyPlant: 30, rose: 75, waterLiters: 6.2, cycles: 4 },
];
