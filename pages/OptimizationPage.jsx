import React, { useMemo } from 'react';
import { useApp } from '../state/AppContext.jsx';
import { buildProblem } from '../models/taskFactory.js';
import { useOptimizer } from '../hooks/useOptimizer.js';
import FitnessChart from '../components/Charts/FitnessChart.jsx';
import { MODELS } from '../models/index.js';

export default function OptimizationPage({ mode }) {
  const { settings, setSettings, activeModel, setActiveModel, setOptimizationResult, results } = useApp();
  const opt = useOptimizer();

  const count = activeModel === 'A' ? settings.partCountA : settings.partCountB;
  const problem = useMemo(() => buildProblem(activeModel, count, mode), [activeModel, count, mode]);

  const params = {
    populationSize: settings.populationSize,
    generations: settings.generations,
    crossoverRate: settings.crossoverRate,
    mutationRate: settings.mutationRate,
    elitismRate: settings.elitismRate,
    tournamentSize: settings.tournamentSize,
  };

  const start = () => {
    opt.start({ tasks: problem.tasks, ctx: problem.ctx, params, seed: settings.seed });
  };

  // Sonuç tamamlanınca global state'e yaz
  React.useEffect(() => {
    if (opt.done && opt.result) {
      setOptimizationResult(activeModel, mode, opt.result);
    }
  }, [opt.done, opt.result, activeModel, mode, setOptimizationResult]);

  const title = mode === 'assembly' ? 'Montaj Optimizasyonu' : 'Demontaj Optimizasyonu';

  const setParam = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="muted">
            Genetik Algoritma · {MODELS[activeModel].name} · {problem.tasks.length} soyut görev
          </p>
        </div>
        <div className="row gap">
          <select value={activeModel} onChange={(e) => { opt.reset(); setActiveModel(e.target.value); }}>
            <option value="A">Model A</option>
            <option value="B">Model B</option>
          </select>
        </div>
      </header>

      <div className="grid two-col">
        <div className="card">
          <h3>Algoritma Parametreleri</h3>
          <div className="param-grid">
            <label>Popülasyon<input type="number" min="10" max="400" value={settings.populationSize} onChange={(e) => setParam('populationSize', +e.target.value)} /></label>
            <label>Nesil<input type="number" min="10" max="1000" value={settings.generations} onChange={(e) => setParam('generations', +e.target.value)} /></label>
            <label>Çaprazlama<input type="number" step="0.01" min="0" max="1" value={settings.crossoverRate} onChange={(e) => setParam('crossoverRate', +e.target.value)} /></label>
            <label>Mutasyon<input type="number" step="0.01" min="0" max="1" value={settings.mutationRate} onChange={(e) => setParam('mutationRate', +e.target.value)} /></label>
            <label>Elitizm<input type="number" step="0.01" min="0" max="0.5" value={settings.elitismRate} onChange={(e) => setParam('elitismRate', +e.target.value)} /></label>
            <label>Turnuva<input type="number" min="2" max="10" value={settings.tournamentSize} onChange={(e) => setParam('tournamentSize', +e.target.value)} /></label>
            <label>Seed<input type="number" value={settings.seed} onChange={(e) => setParam('seed', +e.target.value)} /></label>
          </div>
          <div className="row gap" style={{ marginTop: 14 }}>
            <button className="btn primary" disabled={opt.running} onClick={start}>
              {opt.running ? 'Çalışıyor…' : 'Optimizasyonu Başlat'}
            </button>
            <button className="btn" disabled={!opt.running} onClick={opt.stop}>Durdur</button>
            <button className="btn" onClick={opt.reset}>Yeniden Başlat</button>
          </div>
          <div className="progress-line">
            <div className="progress-bar">
              <div style={{ width: `${Math.min(100, (opt.generation / settings.generations) * 100)}%` }} />
            </div>
            <span>Nesil {opt.generation} / {settings.generations}</span>
          </div>
        </div>

        <div className="card">
          <h3>Canlı Fitness Grafiği</h3>
          <FitnessChart history={opt.history} />
        </div>
      </div>

      {opt.result && (
        <div className="grid two-col">
          <div className="card">
            <h3>Sonuç Özeti</h3>
            <div className="kv">
              <div><span>En iyi fitness</span><b>{opt.result.bestFitness.toFixed(6)}</b></div>
              <div><span>Ortalama fitness</span><b>{opt.result.avgFitness.toFixed(6)}</b></div>
              <div><span>En kötü fitness</span><b>{opt.result.worstFitness.toFixed(6)}</b></div>
              <div><span>Toplam simülasyon maliyeti</span><b>{opt.result.bestCost.toFixed(2)}</b></div>
              <div><span>Toplam simülasyon süresi</span><b>{opt.result.bestTime.toFixed(2)} s</b></div>
              <div><span>Algoritma çalışma süresi</span><b>{opt.result.runtime.toFixed(0)} ms</b></div>
              <div><span>Nesil sayısı</span><b>{opt.result.generations}</b></div>
              <div><span>Popülasyon çeşitliliği</span><b>{(opt.result.diversity * 100).toFixed(1)}%</b></div>
              <div><span>Geçerli çözüm oranı</span><b>{(opt.result.validRatio * 100).toFixed(0)}%</b></div>
              <div><span>Yakınsama nesli</span><b>{opt.result.convergenceGen}</b></div>
            </div>
          </div>

          <div className="card">
            <h3>Bulunan En İyi Görev Sırası</h3>
            <ol className="order-list">
              {opt.result.bestOrder.map((g, i) => {
                const t = problem.tasks[g];
                return (
                  <li key={i}>
                    <span className="idx">{i + 1}</span>
                    <span className="oname">{t.name}</span>
                    <span className="muted">maliyet {t.cost.toFixed(1)} · süre {t.time.toFixed(2)}s</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {!opt.result && !opt.running && (
        <div className="card">
          <p className="muted">
            Optimizasyonu başlatın. Algoritma her nesilde turnuva seçilimi, OX çaprazlama,
            swap mutasyon ve elitizm uygulayarak bağımlılık kısıtlarına uyan en düşük maliyetli
            görev sıralamasını arar.
          </p>
        </div>
      )}
    </div>
  );
}