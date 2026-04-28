'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Upload,
  FileText,
  BarChart3,
  Lock,
  ShieldCheck,
} from 'lucide-react';

export default function Home() {

  const features = [
    {
      icon: <Upload className="w-8 h-8 text-indigo-400" />,
      title: 'Upload',
      description: 'Deep forensic scan for pre-recorded media.',
      href: '/detection/upload',
    },
    {
      icon: <FileText className="w-8 h-8 text-indigo-400" />,
      title: 'Reports',
      description: 'Generate and export detailed detection reports.',
      href: '/reports',
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-indigo-400" />,
      title: 'Stats',
      description: 'Global trends and detection accuracy logs.',
      href: '/statistics',
    },
    {
      icon: <Lock className="w-8 h-8 text-indigo-400" />,
      title: 'Secure',
      description: 'End-to-end encryption for all media files.',
      href: '#',
    },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-indigo-500/30">
      {/* Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl bg-indigo-600/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8 animate-fade-in">
          <ShieldCheck size={14} />
          AI-Powered Forensic Suite
        </div>

        <h1 className="text-5xl md:text-7xl font-black mb-8 leading-[1.1] tracking-tight">
         AI-Based Deepfake Detection System<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400">
            With Forensic Precision
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          The industry&apos;s most advanced neural network for identifying manipulated media.
          Real-time analysis, spectral checks, and high-fidelity results.
        </p>

        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            href="/detection/upload"
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold flex items-center gap-2 transition-all hover:scale-105 shadow-xl shadow-indigo-600/20"
          >
            Start Detecting <ArrowRight size={20} />
          </Link>

          <Link
            href="/detection/upload"
            className="px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl font-bold transition-all"
          >
            Upload Forensic Media
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative py-20 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <Link
              key={idx}
              href={feature.href}
              className="group p-8 bg-slate-900/40 border border-slate-800/60 rounded-[2.5rem] flex flex-col items-center text-center gap-6 hover:bg-slate-900/60 hover:border-indigo-500/30 transition-all duration-300 backdrop-blur-sm"
            >
              <div className="p-5 bg-indigo-500/5 rounded-3xl border border-indigo-500/10 group-hover:scale-110 transition-transform duration-500 group-hover:bg-indigo-500/10">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2 text-white">
                  {feature.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer Stats */}
      <section className="py-12 border-t border-white/5 text-center">
        <div className="flex justify-center gap-12 text-slate-500 font-mono text-xs uppercase tracking-[0.3em]">
          <div>99.8% Accuracy</div>
          <div>&lt; 2s Latency</div>
          <div>Military Grade Encryption</div>
        </div>
      </section>
    </div>
  );
}
