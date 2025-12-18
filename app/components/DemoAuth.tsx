'use client';

import { useEffect } from 'react';

export default function DemoAuth() {
  useEffect(() => {
    // Only run in development and when no token exists
    if (typeof window === 'undefined') return;
    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isDev) return;

    const token = localStorage.getItem('token');
    if (token) return;

    // Fetch demo token
    fetch(`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, '') || 'http://localhost:8000'}/api/auth/demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.access_token) {
          localStorage.setItem('token', data.access_token);
          console.info('Demo token stored in localStorage (development only)');
        }
      })
      .catch((err) => console.warn('Demo auth failed', err));
  }, []);

  return null;
}
