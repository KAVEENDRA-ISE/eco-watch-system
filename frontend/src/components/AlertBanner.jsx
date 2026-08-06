import { ShieldCheck, AlertTriangle, ShieldAlert, Zap, Activity } from 'lucide-react';

export default function AlertBanner({ prediction }) {
  if (!prediction) {
    return (
      <div className="glass-panel p-8 flex flex-col items-center justify-center text-center h-48 border-dashed border-2 border-slate-200 bg-slate-50/50">
        <Activity className="w-8 h-8 text-slate-400 mb-3 animate-pulse" />
        <h3 className="text-sm font-semibold text-slate-700">System Ready</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">Awaiting telemetry data. Adjust parameters in the control panel to run a localized prediction.</p>
      </div>
    );
  }

  const { status, bloom_probability, predicted_ndci, recommendation } = prediction;

  const config = {
    SAFE: { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', bar: 'bg-emerald-500' },
    WARNING: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', bar: 'bg-amber-500' },
    CRITICAL: { icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', bar: 'bg-red-500' },
    EMERGENCY: { icon: Zap, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200', bar: 'bg-violet-500' }
  }[status] || config.SAFE;

  const Icon = config.icon;

  return (
    <div className={`glass-panel overflow-hidden border ${config.border} transition-all duration-500`}>
      {/* Top Color Bar */}
      <div className={`h-1.5 w-full ${config.bar}`} />
      
      <div className={`p-6 ${config.bg}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 bg-white rounded-lg shadow-sm border ${config.border}`}>
              <Icon className={`w-6 h-6 ${config.color}`} />
            </div>
            <div>
              <h2 className={`text-xl font-bold uppercase tracking-wide ${config.color}`}>
                {status} ALERT
              </h2>
              <p className="text-xs font-semibold text-slate-600 uppercase mt-0.5 tracking-wider">
                Status Evaluation
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-black text-slate-900">{bloom_probability}%</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk Score</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Predicted NDCI</div>
            <div className="text-lg font-bold text-slate-900 mt-1">{predicted_ndci.toFixed(4)}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Action Required</div>
            <div className="text-sm font-medium text-slate-800 mt-1 leading-snug">{recommendation}</div>
          </div>
        </div>
      </div>
    </div>
  );
}