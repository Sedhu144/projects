import mongoose from 'mongoose';
import { defaultGoldenMetrics, defaultStages } from '../data/defaultPlantState.js';
import { Alarm } from '../models/Alarm.js';
import { Snapshot } from '../models/Snapshot.js';

const clone = (value) => JSON.parse(JSON.stringify(value));

let ioServer = null;
let simulationEnabled = false;
let intervalId = null;

const state = {
  stages: clone(defaultStages),
  goldenMetrics: { ...defaultGoldenMetrics },
  activeAlarms: [],
  history: [],
};

const saveSnapshot = async () => {
  if (mongoose.connection.readyState !== 1) return;

  await Snapshot.create({
    stages: state.stages,
    goldenMetrics: state.goldenMetrics,
    alarms: state.activeAlarms,
  });
};

const snapshot = () => ({
  timestamp: new Date().toLocaleTimeString(),
  stages: clone(state.stages),
  goldenMetrics: { ...state.goldenMetrics },
  alarms: clone(state.activeAlarms),
});

const pushHistory = async () => {
  state.history.push(snapshot());
  if (state.history.length > 60) state.history.shift();
  await saveSnapshot();
};

const emitState = () => {
  ioServer?.emit('plant:state', {
    ...snapshot(),
    history: state.history,
    simulationMode: simulationEnabled,
  });
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const updateMetrics = () => {
  const intake = state.stages.Intake.metrics;
  const dosing = state.stages.Dosing.metrics;
  const filtration = state.stages.Filtration.metrics;
  const distribution = state.stages.Distribution.metrics;

  intake.flow = clamp(intake.flow + (Math.random() - 0.45) * 24, 900, 1500);
  intake.level = clamp(intake.level + (Math.random() - 0.48) * 2.2, 10, 96);
  intake.pumpEfficiency = clamp(intake.pumpEfficiency + (Math.random() - 0.5) * 1.2, 65, 99);
  dosing.ph = clamp(dosing.ph + (Math.random() - 0.5) * 0.08, 6.4, 8.2);
  filtration.pressure = clamp(filtration.pressure + (Math.random() - 0.45) * 0.04, 0.25, 1.2);
  distribution.pressure = clamp(distribution.pressure + (Math.random() - 0.5) * 0.18, 3.8, 7.2);
  distribution.reservoirLevel = clamp(distribution.reservoirLevel + (Math.random() - 0.5) * 1.5, 35, 96);
  distribution.dailyTotal = clamp(distribution.dailyTotal + Math.random() * 0.03, 0, 4);

  state.goldenMetrics.chlorine = clamp(state.goldenMetrics.chlorine + (Math.random() - 0.5) * 0.018, 0.12, 0.55);
  state.goldenMetrics.turbidity = clamp(state.goldenMetrics.turbidity + (Math.random() - 0.45) * 0.012, 0.05, 0.42);
};

const buildAutomaticAlerts = () => {
  // Automatic background alerts disabled to prevent unexpected popups during demo.
  // Faults can still be triggered manually from the dashboard.
  return [];
};

const upsertAlarm = async (alarm) => {
  const nextAlarm = {
    ...alarm,
    timestamp: new Date(),
  };

  // If alarm exists, remove it first to ensure it moves to the end (latest) of the stack
  state.activeAlarms = state.activeAlarms.filter(a => a.id !== nextAlarm.id);
  state.activeAlarms.push(nextAlarm);

  // Update stage status if it's a major alert (CRITICAL or WARNING)
  if ((nextAlarm.severity === 'CRITICAL' || nextAlarm.severity === 'WARNING') && 
      nextAlarm.stage && state.stages[nextAlarm.stage]) {
    state.stages[nextAlarm.stage].status = 'Fault';
  }

  if (mongoose.connection.readyState === 1) {
    await Alarm.create({
      alarmId: nextAlarm.id,
      title: nextAlarm.title,
      message: nextAlarm.message,
      severity: nextAlarm.severity,
      stage: nextAlarm.stage,
      actionText: nextAlarm.actionText,
      actionIcon: nextAlarm.actionIcon,
    });
  }

  return nextAlarm;
};

const tick = async () => {
  updateMetrics();

  // Random System Logs/Notifications (5% chance per tick)
  if (Math.random() < 0.05) {
    const logs = [
        { id: 'log_pwr', title: 'Power Grid Sync', message: 'Plant synchronized with renewable energy sector. Stability optimal.', severity: 'INFO' },
        { id: 'log_maint', title: 'Routine Check', message: 'Intake sensor calibration completed successfully.', severity: 'INFO' },
        { id: 'log_perf', title: 'Performance Peak', message: 'Filtration efficiency at 99.8%. No backwash required.', severity: 'INFO' },
        { id: 'log_env', title: 'Environmental Log', message: 'Discharge water quality verified against ISO standards.', severity: 'INFO' }
    ];
    const log = logs[Math.floor(Math.random() * logs.length)];
    await upsertAlarm(log);
  }

  for (const alarm of buildAutomaticAlerts()) {
    await upsertAlarm(alarm);
  }

  await pushHistory();
  emitState();
};

export const initializePlantRealtime = (io) => {
  ioServer = io;
  state.history = [...Array(20)].map((_, i) => {
    const item = snapshot();
    item.timestamp = new Date(Date.now() - (20 - i) * 2000).toLocaleTimeString();
    return item;
  });

  io.on('connection', (socket) => {
    socket.emit('plant:state', {
      ...snapshot(),
      history: state.history,
      simulationMode: simulationEnabled,
    });
  });
};

export const getPlantState = () => ({
  ...snapshot(),
  history: state.history,
  simulationMode: simulationEnabled,
});

export const setSimulation = (enabled) => {
  simulationEnabled = Boolean(enabled);

  if (simulationEnabled && !intervalId) {
    intervalId = setInterval(() => {
      tick().catch((error) => console.error(error));
    }, 2000);
  }

  if (!simulationEnabled && intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  emitState();
  return getPlantState();
};

export const triggerAlarm = async (alarm) => {
  const savedAlarm = await upsertAlarm(alarm);
  await pushHistory();
  emitState();
  return savedAlarm;
};

export const resolveAlarm = async (alarmId) => {
  state.activeAlarms = state.activeAlarms.filter((alarm) => alarm.id !== alarmId);

  Object.keys(state.stages).forEach((stageName) => {
    // Check if there are ANY active Critical or Warning alarms for this stage
    const hasMajorAlarm = state.activeAlarms.some(
      (alarm) => alarm.stage === stageName && (alarm.severity === 'CRITICAL' || alarm.severity === 'WARNING')
    );

    if (!hasMajorAlarm && state.stages[stageName].status === 'Fault') {
      state.stages[stageName].status = 'Running';
    }
  });

  if (mongoose.connection.readyState === 1) {
    await Alarm.updateMany({ alarmId, resolvedAt: null }, { resolvedAt: new Date() });
  }

  await pushHistory();
  emitState();
  return getPlantState();
};
