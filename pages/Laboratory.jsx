import React, { useState } from 'react';
import { useApp } from '../state/AppContext.jsx';
import LabScene from '../components/Scene3D/LabScene.jsx';
import { MODELS } from '../models/index.js';

const STATUS_LABEL = {
  detached: 'Ayrılmış',
  placed: 'Yerleştirilmiş',
  verified: 'Doğrulandı',
  misaligned: 'Hatalı Konum',
};

export default function Laboratory() {
  const {
    settings,
    activeModel,
    setActiveModel,
    parts,
    selectedPartId,
    setSelectedPartId,
    rotatePart,
    dropPart,
    disassemblePart,
    resetLab,
    updatePart,
  } = useApp();
  const [dragging, setDragging] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const selected = parts.find((p) => p.uid === selectedPartId);

  // Q / E ile döndürme
  React.useEffect(() => {
    const onKey = (e) => {
      if (!selectedPartId) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'q' || e.key === 'Q') rotatePart(selectedPartId, -90);
      if (e.key === 'e' || e.key === 'E') rotatePart(selectedPartId, 90);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPartId, rotatePart]);

  const handleDrop = (uid, pos) => {
    const part = parts.find((p) => p.uid === uid);
    if (!part) return;
    dropPart(uid, pos);
    // Yerleşim animasyonu tamamlandıktan sonra "Doğrulandı"ya geçir
    const dx = pos[0] - part.targetPos[0];
    const dy = pos[1] - part.targetPos[1];
    const dz = pos[2] - part.targetPos[2];
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const rotOk = ((part.rotDeg % 360) + 360) % 360 === 0;
    if (dist < 0.9 && rotOk) {
      window.setTimeout(() => updatePart(uid, { status: 'verified' }), 900 / settings.animationSpeed);
    }
  };

  return (
    <div className="page lab-page">
      <header className="page-head compact">
        <div>
          <h1>3D Laboratuvar</h1>
          <p className="muted">
            Sol tık + sürükle = montaj · Sağ tık = demontaj · Q/E = döndür · Sürükleme sırasında kamera kilitlenir
          </p>
        </div>
        <div className="row gap">
          <select value={activeModel} onChange={(e) => setActiveModel(e.target.value)}>
            <option value="A">Model A · {MODELS.A.name}</option>
            <option value="B">Model B · {MODELS.B.name}</option>
          </select>
          <button className="btn" onClick={() => setResetSignal((s) => s + 1)}>Kamerayı Sıfırla</button>
          <button className="btn danger" onClick={resetLab}>Sahneyi Sıfırla</button>
        </div>
      </header>

      <div className="lab-layout">
        <div className="lab-scene card">
          <LabScene
            parts={parts}
            selectedId={selectedPartId}
            speed={settings.animationSpeed}
            dragging={dragging}
            setDragging={setDragging}
            onSelect={setSelectedPartId}
            onDrop={handleDrop}
            onDisassemble={disassemblePart}
            resetSignal={resetSignal}
          />
        </div>

        <aside className="lab-side card">
          <div className="side-head">
            <h3>Parça Listesi</h3>
            <span className="muted">{parts.length} parça</span>
          </div>

          {selected && (
            <div className="rotate-box">
              <div>
                <strong>{selected.name}</strong>
                <div className="muted small">Açı: {selected.rotDeg}° (hedef 0°)</div>
              </div>
              <div className="row gap-sm">
                <button className="btn small" onClick={() => rotatePart(selected.uid, -90)}>Q ⟲</button>
                <button className="btn small" onClick={() => rotatePart(selected.uid, 90)}>E ⟳</button>
              </div>
            </div>
          )}

          <div className="part-list">
            {parts.map((p) => (
              <div
                key={p.uid}
                className={'part-item' + (p.uid === selectedPartId ? ' active' : '')}
                onClick={() => setSelectedPartId(p.uid)}
              >
                <span className="dot" style={{ background: p.color }} />
                <div className="part-main">
                  <div className="part-name">{p.name}</div>
                  <div className="part-meta">
                    <span className={'chip ' + p.status}>{STATUS_LABEL[p.status]}</span>
                    <span className="muted">maliyet {p.cost} · süre {p.time}s</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}