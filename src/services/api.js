const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
};

export const getPlantState = () => request('/plant/state');

export const setBackendSimulation = (enabled) =>
  request('/plant/simulation', {
    method: 'POST',
    body: JSON.stringify({ enabled }),
  });

export const triggerBackendAlarm = (alarm) =>
  request('/alerts', {
    method: 'POST',
    body: JSON.stringify(alarm),
  });

export const resolveBackendAlarm = (alarmId) =>
  request(`/alerts/${alarmId}/resolve`, {
    method: 'PATCH',
  });
