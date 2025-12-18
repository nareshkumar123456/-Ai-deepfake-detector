'use client';

import Link from 'next/link';
import { ArrowRight, Video, Upload, Brain, BarChart3, Lock, Zap } from 'lucide-react';

export default function Home() {
  const features = [
    { icon: <Video className="w-10 h-10 text-primary" />, title: 'Real-Time', description: 'Instantly detect deepfakes.', href: '/detection/realtime' },
    { icon: <Upload className="w-10 h-10 text-primary" />, title: 'Upload', description: 'Upload media for analysis.', href: '/detection/upload' },
    { icon: <Brain className="w-10 h-10 text-primary" />, title: 'Training', description: 'Visualize AI training.', href: '/training' },
    { icon: <BarChart3 className="w-10 h-10 text-primary" />, title: 'Stats', description: 'Analytics and trends.', href: '/statistics' },
    { icon: <Lock className="w-10 h-10 text-primary" />, title: 'Secure', description: 'Safe and private.', href: '#' },
    { icon: <Zap className="w-10 h-10 text-primary" />, title: 'Fast', description: 'Optimized AI models.', href: '#' },
  ];

  return (
    <div className="min-h-screen bg-black text-white pt-28 px-6 md:px-12">
      {/* Hero */}
      <section className="text-center py-24">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          Detect Deepfakes <span className="text-primary">with Confidence</span>
        </h1>
        <p className="text-lg text-white/70 mb-10 max-w-2xl mx-auto">
          Advanced AI technology to identify manipulated media. Real-time analysis, high accuracy, and secure processing.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link href="/detection/realtime" className="btn-primary px-6 py-3 flex items-center gap-2">
            Start Detecting <ArrowRight />
          </Link>
          <Link href="/detection/upload" className="btn-outline px-6 py-3">
            Upload Files
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 flex flex-wrap justify-center gap-8">
        {features.map((feature, idx) => (
          <Link
            key={idx}
            href={feature.href}
            className="w-52 h-52 bg-gray-900/50 border border-white/10 rounded-xl flex flex-col items-center justify-center gap-4 text-center hover:scale-105 transition-transform"
          >
            <div className="p-4 bg-primary/20 rounded-full">{feature.icon}</div>
            <h3 className="text-lg font-bold">{feature.title}</h3>
            <p className="text-white/60 text-sm">{feature.description}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
