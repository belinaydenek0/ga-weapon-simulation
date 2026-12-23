import React from 'react';
import { useApp } from '../state/AppContext.jsx';
import ModelPreview from '../components/Scene3D/ModelPreview.jsx';
import { MODELS } from '../models/index.js';

function ModelCard({ keyName }) {
  const { settings, lab, setActiveModel, setPage, results } = useApp();
  const model = MODELS[keyName];
  const parts = lab[keyName];
  const count = keyName === 'A' ? settings.partCountA : settings.partCountB;
  const verified = parts.filter((p) => p.status === 'verified').length;
  const placed = parts.filter((p) => p.status === 'placed').length;
  const misaligned = parts.filter((p) => p.status === 'misaligned').length;
  const res = results[keyName];

  return (
    <div className="card model-card">
      <div className="model-card-head">
        <div>
          <h3>{model.name}</h3>
          <span className="muted">{model.subtitle}</span>
        </div>
        <span className="badge" style={{ borderColor: model.accent, color: model.accent }}>
          MODEL {keyName}
        </span>
      </div>
      <div className="preview">
        <ModelPreview modelKey={keyName} count={count} />
      </div>
      <div className="stat-row">
        <div className="stat"><span>{count}</span><small>Parça</small></div>
        <div className="stat"><span>{verified}</span><small>Doğrulandı</small></div>
        <div className="stat"><span>{placed}</span><small>Yerleşti</small></div>
        <div className="stat warn"><span>{misaligned}</span><small>Hatalı</small></div>
      </div>
      <div className="mini-results">
        <div>Montaj maliyeti: {res.assembly ? res.assembly.bestCost.toFixed(2) : '—'}</div>
        <div>Demontaj maliyeti: {res.disassembly ? res.disassembly.bestCost.toFixed(2) : '—'}</div>
      </div>
      <div className="row gap">
        <button
          className="btn primary"
          onClick={() => {
            setActiveModel(keyName);
            setPage('laboratory');
          }}
        >
          3D Laboratuvara Git
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { settings, results, setPage } = useApp();
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>GA Weapon Assembly &amp; Disassembly Simulator</h1>
          <p className="muted">
            Genetik Algoritma destekli soyut montaj / demontaj optimizasyon simülasyonu
          </p>
        </div>
      </header>

      <div className="grid two">
        <ModelCard keyName="A" />
        <ModelCard keyName="B" />
      </div>

      <div className="card">
        <h3>Genel Durum</h3>
        <div className="stat-row wide">
          <div className="stat"><span>{settings.partCountA + settings.partCountB}</span><small>Toplam Parça</small></div>
          <div className="stat"><span>{results.A.assembly ? '✓' : '—'}</span><small>A · Montaj</small></div>
          <div className="stat"><span>{results.A.disassembly ? '✓' : '—'}</span><small>A · Demontaj</small></div>
          <div className="stat"><span>{results.B.assembly ? '✓' : '—'}</span><small>B · Montaj</small></div>
          <div className="stat"><span>{results.B.disassembly ? '✓' : '—'}</span><small>B · Demontaj</small></div>
        </div>
        <div className="row gap" style={{ marginTop: 16 }}>
          <button className="btn" onClick={() => setPage('assembly')}>Montaj Optimizasyonu</button>
          <button className="btn" onClick={() => setPage('disassembly')}>Demontaj Optimizasyonu</button>
          <button className="btn primary" onClick={() => setPage('comparison')}>Karşılaştırma</button>
        </div>
      </div>
    </div>
  );
}