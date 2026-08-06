import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

export default function TrendCharts({ history }) {
  if (!history || history.length === 0) {
    return (
      <div className="glass-panel p-6 flex flex-col items-center justify-center text-center h-64 bg-slate-50/50 border-dashed border-2">
        <Activity className="w-6 h-6 text-slate-400 mb-2 animate-pulse" />
        <p className="text-sm font-medium text-slate-500">Not enough data to render charts. Run a prediction.</p>
      </div>
    );
  }

  // Format data for Recharts (reverse to show oldest to newest left-to-right)
  const chartData = [...history].reverse().map((entry, index) => {
    const date = new Date(entry.createdAt);
    return {
      name: `Test ${index + 1}`,
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      risk: entry.bloom_probability,
      ndci: entry.predicted_ndci
    };
  });

  return (
    <div className="glass-panel p-5">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900">Historical Risk Trend</h2>
        <p className="text-xs text-slate-500">Bloom Probability (%) over recent telemetry tests</p>
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#DC2626" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#DC2626" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#64748B' }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#64748B' }} 
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#0F172A', fontWeight: 'bold' }}
            />
            <Area 
              type="monotone" 
              dataKey="risk" 
              name="Bloom Risk (%)"
              stroke="#DC2626" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRisk)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}