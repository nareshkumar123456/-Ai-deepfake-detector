'use client';

export default function TokenStatus() {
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
