import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export const UPDATE_INTERVAL_SECONDS = 600; // 10 minutes = 600,000 ms
export const UPDATE_INTERVAL_MS = UPDATE_INTERVAL_SECONDS * 1000;

export const SAFE_PH_MIN = 6.5;
export const SAFE_PH_MAX = 8.5;
export const SAFE_TURBIDITY_MIN = 0.5;
export const SAFE_TURBIDITY_MAX = 5.0;
export const SAFE_WATER_LEVEL_MIN = 40;
export const SAFE_WATER_LEVEL_MAX = 95;
export const TANK_CAPACITY_LITRES = 10000;

export interface MonitorHistoryEntry {
  id: string;
  timestamp: string;
  ph: number;
  turbidity: number;
  waterLevelPct: number;
  tapStatus: 'Open';
  status: 'Nominal' | 'Alert';
}

export interface MonitorReading {
  ph: number;
  turbidity: number;
  waterLevelPct: number;
  waterLevelLitres: number;
  tapStatus: 'Open';
  lastUpdatedIso: string;
  cycleCount: number;
}

export interface MonitorAlertState {
  hasAlert: boolean;
  severity: 'none' | 'warning' | 'critical';
  headline: string;
  reasons: string[];
  triggeredAt: string | null;
}

interface WaterMonitorContextValue {
  reading: MonitorReading;
  history: MonitorHistoryEntry[];
  secondsUntilNextUpdate: number;
  testErrorActive: boolean;
  alertState: MonitorAlertState;
  simulateNextUpdate: () => void;
  toggleTestError: () => void;
  clearTestError: () => void;
}

const WaterMonitorContext = createContext<WaterMonitorContextValue | null>(null);

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

function generateNominalReading(prev?: MonitorReading): {
  ph: number;
  turbidity: number;
  waterLevelPct: number;
} {
  // Smooth realistic drift bounded inside safe operational ranges
  const basePh = prev ? prev.ph : 7.2;
  const phDelta = (Math.random() - 0.5) * 0.6;
  const ph = roundTo(
    Math.min(SAFE_PH_MAX, Math.max(SAFE_PH_MIN, basePh + phDelta)),
    2
  );

  const baseTurbidity = prev ? prev.turbidity : 1.4;
  const turbDelta = (Math.random() - 0.48) * 1.1;
  const turbidity = roundTo(
    Math.min(SAFE_TURBIDITY_MAX, Math.max(SAFE_TURBIDITY_MIN, baseTurbidity + turbDelta)),
    2
  );

  const baseLevel = prev ? prev.waterLevelPct : 76;
  const levelDelta = Math.round((Math.random() - 0.45) * 14);
  const waterLevelPct = Math.min(
    SAFE_WATER_LEVEL_MAX,
    Math.max(SAFE_WATER_LEVEL_MIN, baseLevel + levelDelta)
  );

  return { ph, turbidity, waterLevelPct };
}

function evaluateAlert(
  reading: MonitorReading,
  testErrorActive: boolean,
  simulationError: string | null
): MonitorAlertState {
  const reasons: string[] = [];

  if (simulationError) {
    reasons.push(`Data feed error: ${simulationError}`);
  }
  if (reading.ph < SAFE_PH_MIN || reading.ph > SAFE_PH_MAX) {
    reasons.push(
      `pH out of safe bounds (${reading.ph} pH; safe range ${SAFE_PH_MIN}–${SAFE_PH_MAX} pH)`
    );
  }
  if (reading.turbidity > SAFE_TURBIDITY_MAX) {
    reasons.push(
      `Turbidity spike detected (${reading.turbidity} NTU; safe limit ≤ ${SAFE_TURBIDITY_MAX} NTU)`
    );
  }
  if (reading.waterLevelPct < 30) {
    reasons.push(
      `Low reservoir reserve (${reading.waterLevelPct}%; minimum reserve threshold 30%)`
    );
  }

  if (reasons.length === 0 && !testErrorActive) {
    return {
      hasAlert: false,
      severity: 'none',
      headline: 'All water parameters within normal thresholds.',
      reasons: [],
      triggeredAt: null,
    };
  }

  return {
    hasAlert: true,
    severity: reasons.length > 1 || reading.turbidity > 5.5 || reading.ph > 8.7 ? 'critical' : 'warning',
    headline: 'Water Quality Threshold Breach Detected',
    reasons:
      reasons.length > 0
        ? reasons
        : ['Prototype test error alert triggered for threshold verification.'],
    triggeredAt: reading.lastUpdatedIso,
  };
}

