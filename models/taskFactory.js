import { getModelParts } from './index.js';
import { mulberry32, hashString } from '../utils/random.js';

/**
 * Soyut montaj/demontaj görevlerini (task) ve geçiş maliyeti matrisini üretir.
 * mode: 'assembly' | 'disassembly'
 */
export function buildProblem(modelKey, count, mode) {
  const defs = getModelParts(modelKey).slice(0, count);
  const n = defs.length;
  const rng = mulberry32(hashString(modelKey + '|' + mode + '|' + n));

  // --- Soyut bağımlılık grafiği (montaj) ---
  // Sadece düşük indekse işaret eder => her zaman DAG, döngü yok.
  const asmDeps = Array.from({ length: n }, () => []);
  for (let i = 1; i < n; i++) {
    asmDeps[i].push(i - 1);
    if (i >= 3 && i % 3 === 2) asmDeps[i].push(i - 3);
  }

  // --- Demontaj: montaj bağımlılıklarının tersi ---
  let deps;
  if (mode === 'assembly') {
    deps = asmDeps;
  } else {
    deps = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) for (const d of asmDeps[i]) deps[d].push(i);
  }

  // --- Maliyet ve süreler ---
  const costs = defs.map(() => 5 + rng() * 45);
  const times = defs.map(() => 0.5 + rng() * 4.5);
  if (mode === 'disassembly') {
    for (let i = 0; i < n; i++) {
      costs[i] = costs[i] * (0.6 + rng() * 0.7);
      times[i] = times[i] * (0.7 + rng() * 0.6);
    }
  }

  // --- Simetrik geçiş (setup) maliyeti matrisi ---
  const trans = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const v = rng();
      trans[i][j] = v;
      trans[j][i] = v;
    }
  }

  const tasks = defs.map((d, i) => ({
    index: i,
    partId: d.id,
    name: d.name,
    deps: deps[i],
    cost: +costs[i].toFixed(2),
    time: +times[i].toFixed(2),
  }));

  return { tasks, ctx: { costs, times, trans, deps } };
}