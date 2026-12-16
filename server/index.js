import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

/**
 * Initial demonstration dataset.
 * In a production ESP32 setup, moisture values arrive via POST /api/plants/:id/moisture
 * from capacitive soil moisture sensors connected to ESP32 ADC pins.
 */
function createInitialState() {
  return {
    mode: 'DEMO_MODE',
    autoMode: true,
    plants: [
      {
        id: 'tomato',
        name: 'Tomato',
        species: 'Solanum lycopersicum',
        zone: 'Zone A · Raised Bed',
        moisture: 25,
        minThreshold: 40,
        targetMoisture: 60,
        pumpOn: true,
        lastIrrigated: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        cyclesToday: 2,
        estimatedWaterLiters: 2.4,
        sensorPin: 'GPIO34',
        relayPin: 'GPIO26',
      },
      {
        id: 'aloe-vera',
        name: 'Aloe Vera',
        species: 'Aloe barbadensis',
        zone: 'Zone B · Succulent Shelf',
        moisture: 65,
        minThreshold: 30,
        targetMoisture: 55,
        pumpOn: false,
        lastIrrigated: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        cyclesToday: 0,
        estimatedWaterLiters: 0.4,
        sensorPin: 'GPIO35',
        relayPin: 'GPIO27',
      },
      {
        id: 'money-plant',
        name: 'Money Plant',
        species: 'Epipremnum aureum',
        zone: 'Zone C · Indoor Trellis',
        moisture: 30,
        minThreshold: 40,
        targetMoisture: 58,
        pumpOn: true,
        lastIrrigated: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        cyclesToday: 1,
        estimatedWaterLiters: 1.5,
        sensorPin: 'GPIO32',
        relayPin: 'GPIO14',
      },
      {
        id: 'rose',
        name: 'Rose',
        species: 'Rosa chinensis',
        zone: 'Zone D · Patio Planter',
        moisture: 75,
        minThreshold: 45,
        targetMoisture: 65,
        pumpOn: false,
        lastIrrigated: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        cyclesToday: 1,
        estimatedWaterLiters: 1.9,
        sensorPin: 'GPIO33',
        relayPin: 'GPIO12',
      },
    ],
    logs: [
      {
        id: 'log-1',
        plantId: 'tomato',
        plantName: 'Tomato',
        event: 'Irrigation Started',
        detail: 'Moisture dropped to 25% (below 40% minimum threshold).',
        timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        mode: 'auto',
      },
      {
        id: 'log-2',
        plantId: 'money-plant',
        plantName: 'Money Plant',
        event: 'Irrigation Started',
        detail: 'Moisture dropped to 30% (below 40% minimum threshold).',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        mode: 'auto',
      },
    ],
  };
}

let state = createInitialState();

/**
 * Hysteresis-based automatic pump evaluation.
 * Prevents rapid relay chattering around a single moisture threshold:
 * - Turn ON when moisture < minThreshold
 * - Turn OFF when moisture >= targetMoisture
 * - Hold current state while moisture is between minThreshold and targetMoisture
 */
function evaluateHysteresis(plant) {
  if (!state.autoMode) {
    return { changed: false, event: null };
  }

  if (!plant.pumpOn && plant.moisture < plant.minThreshold) {
    plant.pumpOn = true;
    const event = 'Irrigation Started';
    state.logs.unshift({
      id: `log-${Date.now()}`,
      plantId: plant.id,
      plantName: plant.name,
      event,
      detail: `Moisture (${plant.moisture}%) fell below ${plant.minThreshold}% minimum.`,
      timestamp: new Date().toISOString(),
      mode: 'auto',
    });
    return { changed: true, event };
  }

  if (plant.pumpOn && plant.moisture >= plant.targetMoisture) {
    plant.pumpOn = false;
    plant.lastIrrigated = new Date().toISOString();
    plant.cyclesToday += 1;
    plant.estimatedWaterLiters = Number((plant.estimatedWaterLiters + 0.6).toFixed(2));
    const event = 'Irrigation Completed';
    state.logs.unshift({
      id: `log-${Date.now()}`,
      plantId: plant.id,
      plantName: plant.name,
      event,
      detail: `Moisture reached ${plant.moisture}% (target ${plant.targetMoisture}%).`,
      timestamp: new Date().toISOString(),
      mode: 'auto',
    });
    return { changed: true, event };
  }

  return { changed: false, event: null };
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: state.mode,
    timestamp: new Date().toISOString(),
  });
});

