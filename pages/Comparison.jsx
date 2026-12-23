import React, { useState } from 'react';
import { useApp } from '../state/AppContext.jsx';
import { buildProblem } from '../models/taskFactory.js';
import { runFullGA } from '../algorithms/geneticAlgorithm.js';
import ComparisonChart from '../components/Charts/ComparisonChart.jsx';
import FitnessChart from '../components/Charts/FitnessChart.jsx';
import { MODELS } from '../models/index.js';

const RUNS = 3;

function runConfig(modelKey, mode, settings, seed) {
  const count = modelKey === 'A' ? settings.partCountA : settings.partCountB;
  const { tasks, ctx } = buildProblem(modelKey, count, mode);
  const params = {
    populationSize: settings.populationSize,
    generations: settings.generations,
    crossoverRate: settings.crossoverRate,
    mutationRate: settings.mutationRate,
    elitismRate: settings.elitismRate,
    tournamentSize: settings.tournamentSize,
  };
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    runs.push(runFullGA({ tasks, ctx, params, seed: (settings.seed + i * 7919) >>> 0 }));
  }
  const avg = (f) => runs.reduce((a, r) => a + f(r), 0) / runs.length;
  return {
    tasks,
    runs,
    bestCost: avg((r) => r.bestCost),
    bestTime: avg((r) => r.bestTime),
    bestFitness: avg((r) => r.bestFitness),
    avgFitness: avg((r) => r.avgFitness),
    runtime: avg((r) => r.runtime),
    diversity: avg((r) => r.diversity),
    convergenceGen: avg((r) => r.convergenceGen),
    initialBest: avg((r) => r.initialBestFitness),
    generations: settings.generations,
    history: runs[0].history,
    bestOrder: runs[0].bestOrder,
  };
}

export default function Comparison() {
  const { settings } = useApp();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = () => {
    setBusy(true);
    setData(null);
    setTimeout(() => {
      const out = {
        A: { assembly: runConfig('A', 'assembly', settings, settings.seed), disassembly: runConfig('A', 'disassembly', settings, settings.seed) },
        B: { assembly: runConfig('B', 'assembly', settings, settings.seed), disassembly: runConfig('B', 'disassembly', settings, settings.seed) },
      };
      setData(out);
      setBusy(false);
    }, 60);
  };

  const barData = data
    ? [
        { name: 'Toplam Maliyet', A: data.A.assembly.bestCost, B: data.B.assembly.bestCost },
        { name: 'Demontaj Maliyeti', A: data.A.disassembly.bestCost, B: data.B.disassembly.bestCost },
        { name: 'Simülasyon Süresi (s)', A: data.A.assembly.bestTime, B: data.B.assembly.bestTime },
        { name: 'Algoritma Süresi (ms)', A: data.A.assembly.runtime, B: data.B.assembly.runtime },
      ]
    : [];

  const winner = data
    ? data.A.assembly.bestCost + data.A.disassembly.bestCost < data.B.assembly.bestCost + data.B.disassembly.bestCost
      ? 'A'
      : 'B'
    : null;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Model Karşılaştırması</h1>
          <p className="muted">Her konfigürasyon için {RUNS} bağımsız çalışma (seed'li) ortalaması</p>
        </div>
        <button className="btn primary" disabled={busy} onClick={run}>
          {busy ? 'Hesaplanıyor…' : 'Karşılaştırmayı Çalıştır'}
        </button>
      </header>

      {!data && !busy && (
        <div className="card">
          <p className="muted">
            Aynı GA parametreleri ile Model A ve Model B'nin montaj + demontaj optimizasyonları
            çalıştırılır ve ortalama sonuçlar karşılaştırılır.
          </p>
        </div>
      )}

      {busy && <div className="card"><p className="muted">Genetik Algoritma çalışıyor…</p></div>}

      {data && (
        <>
          <div className="card">
            <h3>Özet Tablo</h3>
            <table className="cmp-table">
              <thead>
                <tr>
                  <th>Metrik</th>
                  <th>Model A · Montaj</th>
                  <th>Model A · Demontaj</th>
                  <th>Model B · Montaj</th>
                  <th>Model B · Demontaj</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Toplam simülasyon maliyeti', (r) => r.bestCost.toFixed(2)],
                  ['Toplam simülasyon süresi (s)', (r) => r.bestTime.toFixed(2)],
                  ['En iyi fitness', (r) => r.bestFitness.toFixed(6)],
                  ['Ortalama fitness', (r) => r.avgFitness.toFixed(6)],
                  ['Başlangıç en iyi fitness', (r) => r.initialBest.toFixed(6)],
                  ['Algoritma süresi (ms)', (r) => r.runtime.toFixed(0)],
                  ['Nesil sayısı', (r) => r.generations],
                  ['Popülasyon çeşitliliği', (r) => (r.diversity * 100).toFixed(1) + '%'],
                  ['Yakınsama nesli', (r) => r.convergenceGen.toFixed(1)],
                ].map(([label, fn]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{fn(data.A.assembly)}</td>
                    <td>{fn(data.A.disassembly)}</td>
                    <td>{fn(data.B.assembly)}</td>
                    <td>{fn(data.B.disassembly)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid two-col">
            <div className="card">
              <h3>Model A vs Model B</h3>
              <ComparisonChart data={barData} dataKeyA="A" dataKeyB="B" />
            </div>
            <div className="card">
              <h3>Yakınsama — Model A (Montaj)</h3>
              <FitnessChart history={data.A.assembly.history} height={260} />
            </div>
          </div>

          <div className="card highlight">
            <h3>Sonuç</h3>
            <p>
              Toplam maliyet açısından daha iyi optimize edilen model:{' '}
              <b style={{ color: winner === 'A' ? '#2fd4c8' : '#4fa8ff' }}>
                Model {winner} · {MODELS[winner].name}
              </b>
            </p>
          </div>
        </>
      )}
    </div>
  );
}