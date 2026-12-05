import { useCallback, useState } from 'react';
import type { UnitSystem } from '../lib/units';

const KEY = 'ya-units';

function readUnits(): UnitSystem {
  try {
    return localStorage.getItem(KEY) === 'imperial' ? 'imperial' : 'metric';
  } catch {
    return 'metric';
  }
}

/** Metric (default in Australia) or imperial. Saved on this device until Step 3. */
export function useUnits() {
  const [units, setUnitsState] = useState<UnitSystem>(readUnits);

  const setUnits = useCallback((next: UnitSystem) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    setUnitsState(next);
  }, []);

  return { units, setUnits };
}
