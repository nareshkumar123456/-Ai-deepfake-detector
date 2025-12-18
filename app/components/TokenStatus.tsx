 'use client';

 import { useEffect, useState } from 'react';

 export default function TokenStatus() {
   const [token, setToken] = useState<string | null>(null);

   useEffect(() => {
     if (typeof window === 'undefined') return;
     setToken(localStorage.getItem('token'));

     const handler = () => setToken(localStorage.getItem('token'));
     window.addEventListener('storage', handler);
     return () => window.removeEventListener('storage', handler);
   }, []);

   if (!token) {
     return <a href="/(auth)/login" className="btn-outline px-4 py-2">Login</a>;
   }

   return <span className="text-green-300">Demo Auth</span>;
 }
