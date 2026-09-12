import { Activity } from 'lucide-react';

export default function SkeletonLoader({ height = "h-72" }) {
  return (
    <div className={`glass-panel ${height} w-full relative overflow-hidden bg-slate-50/50`}>
      {/* Shimmer effect overlay */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent z-10" />
      
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/50">
        <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
        <Activity className="w-4 h-4 text-slate-300 animate-pulse" />
      </div>
      
      <div className="p-6 space-y-4">
        <div className="h-8 w-1/3 bg-slate-200 rounded animate-pulse" />
        <div className="space-y-2">
          <div className="h-3 w-full bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-5/6 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-4/6 bg-slate-200 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}