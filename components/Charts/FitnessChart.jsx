import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export default function FitnessChart({ history, height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={history} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
        <CartesianGrid stroke="#1c2c3f" strokeDasharray="3 3" />
        <XAxis dataKey="generation" stroke="#7b8fa3" tick={{ fontSize: 11 }} label={{ value: 'Nesil', position: 'insideBottom', offset: -4, fill: '#7b8fa3', fontSize: 11 }} />
        <YAxis stroke="#7b8fa3" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ background: '#0d1622', border: '1px solid #1e3448', borderRadius: 8, fontSize: 12 }}
          labelFormatter={(l) => `Nesil ${l}`}
          formatter={(v, n) => [Number(v).toFixed(6), n === 'best' ? 'En İyi Fitness' : 'Ortalama Fitness']}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} formatter={(v) => (v === 'best' ? 'En İyi Fitness' : 'Ortalama Fitness')} />
        <Line type="monotone" dataKey="best" stroke="#2fd4c8" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="avg" stroke="#4fa8ff" strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}