// GET /api/plants - Fetch all monitored plants
app.get('/api/plants', (req, res) => {
  res.json({
    mode: state.mode,
    autoMode: state.autoMode,
    plants: state.plants,
    updatedAt: new Date().toISOString(),
  });
});

// GET /api/plants/:id - Fetch a single plant by ID
app.get('/api/plants/:id', (req, res) => {
  const plant = state.plants.find((p) => p.id === req.params.id);
  if (!plant) {
    return res.status(404).json({ error: 'Plant not found' });
  }
  res.json({ mode: state.mode, plant });
});

/**
 * POST /api/plants/:id/moisture
 * Endpoint for ESP32 devices (or demo simulator) to push a soil moisture reading.
 * Body: { moisture: number (0-100) }
 * Returns updated plant state including hysteresis pump command.
 */
app.post('/api/plants/:id/moisture', (req, res) => {
  const plant = state.plants.find((p) => p.id === req.params.id);
  if (!plant) {
    return res.status(404).json({ error: 'Plant not found' });
  }

  const rawMoisture = Number(req.body?.moisture);
  if (Number.isNaN(rawMoisture) || rawMoisture < 0 || rawMoisture > 100) {
    return res.status(400).json({ error: 'Moisture must be a number between 0 and 100' });
  }

  plant.moisture = Math.round(rawMoisture);
  const evaluation = evaluateHysteresis(plant);

  res.json({
    mode: state.mode,
    plant,
    hysteresis: evaluation,
    command: {
      relayPin: plant.relayPin,
      pumpOn: plant.pumpOn,
    },
  });
});

// GET /api/irrigation/status - Fetch overall irrigation status & logs
app.get('/api/irrigation/status', (req, res) => {
  res.json({
    mode: state.mode,
    autoMode: state.autoMode,
    activePumps: state.plants.filter((p) => p.pumpOn).map((p) => p.id),
    plants: state.plants.map((p) => ({
      id: p.id,
      name: p.name,
      moisture: p.moisture,
      minThreshold: p.minThreshold,
      targetMoisture: p.targetMoisture,
      pumpOn: p.pumpOn,
      relayPin: p.relayPin,
    })),
    recentLogs: state.logs.slice(0, 20),
  });
});

/**
 * POST /api/irrigation/control
 * Control automatic mode, manual pump switching, or plant threshold configs.
 * Body options:
 * - { autoMode: boolean }
 * - { plantId: string, pumpOn: boolean }
 * - { plantId: string, name?: string, minThreshold?: number, targetMoisture?: number }
 */
app.post('/api/irrigation/control', (req, res) => {
  const { autoMode, plantId, pumpOn, name, minThreshold, targetMoisture } = req.body || {};

  if (typeof autoMode === 'boolean') {
    state.autoMode = autoMode;
    if (autoMode) {
      state.plants.forEach((p) => evaluateHysteresis(p));
    }
  }

  if (plantId) {
    const plant = state.plants.find((p) => p.id === plantId);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    if (typeof name === 'string' && name.trim()) {
      plant.name = name.trim();
    }
    if (typeof minThreshold === 'number' && minThreshold >= 5 && minThreshold <= 90) {
      plant.minThreshold = Math.round(minThreshold);
    }
    if (typeof targetMoisture === 'number' && targetMoisture >= 10 && targetMoisture <= 95) {
      plant.targetMoisture = Math.max(plant.minThreshold + 5, Math.round(targetMoisture));
    }

    if (typeof pumpOn === 'boolean') {
      plant.pumpOn = pumpOn;
      if (!pumpOn) {
        plant.lastIrrigated = new Date().toISOString();
      }
      state.logs.unshift({
        id: `log-${Date.now()}`,
        plantId: plant.id,
        plantName: plant.name,
        event: pumpOn ? 'Irrigation Started (Manual Demo)' : 'Irrigation Stopped (Manual Demo)',
        detail: `Manual pump override set to ${pumpOn ? 'ON' : 'OFF'} at ${plant.moisture}% moisture.`,
        timestamp: new Date().toISOString(),
        mode: 'manual',
      });
    } else if (state.autoMode) {
      evaluateHysteresis(plant);
    }
  }

  res.json({
    mode: state.mode,
    autoMode: state.autoMode,
    plants: state.plants,
    recentLogs: state.logs.slice(0, 20),
  });
});

// POST /api/demo/reset - Reset demo data to initial state
app.post('/api/demo/reset', (req, res) => {
  state = createInitialState();
  res.json({
    message: 'Demo data reset to defaults',
    ...state,
  });
});

app.listen(PORT, () => {
  console.log(`[Smart Irrigation API] Running in DEMO_MODE on http://localhost:${PORT}`);
});
