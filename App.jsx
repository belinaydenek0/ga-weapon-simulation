import React from 'react';
import { useApp } from './state/AppContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Laboratory from './pages/Laboratory.jsx';
import OptimizationPage from './pages/OptimizationPage.jsx';
import Comparison from './pages/Comparison.jsx';
import Settings from './pages/Settings.jsx';

const NAV = [
  ['dashboard', 'Dashboard', '◈'],
  ['laboratory', '3D Laboratuvar', '⬢'],
  ['assembly', 'Montaj Optimizasyonu', '⇄'],
  ['disassembly', 'Demontaj Optimizasyonu', '⇆'],
  ['comparison', 'Karşılaştırma', '▤'],
  ['settings', 'Ayarlar', '⚙'],
];

export default function App() {
  const { page, setPage } = useApp();

  const render = () => {
    switch (page) {
      case 'laboratory':
        return <Laboratory />;
      case 'assembly':
        return <OptimizationPage mode="assembly" />;
      case 'disassembly':
        return <OptimizationPage mode="disassembly" />;
      case 'comparison':
        return <Comparison />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <nav className="sidebar">
        <div className="brand">
          GA WEAPON
          <br />
          <span>ASSEMBLY SIM</span>
        </div>
        {NAV.map(([key, label, icon]) => (
          <button key={key} className={'nav-btn' + (page === key ? ' active' : '')} onClick={() => setPage(key)}>
            <span className="nav-icon">{icon}</span>
            {label}
          </button>
        ))}
        <div className="sidebar-foot">
          Akademik optimizasyon simülasyonu.
          <br />
          Tüm modeller kurgusaldır.
        </div>
      </nav>
      <main className="main">{render()}</main>
    </div>
  );
}