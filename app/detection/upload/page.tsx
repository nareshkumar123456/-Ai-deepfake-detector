'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Video,
  Image as ImageIcon,
} from 'lucide-react';

import {
  saveDetection,
  deleteDetection,
} from '@/lib/detectionStorage';


export default function UploadDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Clean up preview URL when component unmounts or file changes
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // 🔒 API CALL — RUNS ONLY ONCE PER FILE
  useEffect(() => {
    if (!file || loading) return;

    const analyze = async () => {
      setLoading(true);
      setError(null);
      setWarning(null);
      setResult(null);

      // Check file size (max 50MB for videos, 10MB for images)
      const maxSize = fileType === 'video' ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        setError(`File is too large. Maximum size: ${(maxSize / 1024 / 1024).toFixed(0)}MB for ${fileType === 'video' ? 'videos' : 'images'}`);
        setLoading(false);
        return;
      }

      const startTime = performance.now();

      const form = new FormData();
      form.append('media', file);
      form.append('models', 'genai,deepfake');

      try {
        const res = await fetch('/api/sightengine/check', { method: 'POST', body: form });

        // Read raw response text and try to parse JSON
        let data: any;
        let rawText = '';
        try {
          rawText = await res.text();
          data = rawText ? JSON.parse(rawText) : {};
        } catch (parseError) {
          // Log parse failure with raw snippet for debugging
          console.error('Sightengine API parse error', {
            status: res.status,
            statusText: res.statusText,
            contentType: res.headers.get('content-type'),
            rawBodySnippet: rawText?.slice(0, 1000),
          });

          throw new Error(
            `Failed to parse API response (status ${res.status}). Response body: ${rawText ? rawText.slice(0, 500) : '<empty>'}`
          );
        }

        // Helper function to safely extract error message
        const getErrorMessage = (errorData: any): string | null => {
          if (typeof errorData === 'string' && errorData.trim()) return errorData;
          if (errorData?.message && typeof errorData.message === 'string' && errorData.message.trim()) return errorData.message;
          if (errorData?.error) {
            if (typeof errorData.error === 'string' && errorData.error.trim()) return errorData.error;
            if (errorData.error?.message && typeof errorData.error.message === 'string' && errorData.error.message.trim()) return errorData.error.message;
          }
          return null;
        };

        // Check for API errors
        if (!res.ok) {
          let errorMsg = getErrorMessage(data) ??
                         getErrorMessage(data?.message) ??
                         getErrorMessage(data?.error) ??
                         `API returned status ${res.status} ${res.statusText}`;

          // Log full API response for debugging (include raw body snippet and headers)
          console.error('Sightengine API error', {
            status: res.status,
            statusText: res.statusText,
            contentType: res.headers.get('content-type'),
            body: data,
            rawBodySnippet: rawText?.slice(0, 1000),
          });

          // Friendly messages for common HTTP statuses
          if (res.status === 401 || res.status === 403) {
            errorMsg = 'Authentication failed. Please verify Sightengine API credentials (api_user/api_secret).';
          } else if (res.status === 429) {
            errorMsg = 'Rate limited by Sightengine API. Please try again later.';
          } else if (res.status >= 500) {
            errorMsg = 'Sightengine service error. Please try again later.';
          }

          // Provide user-friendly error messages for videos with suggested fix
          if (fileType === 'video') {
            if (errorMsg.toLowerCase().includes('format') ||
                errorMsg.toLowerCase().includes('could not be read') ||
                errorMsg.toLowerCase().includes('not supported') ||
                res.status === 400 || res.status === 415) {
              errorMsg = 'Video format not supported. Please convert your video to MP4 (H.264 video + AAC audio) and try again. Example: `ffmpeg -i input.mov -c:v libx264 -c:a aac output.mp4`';
            }
          }

          throw new Error(errorMsg);
        }

        // Check if status is success
        if (data.status && data.status !== 'success') {
          let errorMsg = getErrorMessage(data) ?? 
                          getErrorMessage(data?.message) ?? 
                          getErrorMessage(data?.error) ?? 
                          'Detection failed';
          
          // Provide user-friendly error messages
          if (fileType === 'video' && errorMsg.toLowerCase().includes('format')) {
            errorMsg = 'Video format not supported by the API. Please try converting your video to MP4 format.';
          } else if (fileType === 'video' && errorMsg.toLowerCase().includes('could not be read')) {
            errorMsg = 'The video file could not be processed. Please ensure the video is in MP4, MOV, or AVI format and try again.';
          }
          
          throw new Error(errorMsg);
        }

        // Check if we have the expected data structure
        if (!data.type) {
          throw new Error('Invalid response format from API. Missing type data.');
        }

        setResult(data);

        const aiScore = data.type?.ai_generated ?? 0;
        const deepfakeScore = data.type?.deepfake ?? 0;

        // Create a small preview data URL for history (image or first video frame)
        let previewData: string | null = null;
        try {
          if (fileType === 'image') {
            previewData = await new Promise<string | null>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          } else if (fileType === 'video') {
            previewData = await new Promise<string | null>((resolve) => {
              const url = URL.createObjectURL(file);
              const v = document.createElement('video');
              v.preload = 'metadata';
              v.src = url;
              v.muted = true;
              v.playsInline = true;

              const cleanup = () => {
                try { URL.revokeObjectURL(url); } catch {};
              };

              const onError = () => {
                cleanup();
                resolve(null);
              };

              v.addEventListener('loadeddata', () => {
                try {
                  const seekTo = Math.min(0.5, (v.duration && v.duration > 0) ? Math.min(0.5, v.duration / 2) : 0);
                  v.currentTime = seekTo;
                } catch (e) {
                  // ignore
                }
              });

              v.addEventListener('seeked', () => {
                try {
                  const canvas = document.createElement('canvas');
                  const maxW = 320;
                  const scale = v.videoWidth ? Math.max(1, v.videoWidth / maxW) : 1;
                  const w = Math.min(v.videoWidth || maxW, maxW);
                  const h = v.videoHeight ? Math.round((v.videoHeight || 180) / scale) : 180;
                  canvas.width = w;
                  canvas.height = h;
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(v, 0, 0, w, h);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    resolve(dataUrl);
                  } else {
                    resolve(null);
                  }
                } catch (e) {
                  resolve(null);
                } finally {
                  cleanup();
                }
              });

              v.addEventListener('error', onError);

              // Fallback timeout in case events don't fire
              setTimeout(() => {
                cleanup();
                resolve(null);
              }, 3000);
            });
          }
        } catch (e) {
          previewData = null;
        }

        saveDetection({
          id: data.request?.id || Date.now().toString(),
          file_name: file.name,
          file_type: file.type,
          is_deepfake: aiScore > 0.5 || deepfakeScore > 0.5,
          confidence: Math.max(aiScore, deepfakeScore),
          processing_time: Number(
            ((performance.now() - startTime) / 1000).toFixed(2)
          ),
          faces_detected: data.faces?.length || 1,
          created_at: new Date().toISOString(),
          preview: previewData,
        });
      } catch (err: any) {
        console.error('Detection error:', err);
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setLoading(false);
        if (inputRef.current) inputRef.current.value = '';
      }
    };

    analyze();
  }, [file, fileType]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-10">
      <h1 className="text-4xl font-bold mb-6 text-center">
        AI / Deepfake Detection
      </h1>

      {/* UPLOAD */}
      <label
        className={`block border-2 border-dashed p-10 rounded-xl text-center transition
          ${
            loading
              ? 'border-slate-800 opacity-50 cursor-not-allowed'
              : 'border-slate-700 hover:border-indigo-400'
          }
        `}
      >
        <Upload className="mx-auto mb-4 text-indigo-400" size={40} />
        <p>{loading ? 'Analyzing...' : 'Upload Image or Video'}</p>
        <p className="text-sm text-slate-400 mt-2">
          Images: JPG, PNG, GIF | Videos: MP4, MOV, AVI (max 50MB)
        </p>

        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/*,video/*"
          disabled={loading}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              const selectedFile = e.target.files[0];
              setError(null);
              
              // Determine file type by extension first (more reliable)
              const fileExtension = selectedFile.name.toLowerCase().split('.').pop();
              const videoExtensions = ['mp4', 'mov', 'avi', 'mpeg', 'mpg', 'webm', 'mkv'];
              const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
              
              // Check by extension first, then MIME type
              const isVideoByExt = videoExtensions.includes(fileExtension || '');
              const isImageByExt = imageExtensions.includes(fileExtension || '');
              const isVideoByType = selectedFile.type.startsWith('video/');
              const isImageByType = selectedFile.type.startsWith('image/');
              
              const isVideo = isVideoByExt || isVideoByType;
              const isImage = isImageByExt || isImageByType;
              
              if (isVideo) {
                setFileType('video');
                const containerOk = ['mp4','mov','avi'].includes(fileExtension || '');
                if (!containerOk) {
                  setWarning('This video container may not be supported by the API. Try converting to MP4 (H.264 + AAC). Example: `ffmpeg -i input.webm -c:v libx264 -c:a aac output.mp4`');
                } else {
                  setWarning(null);
                }
              } else if (isImage) {
                setFileType('image');
              } else {
                setError('Unsupported file type. Please upload an image (JPG, PNG, GIF) or video (MP4, MOV, AVI) file.');
                setFile(null);
                setFileType(null);
                setPreview(null);
                if (inputRef.current) inputRef.current.value = '';
                return;
              }
              
              setFile(selectedFile);
              
              // Create preview URL
              const previewUrl = URL.createObjectURL(selectedFile);
              setPreview(previewUrl);
            }
          }}
        />
      </label>

      {/* FILE PREVIEW */}
      {preview && (
        <div className="mt-6 flex justify-center">
          <div className="relative max-w-2xl w-full">
            {fileType === 'image' && (
              <img
                src={preview}
                alt="Uploaded image preview"
                className="w-full h-auto rounded-xl border-2 border-slate-700 shadow-lg"
              />
            )}
            {fileType === 'video' && (
              <video
                ref={videoRef}
                src={preview}
                controls
                className="w-full h-auto rounded-xl border-2 border-slate-700 shadow-lg"
              >
                Your browser does not support the video tag.
              </video>
            )}
            <div className="mt-2 flex items-center justify-center gap-2">
              {fileType === 'image' && <ImageIcon className="text-slate-400" size={16} />}
              {fileType === 'video' && <Video className="text-slate-400" size={16} />}
              <p className="text-sm text-slate-400 text-center">
                {file?.name}
              </p>
              {file && (
                <span className="text-xs text-slate-500">
                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="mt-6 text-indigo-400 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin" />
            <span>Analyzing {fileType === 'video' ? 'video' : 'image'} with Sightengine...</span>
          </div>
          <p className="text-sm text-slate-500">
            This may take a few moments, especially for videos
          </p>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="mt-6 text-red-400 flex gap-2 justify-center">
          <AlertCircle /> {error}
        </div>
      )}

      {/* WARNING */}
      {warning && (
        <div className="mt-4 text-yellow-400 flex gap-2 justify-center">
          <AlertTriangle /> {warning}
        </div>
      )}

      {/* RESULT CARD */}
      {result && (
        <div className="mt-8 bg-slate-900 p-6 rounded-xl max-w-xl mx-auto relative">
          {/* DELETE BUTTON */}
          <button
            onClick={() => {
              if (result.request?.id) {
                deleteDetection(result.request.id);
              }
              setResult(null);
              setFile(null);
              setFileType(null);
              if (preview) {
                URL.revokeObjectURL(preview);
                setPreview(null);
              }
            }}
            className="absolute top-4 right-4 text-red-400 hover:text-red-300"
            title="Delete result"
          >
            <Trash2 size={18} />
          </button>

          <h3 className="font-bold mb-4 text-xl">Detection Result</h3>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>AI Generated Score:</span>
              <b className="text-indigo-400">
                {(result.type.ai_generated * 100).toFixed(2)}%
              </b>
            </div>

            <div className="flex justify-between items-center">
              <span>Deepfake Score:</span>
              <b className="text-indigo-400">
                {(result.type.deepfake * 100).toFixed(2)}%
              </b>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-lg bg-slate-800">
            <p className="text-center font-bold text-lg flex items-center justify-center gap-2">
              {result.type.ai_generated > 0.5 ||
              result.type.deepfake > 0.5 ? (
                <>
                  <AlertCircle className="text-red-400" size={24} />
                  <span className="text-red-400">
                    AI Generated {fileType === 'video' ? 'Video' : 'Image'}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="text-emerald-400" size={24} />
                  <span className="text-emerald-400">
                    Human Generated {fileType === 'video' ? 'Video' : 'Image'}
                  </span>
                </>
              )}
            </p>
            <p className="text-center text-sm text-slate-400 mt-2">
              {result.type.ai_generated > 0.5 ||
              result.type.deepfake > 0.5
                ? `This ${fileType === 'video' ? 'video' : 'image'} appears to be artificially generated`
                : `This ${fileType === 'video' ? 'video' : 'image'} appears to be authentic and human-generated`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