export const WaterMonitorProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initialNow = useMemo(() => new Date().toISOString(), []);

  const [reading, setReading] = useState<MonitorReading>({
    ph: 7.24,
    turbidity: 1.42,
    waterLevelPct: 78,
    waterLevelLitres: Math.round((78 / 100) * TANK_CAPACITY_LITRES),
    tapStatus: 'Open',
    lastUpdatedIso: initialNow,
    cycleCount: 1,
  });

  const [history, setHistory] = useState<MonitorHistoryEntry[]>([
    {
      id: 'MON-1',
      timestamp: initialNow,
      ph: 7.24,
      turbidity: 1.42,
      waterLevelPct: 78,
      tapStatus: 'Open',
      status: 'Nominal',
    },
  ]);

  const [secondsUntilNextUpdate, setSecondsUntilNextUpdate] = useState<number>(
    UPDATE_INTERVAL_SECONDS
  );
  const [testErrorActive, setTestErrorActive] = useState<boolean>(false);
  const [simulationError, setSimulationError] = useState<string | null>(null);

  const testErrorRef = useRef(testErrorActive);
  testErrorRef.current = testErrorActive;

  const readingRef = useRef(reading);
  readingRef.current = reading;

  const pushNewReading = useCallback((forceBreach?: boolean) => {
    try {
      const nowIso = new Date().toISOString();
      const prev = readingRef.current;
      const useBreach = forceBreach ?? testErrorRef.current;
      const nextValues = useBreach
        ? {
            ph: 8.84,
            turbidity: 6.35,
            waterLevelPct: 24,
          }
        : generateNominalReading(prev);

      const nextCycle = prev.cycleCount + 1;
      const nextReading: MonitorReading = {
        ph: nextValues.ph,
        turbidity: nextValues.turbidity,
        waterLevelPct: nextValues.waterLevelPct,
        waterLevelLitres: Math.round(
          (nextValues.waterLevelPct / 100) * TANK_CAPACITY_LITRES
        ),
        tapStatus: 'Open',
        lastUpdatedIso: nowIso,
        cycleCount: nextCycle,
      };

      const isAlert =
        useBreach ||
        nextValues.ph < SAFE_PH_MIN ||
        nextValues.ph > SAFE_PH_MAX ||
        nextValues.turbidity > SAFE_TURBIDITY_MAX;

      setReading(nextReading);
      setHistory((prevHist) => [
        {
          id: `MON-${nextCycle}`,
          timestamp: nowIso,
          ph: nextValues.ph,
          turbidity: nextValues.turbidity,
          waterLevelPct: nextValues.waterLevelPct,
          tapStatus: 'Open',
          status: isAlert ? 'Alert' : 'Nominal',
        },
        ...prevHist.slice(0, 11),
      ]);
      setSimulationError(null);
      setSecondsUntilNextUpdate(UPDATE_INTERVAL_SECONDS);
    } catch (err) {
      setSimulationError(
        err instanceof Error ? err.message : 'Unexpected telemetry simulation error'
      );
    }
  }, []);

  // 10-minute (600,000 ms) scheduled simulation interval + 1s live countdown ticker
  useEffect(() => {
    const countdownTimer = window.setInterval(() => {
      setSecondsUntilNextUpdate((prev) => {
        if (prev <= 1) {
          pushNewReading();
          return UPDATE_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(countdownTimer);
  }, [pushNewReading]);

  const simulateNextUpdate = useCallback(() => {
    pushNewReading();
  }, [pushNewReading]);

  const toggleTestError = useCallback(() => {
    setTestErrorActive((prev) => {
      const next = !prev;
      if (next) {
        pushNewReading(true);
      } else {
        setSimulationError(null);
        pushNewReading(false);
      }
      return next;
    });
  }, [pushNewReading]);

  const clearTestError = useCallback(() => {
    setTestErrorActive(false);
    setSimulationError(null);
    pushNewReading(false);
  }, [pushNewReading]);

  const alertState = useMemo(
    () => evaluateAlert(reading, testErrorActive, simulationError),
    [reading, testErrorActive, simulationError]
  );

  const value = useMemo<WaterMonitorContextValue>(
    () => ({
      reading,
      history,
      secondsUntilNextUpdate,
      testErrorActive,
      alertState,
      simulateNextUpdate,
      toggleTestError,
      clearTestError,
    }),
    [
      reading,
      history,
      secondsUntilNextUpdate,
      testErrorActive,
      alertState,
      simulateNextUpdate,
      toggleTestError,
      clearTestError,
    ]
  );

  return (
    <WaterMonitorContext.Provider value={value}>
      {children}
    </WaterMonitorContext.Provider>
  );
};

export function useWaterMonitor(): WaterMonitorContextValue {
  const ctx = useContext(WaterMonitorContext);
  if (!ctx) {
    throw new Error('useWaterMonitor must be used inside a WaterMonitorProvider');
  }
  return ctx;
}
