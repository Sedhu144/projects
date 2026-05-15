export const defaultConfig = {
  factoryType: 'Water Treatment Plant',
  selectedStages: ['Intake', 'Dosing', 'Filtration', 'Disinfection', 'Distribution'],
};

export const defaultStages = {
  Intake: {
    status: 'Running',
    mode: 'Auto',
    maintenance: { health: 98, nextService: '14 Days' },
    metrics: {
      flow: 1250,
      setpoint: 1200,
      level: 70,
      lowLimit: 20,
      pumpEfficiency: 94,
      turbidityIn: 4.2,
      valveStatus: 'Open',
    },
    alerts: [],
  },
  Dosing: {
    status: 'Running',
    mode: 'Auto',
    maintenance: { health: 85, nextService: '5 Days' },
    metrics: {
      ph: 7.0,
      setpoint: 7.1,
      alumLevel: 65,
      polymerLevel: 82,
      mixerSpeed: 450,
      coagulantFlow: 12.5,
    },
    alerts: [],
  },
  Filtration: {
    status: 'Running',
    mode: 'Remote',
    maintenance: { health: 92, nextService: '22 Days' },
    metrics: {
      pressure: 0.5,
      setpoint: 0.45,
      headLoss: 0.12,
      filterRunTime: 18.5,
      backwashStatus: 'Standby',
      activeFilters: 4,
    },
    alerts: [],
  },
  Disinfection: {
    status: 'Running',
    mode: 'Auto',
    maintenance: { health: 78, nextService: '2 Days' },
    metrics: {
      chlorine: 0.35,
      setpoint: 0.38,
      uv: 'Active',
      uvIntensity: 98,
      contactTime: 22,
      gasPressure: 4.8,
    },
    alerts: [],
  },
  Distribution: {
    status: 'Running',
    mode: 'Auto',
    maintenance: { health: 95, nextService: '30 Days' },
    metrics: {
      pressure: 5.5,
      setpoint: 5.5,
      pumpHz: 48.5,
      reservoirLevel: 88,
      dailyTotal: 1.8,
      demand: 'Normal',
    },
    alerts: [],
  },
};

export const defaultGoldenMetrics = {
  chlorine: 0.35,
  turbidity: 0.15,
};

export const createInitialHistory = (stages = defaultStages, goldenMetrics = defaultGoldenMetrics) =>
  [...Array(20)].map((_, i) => {
    const time = new Date();
    time.setSeconds(time.getSeconds() - (20 - i) * 2);

    return {
      timestamp: time.toLocaleTimeString(),
      stages: structuredClone(stages),
      goldenMetrics: { ...goldenMetrics },
      alarms: [],
    };
  });
