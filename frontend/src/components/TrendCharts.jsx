import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Activity } from 'lucide-react';

export default function TrendCharts({ history }) {
  if (!history || history.length === 0) {
    return (
      <div
        className="glass-panel flex h-64 flex-col items-center justify-center border-2 border-dashed bg-slate-50/50 p-6 text-center"
        role="status"
        aria-live="polite"
      >
        <Activity
          className="mb-3 h-7 w-7 animate-pulse text-slate-400"
          aria-hidden="true"
        />

        <p className="text-sm font-medium text-slate-500">
          Not enough data to render charts.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Run a prediction to populate the historical risk trend.
        </p>
      </div>
    );
  }

  const chartData = [...history]
    .reverse()
    .map((entry, index) => {
      const date = new Date(entry.createdAt);

      return {
        name: `Test ${index + 1}`,
        time: date.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        risk: Number(entry.bloom_probability) || 0,
        ndci: Number(entry.predicted_ndci) || 0,
      };
    });

  return (
    <section
      className="glass-panel p-5"
      aria-labelledby="historical-risk-title"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2
            id="historical-risk-title"
            className="text-base font-bold text-slate-900"
          >
            Historical Risk Trend
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Bloom Probability (%) over recent telemetry tests
          </p>
        </div>

        <div className="shrink-0 rounded-lg border border-slate-200 bg-white/70 px-2.5 py-1.5 text-right">
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            Records
          </p>

          <p className="text-sm font-black text-slate-800">
            {chartData.length}
          </p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="colorRisk"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#DC2626"
                  stopOpacity={0.3}
                />

                <stop
                  offset="95%"
                  stopColor="#DC2626"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: '#64748B',
              }}
              dy={10}
              minTickGap={24}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: '#64748B',
              }}
              domain={[0, 100]}
              width={40}
            />

            <Tooltip
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                boxShadow:
                  '0 10px 25px -5px rgb(15 23 42 / 0.12)',
              }}
              labelStyle={{
                color: '#64748B',
                fontSize: '11px',
                fontWeight: 600,
              }}
              itemStyle={{
                color: '#0F172A',
                fontWeight: 'bold',
              }}
              formatter={(value) => [
                `${Number(value).toFixed(2)}%`,
                'Bloom Risk',
              ]}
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
              dot={false}
              activeDot={{
                r: 5,
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full bg-red-500"
            aria-hidden="true"
          />

          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Bloom Probability
          </span>
        </div>

        <span className="text-[10px] text-slate-400">
          0–100%
        </span>
      </div>
    </section>
  );
}