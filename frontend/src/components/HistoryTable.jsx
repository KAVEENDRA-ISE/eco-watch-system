import { Clock, CheckCircle, AlertTriangle, XCircle, Zap } from 'lucide-react';

export default function HistoryTable({ history }) {
  if (!history || history.length === 0) {
    return null;
  }

  const getStatusConfig = (status) => {
    switch (status) {
      case 'SAFE': return { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100' };
      case 'WARNING': return { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100' };
      case 'CRITICAL': return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' };
      case 'EMERGENCY': return { icon: Zap, color: 'text-violet-600', bg: 'bg-violet-100' };
      default: return { icon: CheckCircle, color: 'text-slate-600', bg: 'bg-slate-100' };
    }
  };

  return (
    <div className="glass-panel overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-white">
        <h2 className="text-base font-bold text-slate-900">Recent Telemetry Logs</h2>
        <p className="text-xs text-slate-500">Audit trail of the last prediction events stored in the database.</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500">
            <tr>
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Risk Score</th>
              <th className="px-6 py-4">NDCI</th>
              <th className="px-6 py-4">Water Temp</th>
              <th className="px-6 py-4">pH Level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {history.slice(0, 10).map((log, index) => {
              const { icon: Icon, color, bg } = getStatusConfig(log.status);
              const date = new Date(log.createdAt);
              
              return (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 text-slate-900 font-medium">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{date.toLocaleDateString()}</span>
                      <span className="text-slate-400 text-xs">{date.toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${bg} ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      <span>{log.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">{log.bloom_probability}%</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{log.predicted_ndci.toFixed(4)}</td>
                  
                  {/* FIX: Correctly mapping into the nested 'inputs' object */}
                  <td className="px-6 py-4">{log.inputs?.Mean_Temp_C ? `${log.inputs.Mean_Temp_C}°C` : 'N/A'}</td>
                  <td className="px-6 py-4">{log.inputs?.pH_Level ?? 'N/A'}</td>
                  
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}