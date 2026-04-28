'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={48} className="text-red-400" />
          </div>
        </div>

        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-4">Page Not Found</h2>

        <p className="text-xl text-white/60 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold flex items-center gap-2 transition-colors">
            <ArrowLeft size={20} /> Back to Home
          </Link>
          <Link href="/detection/upload" className="px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center gap-2 transition-colors border border-slate-700">
            Start Detection
          </Link>
        </div>

        {/* Suggestion Links */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          <Link href="/" className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl text-center hover:border-indigo-500 transition-colors">
            <p className="text-white font-semibold">Home</p>
            <p className="text-slate-400 text-sm">Go to homepage</p>
          </Link>
          <Link href="/detection/upload" className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl text-center hover:border-indigo-500 transition-colors">
            <p className="text-white font-semibold">Upload</p>
            <p className="text-slate-400 text-sm">File analysis</p>
          </Link>
          <Link href="/detection/history" className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl text-center hover:border-indigo-500 transition-colors">
            <p className="text-white font-semibold">History</p>
            <p className="text-slate-400 text-sm">View past results</p>
          </Link>
          <Link href="/statistics" className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl text-center hover:border-indigo-500 transition-colors">
            <p className="text-white font-semibold">Statistics</p>
            <p className="text-slate-400 text-sm">View analytics</p>
          </Link>
        </div>

        {/* Helpful Text */}
        <div className="mt-12 p-6 glass rounded-xl max-w-md mx-auto">
          <p className="text-white/60 text-sm">
            If you believe this is a mistake, please{' '}
            <Link href="#" className="text-primary hover:underline">
              contact support
            </Link>
            . We're here to help!
          </p>
        </div>
      </div>
    </div>
  );
}
