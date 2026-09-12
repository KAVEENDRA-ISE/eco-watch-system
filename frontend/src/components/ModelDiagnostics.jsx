import { Cpu, Database, Network } from 'lucide-react';

export default function ModelDiagnostics() {
  return (
    <div className="glass-panel p-5">
      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center">
        <Cpu className="w-4 h-4 mr-2 text-sky-500" /> 
        Active ML Engines
      </h3>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center bg-white/60 p-3 rounded-xl border border-slate-100 shadow-sm transition-all hover:bg-white">
          <div className="flex items-center space-x-3">
            <Database className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold text-slate-700">XGBoost (Classifier)</span>
          </div>
          <span className="text-[10px] px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full font-black uppercase tracking-wider">Online</span>
        </div>

        <div className="flex justify-between items-center bg-white/60 p-3 rounded-xl border border-slate-100 shadow-sm transition-all hover:bg-white">
          <div className="flex items-center space-x-3">
            <Network className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold text-slate-700">SVR (Severity Gauge)</span>
          </div>
          <span className="text-[10px] px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full font-black uppercase tracking-wider">Online</span>
        </div>

        <div className="flex justify-between items-center bg-white/60 p-3 rounded-xl border border-slate-100 shadow-sm transition-all hover:bg-white">
          <div className="flex items-center space-x-3">
            <Cpu className="w-4 h-4 text-sky-500" />
            <span className="text-xs font-bold text-slate-700">ERA5 / GEE Fallback</span>
          </div>
          <span className="text-[10px] px-2.5 py-1 bg-sky-100 text-sky-700 rounded-full font-black uppercase tracking-wider">Ready</span>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-200/60">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide text-center">
          Eco-Watch Architecture v1.0
        </p>
      </div>
    </div>
  );
}