'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Filter,
  Download,
  BarChart2,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DetectionItem, getDetections } from '@/lib/detectionStorage';

type FilterType = 'all' | 'real' | 'fake' | 'image' | 'video';

export default function ReportsPage() {
  const [items, setItems] = useState<DetectionItem[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    setItems(getDetections());

    const handler = () => setItems(getDetections());
    window.addEventListener('detection:created', handler);
    window.addEventListener('detection:deleted', handler);

    return () => {
      window.removeEventListener('detection:created', handler);
      window.removeEventListener('detection:deleted', handler);
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'real') return !item.is_deepfake;
      if (filter === 'fake') return item.is_deepfake;
      if (filter === 'image') return item.file_type.startsWith('image/');
      if (filter === 'video') return item.file_type.startsWith('video/');
      return true;
    });
  }, [items, filter]);

  const stats = useMemo(() => {
    const total = items.length;
    const fake = items.filter((i) => i.is_deepfake).length;
    const real = total - fake;
    const avgConfidence =
      total === 0 ? 0 : items.reduce((sum, i) => sum + i.confidence, 0) / total;
    const avgProcessing =
      total === 0
        ? 0
        : items.reduce((sum, i) => sum + i.processing_time, 0) / total;

    return { total, fake, real, avgConfidence, avgProcessing };
  }, [items]);

  const exportCSV = () => {
    if (filteredItems.length === 0) return;

    const header = [
      'ID',
      'Filename',
      'Type',
      'Verdict',
      'Confidence',
      'Processing Time (s)',
      'Faces Detected',
      'Created At',
    ];

    const rows = filteredItems.map((i) => [
      i.id,
      i.file_name,
      i.file_type,
      i.is_deepfake ? 'FAKE' : 'REAL',
      (i.confidence * 100).toFixed(2) + '%',
      i.processing_time.toFixed(2),
      i.faces_detected.toString(),
      new Date(i.created_at).toISOString(),
    ]);

    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detection_reports_${new Date()
      .toISOString()
      .split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <FileText className="text-indigo-400" size={36} />
              Reports
            </h1>
            <p className="text-slate-400">
              Overview of all detections with exportable reports.
            </p>
          </div>

          <button
            onClick={exportCSV}
            disabled={filteredItems.length === 0}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 font-bold text-sm"
          >
            <Download size={18} />
            Export CSV
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400 mb-1">Total Detections</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
              <ShieldAlert className="text-red-400" size={14} /> Fake
            </p>
            <p className="text-2xl font-bold text-red-400">{stats.fake}</p>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
              <ShieldCheck className="text-emerald-400" size={14} /> Real
            </p>
            <p className="text-2xl font-bold text-emerald-400">{stats.real}</p>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
              <BarChart2 className="text-indigo-400" size={14} /> Avg Confidence
            </p>
            <p className="text-2xl font-bold text-indigo-400">
              {(stats.avgConfidence * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Filter size={16} /> Filter:
          </div>
          {(
            [
              ['all', 'All'],
              ['real', 'Real'],
              ['fake', 'Fake'],
              ['image', 'Images'],
              ['video', 'Videos'],
            ] as [FilterType, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                filter === value
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Table */}
        {filteredItems.length === 0 ? (
          <p className="text-center text-slate-500 py-12">
            No detections found for the selected filter.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-900/60">
                <tr className="text-left text-slate-400">
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Verdict</th>
                  <th className="px-4 py-3">Confidence</th>
                  <th className="px-4 py-3">
                    <Clock size={14} className="inline mr-1" />
                    Time (s)
                  </th>
                  <th className="px-4 py-3">Faces</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((i) => (
                  <tr
                    key={i.id}
                    className="border-t border-slate-800 hover:bg-slate-900/50"
                  >
                    <td className="px-4 py-3 max-w-[220px] truncate">
                      {i.file_name}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {i.file_type.startsWith('video/')
                        ? 'Video'
                        : i.file_type.startsWith('image/')
                        ? 'Image'
                        : 'Other'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          i.is_deepfake
                            ? 'bg-red-500/10 text-red-400'
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}
                      >
                        {i.is_deepfake ? (
                          <ShieldAlert size={12} />
                        ) : (
                          <ShieldCheck size={12} />
                        )}
                        {i.is_deepfake ? 'FAKE' : 'REAL'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {(i.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3">{i.processing_time.toFixed(2)}</td>
                    <td className="px-4 py-3">{i.faces_detected}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {new Date(i.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


