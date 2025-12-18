'use client';

import { useEffect, useState } from 'react';
import { detectionAPI } from '@/lib/api';

interface DetectionItem {
  id: number | string;
  user_id: number;
  file_name: string;
  file_type: string;
  is_deepfake: boolean;
  confidence: number;
  processing_time: number;
  faces_detected: number;
  analysis_details?: string;
  created_at: string;
}

export default function DetectionHistoryPage() {
  const [items, setItems] = useState<DetectionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await detectionAPI.getDetectionHistory();
      const data = res.data;
      if (data && Array.isArray(data.items)) {
        setItems(data.items);
      } else if (Array.isArray(res.data)) {
        // fallback if backend returns raw list
        setItems(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load history', err);
      if (err.response?.status === 401) {
        setError('Not authenticated. Please login or enable demo auth on localhost.');
      } else {
        setError(err.message || 'Failed to load detection history');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();

    const handler = () => {
      loadHistory();
    };

    window.addEventListener('detection:created', handler as EventListener);
    return () => window.removeEventListener('detection:created', handler as EventListener);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Detection History</h1>
        <p className="text-white/70">List of your past detections (most recent first).</p>
      </div>

      {loading && <div className="text-white/60">Loading...</div>}
      {error && <div className="text-red-400">{error}</div>}

      {!loading && !error && (
        <div className="space-y-4">
          {items.length === 0 && <div className="text-white/60">No detection records found.</div>}

          {items.map((it) => (
            <div key={String(it.id)} className="card">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-white font-semibold">{it.file_name || `Detection #${it.id}`}</p>
                  <p className="text-white/60 text-sm">{it.file_type?.toUpperCase() || 'N/A'}</p>
                  <p className="text-white/70 text-xs mt-2">{new Date(it.created_at).toLocaleString()}</p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-lg {it.is_deepfake ? 'text-red-400' : 'text-green-400'}">
                    {it.is_deepfake ? '🚨 LIKELY FAKE' : '✅ LIKELY REAL'}
                  </p>
                  <p className="text-white/70 text-sm">Confidence: {(it.confidence * 100).toFixed(1)}%</p>
                  <p className="text-white/60 text-xs">Faces: {it.faces_detected}</p>
                </div>
              </div>

              {it.analysis_details && (
                <details className="mt-3 text-sm text-white/60">
                  <summary className="cursor-pointer">View analysis details</summary>
                  <pre className="whitespace-pre-wrap mt-2 bg-black/30 p-3 rounded">{it.analysis_details}</pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
