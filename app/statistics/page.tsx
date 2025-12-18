'use client';

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

const detectionStats = [
  { name: 'Real', value: 4500, color: '#10b981' },
  { name: 'Fake', value: 3200, color: '#ef4444' },
];

const accuracyTrend = [
  { month: 'Jan', accuracy: 88.5, trend: 89 },
  { month: 'Feb', accuracy: 89.2, trend: 90 },
  { month: 'Mar', accuracy: 91.3, trend: 91 },
  { month: 'Apr', accuracy: 92.1, trend: 92 },
  { month: 'May', accuracy: 93.4, trend: 94 },
  { month: 'Jun', accuracy: 94.5, trend: 94.5 },
];

const modelPerformance = [
  { metric: 'Accuracy', value: 94.5 },
  { metric: 'Precision', value: 93.2 },
  { metric: 'Recall', value: 92.8 },
  { metric: 'F1-Score', value: 93.0 },
  { metric: 'Specificity', value: 95.1 },
  { metric: 'Sensitivity', value: 92.3 },
];

const detectionMethods = [
  { method: 'Facial', percentage: 85 },
  { method: 'Eye Movement', percentage: 78 },
  { method: 'Lighting', percentage: 72 },
  { method: 'Audio', percentage: 68 },
  { method: 'Artifacts', percentage: 81 },
  { method: 'Temporal', percentage: 75 },
];

const typeDistribution = [
  { type: 'Face Swap', real: 200, fake: 850 },
  { type: 'Lip Sync', real: 350, fake: 620 },
  { type: 'Expression', real: 450, fake: 480 },
  { type: 'Full Body', real: 380, fake: 670 },
  { type: 'Voice', real: 200, fake: 580 },
];

export default function Statistics() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">Statistics & Analytics</h1>
        <p className="text-xl text-white/60">
          Comprehensive analysis of model performance and detection metrics
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <p className="text-white/60 text-sm mb-2">Overall Accuracy</p>
          <p className="text-4xl font-bold gradient-text">94.5%</p>
          <p className="text-green-400 text-xs mt-2">↑ 2.1% from last month</p>
        </div>
        <div className="card">
          <p className="text-white/60 text-sm mb-2">Total Detections</p>
          <p className="text-4xl font-bold text-secondary">7,700</p>
          <p className="text-white/60 text-xs mt-2">58.4% Real, 41.6% Fake</p>
        </div>
        <div className="card">
          <p className="text-white/60 text-sm mb-2">Active Users</p>
          <p className="text-4xl font-bold text-primary">12,450</p>
          <p className="text-green-400 text-xs mt-2">↑ 15% growth</p>
        </div>
        <div className="card">
          <p className="text-white/60 text-sm mb-2">Avg Confidence</p>
          <p className="text-4xl font-bold text-white">91.2%</p>
          <p className="text-white/60 text-xs mt-2">±8.3% variance</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Detection Distribution */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Detection Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={detectionStats} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} fill="#8884d8" dataKey="value">
                {detectionStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Accuracy Trend */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Accuracy Trend (6 Months)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accuracyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" domain={[85, 95]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="accuracy" stroke="#10b981" name="Current" strokeWidth={2} />
              <Line type="monotone" dataKey="trend" stroke="#6366f1" name="Trend" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Model Performance Radar */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Model Performance Metrics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={modelPerformance}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="metric" stroke="rgba(255,255,255,0.5)" />
              <PolarRadiusAxis stroke="rgba(255,255,255,0.5)" domain={[0, 100]} />
              <Radar name="Score (%)" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Type Distribution */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Deepfake Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={typeDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="type" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="real" stackId="a" fill="#10b981" name="Real" />
              <Bar dataKey="fake" stackId="a" fill="#ef4444" name="Fake" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detection Methods Effectiveness */}
      <div className="card mb-8">
        <h3 className="text-lg font-bold text-white mb-6">Detection Methods Effectiveness</h3>
        <div className="space-y-4">
          {detectionMethods.map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between items-center mb-2">
                <p className="text-white font-medium">{item.method}</p>
                <p className="text-primary font-bold">{item.percentage}%</p>
              </div>
              <div className="w-full bg-dark-secondary rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card">
          <h4 className="font-bold text-white mb-4">Confidence Distribution</h4>
          <div className="space-y-3">
            <div>
              <p className="text-white/60 text-sm">Very High (90-100%)</p>
              <p className="text-2xl font-bold gradient-text">68.5%</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">High (75-90%)</p>
              <p className="text-2xl font-bold text-secondary">24.3%</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">Medium (50-75%)</p>
              <p className="text-2xl font-bold text-white">7.2%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="font-bold text-white mb-4">Error Analysis</h4>
          <div className="space-y-3">
            <div>
              <p className="text-white/60 text-sm">False Positives</p>
              <p className="text-2xl font-bold text-yellow-400">3.1%</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">False Negatives</p>
              <p className="text-2xl font-bold text-orange-400">2.4%</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">Correct Predictions</p>
              <p className="text-2xl font-bold text-green-400">94.5%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="font-bold text-white mb-4">Processing Metrics</h4>
          <div className="space-y-3">
            <div>
              <p className="text-white/60 text-sm">Avg Processing Time</p>
              <p className="text-2xl font-bold text-primary">1.2s</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">Throughput</p>
              <p className="text-2xl font-bold text-primary">2,400/hr</p>
            </div>
            <div>
              <p className="text-white/60 text-sm">System Uptime</p>
              <p className="text-2xl font-bold text-green-400">99.8%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
