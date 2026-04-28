'use client';

import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar
} from 'recharts';
import { getDetections, DetectionItem } from '@/lib/detectionStorage';

export default function StatisticsPage() {
  const [detections, setDetections] = useState<DetectionItem[]>([]);

  // Update when detection history changes
  useEffect(() => {
    const loadData = () => setDetections(getDetections());
    loadData();

    window.addEventListener('detection:created', loadData);
    return () => window.removeEventListener('detection:created', loadData);
  }, []);

  // Compute summary stats
  const total = detections.length;
  const totalReal = detections.filter(d => !d.is_deepfake).length;
  const totalFake = detections.filter(d => d.is_deepfake).length;
  const avgConfidence =
    total === 0 ? 0 : detections.reduce((sum, d) => sum + d.confidence, 0) / total;

  // Pie chart data
  const detectionStats = [
    { name: 'Real', value: totalReal, color: '#10b981' },
    { name: 'Fake', value: totalFake, color: '#ef4444' },
  ];

  // Accuracy trend (by day)
  const trendData = detections
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map(d => ({
      date: new Date(d.created_at).toLocaleDateString(),
      confidence: d.confidence,
      isFake: d.is_deepfake ? 1 : 0,
    }));

  // Bar chart for real/fake over time
  const typeDistribution = [
    { type: 'Real', count: totalReal },
    { type: 'Fake', count: totalFake },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-4xl font-bold mb-8 text-center">Detection Statistics</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="p-4 bg-slate-900 rounded-xl text-center">
          <p className="text-sm text-slate-400">Total Scans</p>
          <p className="text-3xl font-bold">{total}</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl text-center">
          <p className="text-sm text-slate-400">Real Detections</p>
          <p className="text-3xl font-bold">{totalReal}</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl text-center">
          <p className="text-sm text-slate-400">Fake Detections</p>
          <p className="text-3xl font-bold">{totalFake}</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl text-center">
          <p className="text-sm text-slate-400">Avg Confidence</p>
          <p className="text-3xl font-bold">{avgConfidence.toFixed(1)}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Detection Pie Chart */}
        <div className="p-6 bg-slate-900 rounded-xl">
          <h2 className="font-bold mb-4 text-lg">Detection Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={detectionStats}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {detectionStats.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #6366f1' }}
                labelStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Confidence Trend */}
        <div className="p-6 bg-slate-900 rounded-xl">
          <h2 className="font-bold mb-4 text-lg">Confidence Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #6366f1' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="confidence" stroke="#10b981" name="Confidence" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Real/Fake Bar Chart */}
        <div className="p-6 bg-slate-900 rounded-xl col-span-1 lg:col-span-2">
          <h2 className="font-bold mb-4 text-lg">Real vs Fake Detections</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={typeDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="type" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #6366f1' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
