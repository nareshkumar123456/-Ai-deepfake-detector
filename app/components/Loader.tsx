'use client';

export default function Loader() {
  return (
    <div className="fixed inset-0 bg-dark/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="spinner mx-auto mb-4"></div>
        <p className="text-white font-semibold">Initializing AI Model...</p>
        <p className="text-white/50 text-sm mt-2">Please wait while we load the detection model</p>
      </div>
    </div>
  );
}
