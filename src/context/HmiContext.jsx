import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { defaultConfig, defaultGoldenMetrics, defaultStages, createInitialHistory } from '../data/defaultPlantState';
import { getPlantState, resolveBackendAlarm, setBackendSimulation, triggerBackendAlarm } from '../services/api';
import { plantSocket } from '../services/realtime';

const HmiContext = createContext();

export const useHmi = () => useContext(HmiContext);

export const HmiProvider = ({ children }) => {
  const [simulationMode, setSimulationMode] = useState(false);
  const [theme, setTheme] = useState('standard'); // 'standard' or 'high-contrast'
  const [connectionStatus, setConnectionStatus] = useState('offline');
  
  // Playback state
  const [history, setHistory] = useState(() => createInitialHistory(defaultStages, defaultGoldenMetrics));
  const [playbackIndex, setPlaybackIndex] = useState(-1); // -1 means live
  const isPlaybackMode = playbackIndex !== -1;

  const [config, setConfig] = useState(defaultConfig);

  const [stages, setStages] = useState(defaultStages);

  const [goldenMetrics, setGoldenMetrics] = useState(defaultGoldenMetrics);

  const [activeAlarms, setActiveAlarms] = useState([]);
  const [dismissedAlarms, setDismissedAlarms] = useState(new Set());

  const applyBackendState = useCallback((payload) => {
    if (!payload) return;

    setStages(payload.stages || defaultStages);
    setGoldenMetrics(payload.goldenMetrics || defaultGoldenMetrics);
    setActiveAlarms(payload.alarms || []);
    setSimulationMode(Boolean(payload.simulationMode));

    if (payload.history?.length) {
      setHistory(payload.history);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getPlantState()
      .then((payload) => {
        if (cancelled) return;
        setConnectionStatus('online');
        applyBackendState(payload);
      })
      .catch(() => {
        if (!cancelled) setConnectionStatus('offline');
      });

    return () => {
      cancelled = true;
    };
  }, [applyBackendState]);

  useEffect(() => {
    const handleConnect = () => setConnectionStatus('online');
    const handleDisconnect = () => setConnectionStatus('offline');
    const handleState = (payload) => {
      setConnectionStatus('online');
      applyBackendState(payload);
    };

    plantSocket.on('connect', handleConnect);
    plantSocket.on('disconnect', handleDisconnect);
    plantSocket.on('connect_error', handleDisconnect);
    plantSocket.on('plant:state', handleState);
    plantSocket.connect();

    return () => {
      plantSocket.off('connect', handleConnect);
      plantSocket.off('disconnect', handleDisconnect);
      plantSocket.off('connect_error', handleDisconnect);
      plantSocket.off('plant:state', handleState);
      plantSocket.disconnect();
    };
  }, [applyBackendState]);

  // Recording History
  useEffect(() => {
    if (!simulationMode || isPlaybackMode || connectionStatus === 'online') return;
    
    const interval = setInterval(() => {
        const snapshot = {
            timestamp: new Date().toLocaleTimeString(),
            stages: JSON.parse(JSON.stringify(stages)),
            goldenMetrics: { ...goldenMetrics },
            alarms: [...activeAlarms]
        };
        
        setHistory(prev => {
            const next = [...prev, snapshot];
            if (next.length > 60) return next.slice(1);
            return next;
        });
    }, 2000);
    
    return () => clearInterval(interval);
  }, [simulationMode, stages, goldenMetrics, activeAlarms, isPlaybackMode, connectionStatus]);

  // Current State (Live or Playback)
  const currentStages = isPlaybackMode && history[playbackIndex] ? history[playbackIndex].stages : stages;
  const currentGoldenMetrics = isPlaybackMode && history[playbackIndex] ? history[playbackIndex].goldenMetrics : goldenMetrics;
  const currentAlarms = isPlaybackMode && history[playbackIndex] ? history[playbackIndex].alarms : activeAlarms;

  const triggerAlarm = useCallback((alarm) => {
    if (isPlaybackMode) return;

    if (connectionStatus === 'online') {
      triggerBackendAlarm(alarm).catch(() => setConnectionStatus('offline'));
      return;
    }

    setActiveAlarms(prev => {
      if (prev.find(a => a.id === alarm.id)) return prev;
      return [...prev, { ...alarm, timestamp: new Date() }];
    });

    // Ensure new alarms pop up even if previously dismissed
    setDismissedAlarms(prev => {
        const next = new Set(prev);
        next.delete(alarm.id);
        return next;
    });

    if (alarm.severity === 'CRITICAL' || alarm.severity === 'WARNING') {
        if (alarm.stage) {
            setStages(prev => ({
                ...prev,
                [alarm.stage]: { ...prev[alarm.stage], status: 'Fault' }
            }));
        }
    }
  }, [connectionStatus, isPlaybackMode]);

  const resolveAlarm = useCallback((alarmId) => {
    if (connectionStatus === 'online') {
      resolveBackendAlarm(alarmId).catch(() => setConnectionStatus('offline'));
      return;
    }

    setActiveAlarms(prev => {
        const next = prev.filter(a => a.id !== alarmId);
        
        // Clear from dismissal tracking
        setDismissedAlarms(prevSet => {
            const nextSet = new Set(prevSet);
            nextSet.delete(alarmId);
            return nextSet;
        });

        // After removing, check if the specific stage still has any other critical/warning alarms
        const alarmToResolve = prev.find(a => a.id === alarmId);
        if (alarmToResolve && alarmToResolve.stage) {
            const hasOtherMajorAlarms = next.some(a => 
                a.stage === alarmToResolve.stage && (a.severity === 'CRITICAL' || a.severity === 'WARNING')
            );
            
            if (!hasOtherMajorAlarms) {
                setStages(s => ({
                    ...s,
                    [alarmToResolve.stage]: { ...s[alarmToResolve.stage], status: 'Running' }
                }));
            }
        }
        return next;
    });
  }, [connectionStatus]);

  const dismissAlarm = useCallback((alarmId) => {
    setDismissedAlarms(prev => new Set(prev).add(alarmId));
  }, []);

  const updateSimulationMode = useCallback((enabled) => {
    setSimulationMode(enabled);

    if (connectionStatus === 'online') {
      setBackendSimulation(enabled).catch(() => setConnectionStatus('offline'));
    }
  }, [connectionStatus]);

  // Simulation Logic
  useEffect(() => {
    if (!simulationMode || isPlaybackMode || connectionStatus === 'online') return;

    const interval = setInterval(() => {
      setStages(prev => {
        const next = JSON.parse(JSON.stringify(prev));
        next.Intake.metrics.flow += (Math.random() - 0.5) * 10;
        next.Intake.metrics.level += (Math.random() - 0.5) * 0.5;
        next.Dosing.metrics.ph += (Math.random() - 0.5) * 0.05;
        next.Filtration.metrics.pressure += (Math.random() - 0.5) * 0.01;
        next.Distribution.metrics.pressure += (Math.random() - 0.5) * 0.1;
        return next;
      });

      setGoldenMetrics(prev => ({
        chlorine: prev.chlorine + (Math.random() - 0.5) * 0.01,
        turbidity: prev.turbidity + (Math.random() - 0.5) * 0.005
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [simulationMode, isPlaybackMode, connectionStatus]);

  const value = {
    simulationMode,
    setSimulationMode: updateSimulationMode,
    theme,
    setTheme,
    connectionStatus,
    history,
    playbackIndex,
    setPlaybackIndex,
    isPlaybackMode,
    config,
    setConfig,
    stages: currentStages,
    goldenMetrics: currentGoldenMetrics,
    activeAlarms: currentAlarms,
    dismissedAlarms,
    triggerAlarm,
    resolveAlarm,
    dismissAlarm
  };

  return <HmiContext.Provider value={value}>{children}</HmiContext.Provider>;
};
