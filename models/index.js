import { MODEL_A } from './modelA.js';
import { MODEL_B } from './modelB.js';

export const MODELS = { A: MODEL_A, B: MODEL_B };

export function getModel(key) {
  return MODELS[key];
}

export function getModelParts(key) {
  return MODELS[key].parts;
}

export const MODEL_Y = 2.2; // Montajlı modelin sahnedeki dikey merkezi
export const TRAY_COLS = 9;

// Tepsi yerleşimi: parçalar sahnenin alt bölgesinde düzenli bir ızgarada durur.
export function trayPosition(index, total) {
  const rows = Math.ceil(total / TRAY_COLS);
  const r = Math.floor(index / TRAY_COLS);
  const c = index % TRAY_COLS;
  const inRow = r === rows - 1 ? total - r * TRAY_COLS : TRAY_COLS;
  const x = (c - (inRow - 1) / 2) * 1.9;
  const y = -0.9 - r * 1.7;
  return [x, y, 0];
}