/**
 * IoT Data Service Layer (ESP32-Ready Abstraction)
 *
 * Isolates frontend state from how sensor readings and pump commands are transported.
 * Currently defaults to DEMO MODE (local simulation + localStorage).
 * When an Express backend / ESP32 gateway is running on http://localhost:3001,
 * users can switch to API mode or push live readings via:
 *   GET  /api/plants
 *   GET  /api/plants/:id
 *   POST /api/plants/:id/moisture
 *   GET  /api/irrigation/status
 *   POST /api/irrigation/control
 */

const DEFAULT_API_BASE = '/api';

async function safeFetch(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json();
}

export const iotService = {
  async checkBackendHealth(baseUrl = DEFAULT_API_BASE) {
    try {
      const data = await safeFetch(`${baseUrl}/health`);
      return { online: data?.status === 'ok', data };
    } catch {
      return { online: false, data: null };
    }
  },

  async getPlants(baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/plants`);
  },

  async getPlantById(plantId, baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/plants/${encodeURIComponent(plantId)}`);
  },

  async postPlantMoisture(plantId, moisture, baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/plants/${encodeURIComponent(plantId)}/moisture`, {
      method: 'POST',
      body: JSON.stringify({ moisture }),
    });
  },

  async getIrrigationStatus(baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/irrigation/status`);
  },

  async sendIrrigationControl(payload, baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/irrigation/control`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async resetBackendDemo(baseUrl = DEFAULT_API_BASE) {
    return safeFetch(`${baseUrl}/demo/reset`, { method: 'POST' });
  },
};
