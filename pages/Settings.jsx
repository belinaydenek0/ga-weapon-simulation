import React from 'react';
import { useApp, DEFAULT_SETTINGS } from '../state/AppContext.jsx';

const FIELDS = [
  ['partCountA', 'Model A Parça Sayısı', 10, 16, 1],
  ['partCountB', 'Model B Parça Sayısı', 10, 20, 1],
  ['populationSize', 'Popülasyon Büyüklüğü', 10, 400, 10],
  ['generations', 'Nesil Sayısı', 10, 1000, 10],
  ['crossoverRate', 'Çaprazlama Oranı', 0, 1, 0.01],
  ['mutationRate', 'Mutasyon Oranı', 0, 1, 0.01],
  ['elitismRate', 'Elitizm Oranı', 0, 0.5, 0.01],
  ['tournamentSize', 'Turnuva Boyutu', 2, 10, 1],
  ['seed', 'Rastgelelik Seed', 0, 999999, 1],
  ['animationSpeed', 'Animasyon Hızı', 0.3, 4, 0.1],
];

export default function Settings() {
  const { settings, setSettings } = useApp();
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Ayarlar</h1>
          <p className="muted">Değişiklikler anında 3D sahneye ve algoritmalara yansır</p>
        </div>
        <button className="btn" onClick={() => setSettings(DEFAULT_SETTINGS)}>Varsayılanlara Dön</button>
      </header>
      <div className="card">
        <div className="param-grid wide">
          {FIELDS.map(([key, label, min, max, step]) => (
            <label key={key}>
              {label}
              <div className="row gap-sm">
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={settings[key]}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: +e.target.value }))}
                />
                <input
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={settings[key]}
                  onChange={(e) => setSettings((s) => ({ ...s, [key]: +e.target.value }))}
                />
              </div>
            </label>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Rapor Dışa Aktarma</h3>
        <p className="muted">Son optimizasyon sonuçlarını JSON olarak indirebilirsiniz.</p>
        <ExportButton />
      </div>
    </div>
  );
}

function ExportButton() {
  const { results, settings } = useApp();
  const download = () => {
    const strip = (r) =>
      r
        ? {
            bestCost: r.bestCost,
            bestTime: r.bestTime,
            bestFitness: r.bestFitness,
            avgFitness: r.avgFitness,
            generations: r.generations,
            diversity: r.diversity,
            convergenceGen: r.convergenceGen,
            runtime: r.runtime,
            bestOrder: r.bestOrder,
          }
        : null;
    const report = {
      timestamp: new Date().toISOString(),
      settings,
      results: {
        A: { assembly: strip(results.A.assembly), disassembly: strip(results.A.disassembly) },
        B: { assembly: strip(results.B.assembly), disassembly: strip(results.B.disassembly) },
      },
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ga-simulation-report.json';
    a.click();
    URL.revokeObjectURL(url);
  };
  return <button className="btn primary" onClick={download}>JSON Raporu İndir</button>;
}