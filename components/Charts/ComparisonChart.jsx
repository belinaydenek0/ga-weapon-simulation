import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export default function ComparisonChart({ data, dataKeyA, dataKeyB, title, unit }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 12, right: 20, left: 0, bottom: 10 }}>
        <CartesianGrid stroke="#1c2c3f" strokeDasharray="3 3" />
        <XAxis dataKey="name" stroke="#7b8fa3" tick={{ fontSize: 11 }} />
        <YAxis stroke="#7b8fa3" tick={{ fontSize: 11 }} />
        <Tooltip
          contentStyle={{ background: '#0d1622', border: '1px solid #1e3448', borderRadius: 8, fontSize: 12 }}
          formatter={(v) => [Number(v).toFixed(4) + (unit ? ' ' + unit : ''), '']}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey={dataKeyA} name="Model A" fill="#2fd4c8" radius={[4, 4, 0, 0]} />
        <Bar dataKey={dataKeyB} name="Model B" fill="#4fa8ff" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}