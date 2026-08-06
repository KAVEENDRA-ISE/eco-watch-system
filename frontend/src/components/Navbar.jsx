import { Activity, ShieldCheck, ServerCrash } from 'lucide-react';

export default function Navbar({ isOnline }) {
  return (
    <nav className="fixed top-0 w-full z-50 glass-panel rounded-none border-t-0 border-x-0 border-b border-white px-4 py-3">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Logo & Branding */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-100/80 rounded-lg shadow-sm border border-emerald-200">
            <Activity className="h-6 w-6 text-status-safe" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Eco-Watch</h1>
            <p className="text-xs text-slate-500 font-medium">Harmful Algal Bloom Early Warning System</p>
          </div>
        </div>
        
        {/* Live Server Status Indicator */}
        <div className="flex items-center space-x-2 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">
          {isOnline ? (
            <>
              <ShieldCheck className="h-4 w-4 text-status-safe" />
              <span className="text-xs font-semibold text-status-safe tracking-wide uppercase">API Online</span>
              <span className="relative flex h-2 w-2 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-safe opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-status-safe"></span>
              </span>
            </>
          ) : (
            <>
              <ServerCrash className="h-4 w-4 text-status-critical" />
              <span className="text-xs font-semibold text-status-critical tracking-wide uppercase">API Offline</span>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}