'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  FileText,
  Shield,
  Search,
  Database,
  BarChart2,
  LogOut,
  ChevronDown,
} from 'lucide-react';

import { getUser, isAuthenticated, logoutUser } from '@/lib/localauth';

function TokenStatus() {
  const tokens = 850;
  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
      <span className="font-mono font-bold text-white">{tokens}</span>
      <span className="text-[10px] uppercase tracking-tighter text-slate-500">
        Credits
      </span>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  // 🔐 Load auth state on mount
  useEffect(() => {
    if (isAuthenticated()) {
      const storedUser = getUser();
      if (storedUser) {
        setUser({
          name: storedUser.name,
          email: storedUser.email,
        });
      }
    } else {
      setUser(null);
    }
  }, []);

  const navItems = [
    { name: 'Home', href: '/', icon: Shield },
    { name: 'Upload', href: '/detection/upload', icon: Search },
    { name: 'History', href: '/detection/history', icon: Database },
    { name: 'Statistics', href: '/statistics', icon: BarChart2 },
    { name: 'Reports', href: '/reports', icon: FileText },
  ];

  const isActive = (href: string) => pathname === href;

  // 🚪 Logout handler
  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setIsProfileOpen(false);
    router.push('/');
  };

  return (
    <nav className="fixed top-0 w-full z-[100] bg-[#020617]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-20">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              <Search size={22} strokeWidth={3} />
            </div>
            <div className="flex flex-col">
              <span className="text-white font-black text-lg uppercase tracking-tighter">
                AI
              </span>
              <span className="text-indigo-400 font-bold text-[10px] tracking-[0.2em]">
                deepfake detector
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex gap-1 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'text-white bg-white/10'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon size={14} className={active ? 'text-indigo-400' : 'text-slate-500'} />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Right Section */}
          <div className="flex gap-4 items-center">
            {user ? (
              <>
                <div className="hidden sm:block bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl">
                  <TokenStatus />
                </div>

                {/* Profile */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-1 pr-3 bg-slate-900 border border-slate-800 rounded-full hover:border-indigo-500"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-bold text-xs">
                      {user.name.charAt(0)}
                    </div>
                    <ChevronDown
                      size={14}
                      className={`text-slate-500 transition-transform ${
                        isProfileOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2">
                      <div className="px-3 py-2 mb-2">
                        <p className="text-xs font-bold text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {user.email}
                        </p>
                      </div>

                      <div className="h-px bg-slate-800 mb-2" />

                      {/* <button className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-lg">
                        <Settings size={14} /> Settings
                      </button> */}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-400/10 rounded-lg"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Guest */
              <div className="flex items-center gap-2">
                <div className="hidden sm:block bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl">
                  <TokenStatus />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
