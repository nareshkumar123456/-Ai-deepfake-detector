// lib/detectionStorage.ts

export interface DetectionItem {
  id: string;
  file_name: string;
  file_type: string;
  is_deepfake: boolean;
  confidence: number;
  processing_time: number;
  faces_detected: number;
  created_at: string;
  // Optional base64 data URL preview (image or video thumbnail)
  preview?: string | null;
}

const STORAGE_KEY = 'detection_history';

export function getDetections(): DetectionItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveDetection(item: DetectionItem) {
  const existing = getDetections();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([item, ...existing])
  );
  window.dispatchEvent(new Event('detection:created'));
}

// ✅ DELETE SINGLE CARD
export function deleteDetection(id: string) {
  const existing = getDetections();
  const updated = existing.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('detection:deleted'));
}

// (optional)
export function clearDetections() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('detection:cleared'));
}
