// MODEL A — Kompakt bilim kurgu blasteri (tamamen kurgusal, dekoratif parçalar).
// offset: model merkezine göre konum. baseRot: geometrinin doğal yönelimi.
export const MODEL_A = {
  key: 'A',
  name: 'MK-I Vanguard',
  subtitle: 'Kompakt Blaster',
  accent: '#2fd4c8',
  parts: [
    { id: 'A1', name: 'Ana Gövde', shape: 'box', dims: [2.4, 0.62, 0.8], offset: [0, 0, 0], color: '#b8c4d0' },
    { id: 'A2', name: 'Namlu', shape: 'cylinder', dims: [0.15, 1.7], offset: [1.95, 0.06, 0], baseRot: [0, 0, Math.PI / 2], color: '#6d7b88' },
    { id: 'A3', name: 'Namlu Başlığı', shape: 'box', dims: [0.4, 0.5, 0.5], offset: [2.85, 0.06, 0], color: '#2fd4c8' },
    { id: 'A4', name: 'Kabza', shape: 'box', dims: [0.44, 0.95, 0.55], offset: [-0.75, -0.72, 0], color: '#39424c' },
    { id: 'A5', name: 'Tetik Korkuluğu', shape: 'torus', dims: [0.3, 0.07], offset: [-0.3, -0.35, 0], color: '#7d8b98' },
    { id: 'A6', name: 'Enerji Hücresi', shape: 'cylinder', dims: [0.26, 0.7], offset: [-0.05, 0.6, 0], color: '#2fd4c8' },
    { id: 'A7', name: 'Dürbün', shape: 'box', dims: [0.95, 0.3, 0.32], offset: [0.45, 0.6, 0], color: '#2f6fb3' },
    { id: 'A8', name: 'Sol Yan Panel', shape: 'box', dims: [1.25, 0.4, 0.12], offset: [0.1, 0, 0.46], color: '#8b98a5' },
    { id: 'A9', name: 'Sağ Yan Panel', shape: 'box', dims: [1.25, 0.4, 0.12], offset: [0.1, 0, -0.46], color: '#8b98a5' },
    { id: 'A10', name: 'Arka Kapak', shape: 'box', dims: [0.3, 0.56, 0.66], offset: [-1.32, 0, 0], color: '#4d5866' },
    { id: 'A11', name: 'Havalandırma Bloğu', shape: 'box', dims: [0.6, 0.24, 0.56], offset: [1.0, 0.42, 0], color: '#5a6773' },
    { id: 'A12', name: 'Denge Ağırlığı', shape: 'box', dims: [0.44, 0.44, 0.44], offset: [-1.6, -0.25, 0], color: '#6d7b88' },
    { id: 'A13', name: 'Ön Nişangah', shape: 'box', dims: [0.18, 0.24, 0.18], offset: [2.25, 0.42, 0], color: '#2fd4c8' },
    { id: 'A14', name: 'Şarj Kolu', shape: 'cylinder', dims: [0.08, 0.5], offset: [-0.5, 0.12, 0.5], baseRot: [Math.PI / 2, 0, 0], color: '#39424c' },
    { id: 'A15', name: 'Yan Enerji Kablosu', shape: 'box', dims: [0.8, 0.1, 0.1], offset: [-0.6, 0.35, 0.45], color: '#2fd4c8' },
    { id: 'A16', name: 'Alt Ray', shape: 'box', dims: [1.6, 0.14, 0.4], offset: [0.2, -0.36, 0], color: '#7d8b98' },
  ],
};