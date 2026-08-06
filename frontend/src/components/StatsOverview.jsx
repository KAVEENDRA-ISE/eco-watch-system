import { ActivitySquare, Shield, AlertTriangle, ShieldAlert, Zap, RefreshCw } from 'lucide-react';

export default function StatsOverview({ stats, onRefresh }) {
  const cards = [
    { title: 'Total Tests', value: stats.total_predictions, icon: ActivitySquare, color: 'text-blue-600', bg: 'bg-blue-100', gradient: 'from-white to-blue-50/50 border-blue-100' },
    { title: 'Safe', value: stats.safe, icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-100', gradient: 'from-white to-emerald-50/50 border-emerald-100' },
    { title: 'Warning', value: stats.warning, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100', gradient: 'from-white to-amber-50/50 border-amber-100' },
    { title: 'Critical', value: stats.critical, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-100', gradient: 'from-white to-red-50/50 border-red-100' },
    { title: 'Emergency', value: stats.emergency, icon: Zap, color: 'text-violet-600', bg: 'bg-violet-100', gradient: 'from-white to-violet-50/50 border-violet-100' }
  ];

  return (
    <div className="space-y-3">
      {/* Header & Refresh Button */}
      <div className="flex justify-between items-center px-1">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">System Telemetry Overview</h2>
        <button 
          onClick={onRefresh} 
          className="flex items-center space-x-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>SYNC DATA</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className={`glass-panel p-4 flex items-center space-x-4 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-default bg-gradient-to-br ${card.gradient}`}>
              <div className={`p-3 rounded-xl shadow-inner ${card.bg}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{card.title}</p>
                <h3 className="text-2xl font-black text-slate-900">{card.value}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}