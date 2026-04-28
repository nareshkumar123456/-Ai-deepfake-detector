'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Video,
  Image as ImageIcon,
} from 'lucide-react';

import {
  saveDetection,
  deleteDetection,
} from '@/lib/detectionStorage';

const API_USER = '646915924';
const API_SECRET = 'x7LRLgWi5GNA7zYSLGPct3vV56DLF4da';

export default function UploadDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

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
      form.append('api_user', API_USER);
      form.append('api_secret', API_SECRET);

      try {
        const res = await fetch(
          'https://api.sightengine.com/1.0/check.json',
          { method: 'POST', body: form }
        );

        // Try to parse JSON response
        let data: any;
        try {
          const text = await res.text();
          data = text ? JSON.parse(text) : {};
        } catch (parseError) {
          throw new Error(`Failed to parse API response. Status: ${res.status}`);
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
                          `API returned status ${res.status}`;
          
          // Provide user-friendly error messages for videos
          if (fileType === 'video') {
            if (errorMsg.toLowerCase().includes('format') || 
                errorMsg.toLowerCase().includes('could not be read') ||
                errorMsg.toLowerCase().includes('not supported')) {
              errorMsg = 'Video format not supported. Please convert your video to MP4 format and try again.';
            } else if (res.status === 400 || res.status === 415) {
              errorMsg = 'The video file format is not supported. Please use MP4, MOV, or AVI format.';
            }
          }
          
          throw new Error(errorMsg);
        }

        // Check if status is success
        if (data.status && data.status !== 'success') {
          let errorMsg = getErrorMessage(data) || 
                          getErrorMessage(data?.message) || 
                          getErrorMessage(data?.error) || 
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

