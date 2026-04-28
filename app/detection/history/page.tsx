'use client';

import { useEffect, useState } from 'react';
import {
  Clock,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Loader2,
  RefreshCw,
  History,
  Trash2,
  Video,
  Image as ImageIcon,
} from 'lucide-react';

import {
  DetectionItem,
  getDetections,
  deleteDetection,
} from '@/lib/detectionStorage';

export default function DetectionHistoryPage() {
  const [items, setItems] = useState<DetectionItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = () => {
    setLoading(true);
    const data = getDetections();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    loadHistory();

    const handler = () => loadHistory();
    window.addEventListener('detection:created', handler);
    window.addEventListener('detection:deleted', handler);

    return () => {
      window.removeEventListener('detection:created', handler);
      window.removeEventListener('detection:deleted', handler);
    };
  }, []);

  const handleDelete = (id: string) => {
    const ok = confirm('Delete this detection record?');
    if (!ok) return;
    deleteDetection(id);
    loadHistory();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black flex items-center gap-3">
            <History className="text-indigo-400" />
            Forensic Archive
          </h1>
          <button
            onClick={loadHistory}
            className="flex gap-2 items-center px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" size={40} />
          </div>
        )}

        {/* EMPTY */}
        {!loading && items.length === 0 && (
          <p className="text-center text-slate-500">
            No forensic records found.
          </p>
        )}

        {/* CARDS */}
        <div className="space-y-4">
          {items.map((it) => (
            <div
              key={it.id}
              className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 relative"
            >
              {/* DELETE BUTTON */}
              <button
                onClick={() => handleDelete(it.id)}
                className="absolute top-4 right-4 text-red-400 hover:text-red-300 transition"
                title="Delete record"
              >
                <Trash2 size={18} />
              </button>

              <div className="flex justify-between">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center overflow-hidden">
                    {it.preview ? (
                      <img src={it.preview} alt="preview" className="w-full h-full object-cover" />
                    ) : it.file_type?.startsWith('video/') ? (
                      <Video className="text-indigo-400" size={20} />
                    ) : it.file_type?.startsWith('image/') ? (
                      <ImageIcon className="text-indigo-400" size={20} />
                    ) : (
                      <FileText className="text-indigo-400" size={20} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white">
                        {it.file_name}
                      </h3>
                      {it.file_type?.startsWith('video/') && (
                        <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold rounded uppercase">
                          Video
                        </span>
                      )}
                      {it.file_type?.startsWith('image/') && (
                        <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-[10px] font-bold rounded uppercase">
                          Image
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <Clock size={12} />
                      {new Date(it.created_at).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span>Processing: {it.processing_time}s</span>
                      {it.faces_detected > 0 && (
                        <span>• {it.faces_detected} face{it.faces_detected > 1 ? 's' : ''} detected</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                      it.is_deepfake
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}
                  >
                    {it.is_deepfake ? (
                      <ShieldAlert size={14} />
                    ) : (
                      <ShieldCheck size={14} />
                    )}
                    {it.is_deepfake ? 'FAKE' : 'REAL'}
                  </div>
                  <p className="text-sm font-mono mt-1">
                    {(it.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

