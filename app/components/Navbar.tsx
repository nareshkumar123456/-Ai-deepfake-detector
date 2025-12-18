'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings } from 'lucide-react';
import TokenStatus from './TokenStatus';

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Real-Time', href: '/detection/realtime' },
    { name: 'Upload', href: '/detection/upload' },
    { name: 'History', href: '/detection/history' },
    { name: 'Training', href: '/training' },
    { name: 'Statistics', href: '/statistics' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="fixed top-0 w-full z-50 bg-black/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center bg-primary rounded-lg text-white font-bold text-lg">
              🔍
            </div>
            <span className="text-white font-bold text-xl">DeepFake AI</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex gap-6 items-center">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive(item.href)
                    ? 'text-primary bg-primary/10'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex gap-4 items-center">
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <Settings size={20} className="text-white/70 hover:text-primary" />
            </button>
            <div className="text-sm text-white/70 px-4 py-2 rounded-lg border border-white/10">
              <TokenStatus />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
