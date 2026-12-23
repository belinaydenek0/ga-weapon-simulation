import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getModelParts, trayPosition, MODEL_Y } from '../models/index.js';
import { mulberry32, hashString, randInt } from '../utils/random.js';

const AppContext = createContext(null);

export const DEFAULT_SETTINGS = {
  partCountA: 12,
  partCountB: 16,
  populationSize: 100,
  generations: 150,
  crossoverRate: 0.85,
  mutationRate: 0.12,
  elitismRate: 0.05,
  tournamentSize: 3,
  seed: 12345,
  animationSpeed: 1.2,
};

export function buildLabParts(modelKey, count) {
  const defs = getModelParts(modelKey).slice(0, count);
  return defs.map((d, i) => {
    const rng = mulberry32(hashString(modelKey + '|' + d.id));
    const start = trayPosition(i, defs.length);
    return {
      ...d,
      uid: modelKey + '-' + d.id,
      pos: start,
      trayPos: start,
      targetPos: [d.offset[0], d.offset[1] + MODEL_Y, d.offset[2]],
      rotDeg: [0, 90, 180, 270][randInt(rng, 4)],
      status: 'detached',
      cost: +(5 + rng() * 45).toFixed(1),
      time: +(0.5 + rng() * 4.5).toFixed(2),
    };
  });
}

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [page, setPage] = useState('dashboard');
  const [activeModel, setActiveModel] = useState('A');
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [lab, setLab] = useState(() => ({
    A: buildLabParts('A', DEFAULT_SETTINGS.partCountA),
    B: buildLabParts('B', DEFAULT_SETTINGS.partCountB),
  }));
  const [results, setResults] = useState({
    A: { assembly: null, disassembly: null },
    B: { assembly: null, disassembly: null },
  });

  // Parça sayısı değişince ilgili laboratuvarı yeniden kur
  useEffect(() => {
    setLab((prev) => ({ ...prev, A: buildLabParts('A', settings.partCountA) }));
  }, [settings.partCountA]);
  useEffect(() => {
    setLab((prev) => ({ ...prev, B: buildLabParts('B', settings.partCountB) }));
  }, [settings.partCountB]);

  const parts = lab[activeModel];

  const updatePart = useCallback(
    (uid, patch) => {
      setLab((prev) => ({
        ...prev,
        [activeModel]: prev[activeModel].map((p) => (p.uid === uid ? { ...p, ...patch } : p)),
      }));
    },
    [activeModel]
  );

  const rotatePart = useCallback(
    (uid, delta) => {
      setLab((prev) => ({
        ...prev,
        [activeModel]: prev[activeModel].map((p) =>
          p.uid === uid ? { ...p, rotDeg: (((p.rotDeg + delta) % 360) + 360) % 360 } : p
        ),
      }));
    },
    [activeModel]
  );

  const dropPart = useCallback(
    (uid, newPos) => {
      setLab((prev) => {
        const list = prev[activeModel].map((p) => {
          if (p.uid !== uid) return p;
          const dx = newPos[0] - p.targetPos[0];
          const dy = newPos[1] - p.targetPos[1];
          const dz = newPos[2] - p.targetPos[2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const rotOk = ((p.rotDeg % 360) + 360) % 360 === 0;

          if (dist < 0.9 && rotOk) {
            return { ...p, pos: p.targetPos, status: 'placed' };
          }
          if (dist < 0.9 && !rotOk) {
            return { ...p, pos: newPos, status: 'misaligned' };
          }
          return { ...p, pos: newPos, status: 'detached' };
        });
        return { ...prev, [activeModel]: list };
      });
    },
    [activeModel]
  );

  const disassemblePart = useCallback(
    (uid) => {
      setLab((prev) => ({
        ...prev,
        [activeModel]: prev[activeModel].map((p) =>
          p.uid === uid && (p.status === 'placed' || p.status === 'verified')
            ? { ...p, pos: p.trayPos, status: 'detached', rotDeg: p.rotDeg }
            : p
        ),
      }));
    },
    [activeModel]
  );

  const resetLab = useCallback(() => {
    setLab((prev) => ({
      ...prev,
      [activeModel]: prev[activeModel].map((p) => ({
        ...p,
        pos: p.trayPos,
        status: 'detached',
      })),
    }));
    setSelectedPartId(null);
  }, [activeModel]);

  const setOptimizationResult = useCallback((modelKey, mode, res) => {
    setResults((prev) => ({
      ...prev,
      [modelKey]: { ...prev[modelKey], [mode]: res },
    }));
  }, []);

  const value = useMemo(
    () => ({
      settings,
      setSettings,
      page,
      setPage,
      activeModel,
      setActiveModel,
      parts,
      lab,
      selectedPartId,
      setSelectedPartId,
      updatePart,
      rotatePart,
      dropPart,
      disassemblePart,
      resetLab,
      results,
      setOptimizationResult,
    }),
    [settings, page, activeModel, parts, lab, selectedPartId, updatePart, rotatePart, dropPart, disassemblePart, resetLab, results, setOptimizationResult]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}