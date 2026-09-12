import {
  ActivitySquare,
  Shield,
  AlertTriangle,
  ShieldAlert,
  Zap,
  RefreshCw,
  TrendingUp,
  Gauge,
} from 'lucide-react';

export default function StatsOverview({ stats, onRefresh }) {
  const total = Number(stats?.total_predictions) || 0;
  const safe = Number(stats?.safe) || 0;
  const warning = Number(stats?.warning) || 0;
  const critical = Number(stats?.critical) || 0;
  const emergency = Number(stats?.emergency) || 0;

  const highRisk = critical + emergency;

  const highRiskRate =
    total > 0
      ? ((highRisk / total) * 100).toFixed(1)
      : '0.0';

  const cards = [
    {
      title: 'Total Predictions',
      value: total,
      subtitle: 'All recorded assessments',
      icon: ActivitySquare,
      iconColor: 'text-sky-600',
      iconBg: 'bg-sky-100',
      border: 'border-sky-100',
      glow: 'from-white to-sky-50',
    },
    {
      title: 'Safe',
      value: safe,
      subtitle: 'Low-risk assessments',
      icon: Shield,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
      border: 'border-emerald-100',
      glow: 'from-white to-emerald-50',
    },
    {
      title: 'Warning',
      value: warning,
      subtitle: 'Elevated risk detected',
      icon: AlertTriangle,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
      border: 'border-amber-100',
      glow: 'from-white to-amber-50',
    },
    {
      title: 'Critical',
      value: critical,
      subtitle: 'Immediate inspection',
      icon: ShieldAlert,
      iconColor: 'text-red-600',
      iconBg: 'bg-red-100',
      border: 'border-red-100',
      glow: 'from-white to-red-50',
    },
    {
      title: 'Emergency',
      value: emergency,
      subtitle: 'Safety override active',
      icon: Zap,
      iconColor: 'text-violet-600',
      iconBg: 'bg-violet-100',
      border: 'border-violet-100',
      glow: 'from-white to-violet-50',
    },
  ];

  return (
    <section
      aria-labelledby="telemetry-overview-title"
      className="space-y-4"
    >
      {/* ---------------------------------------------
          SECTION HEADER
         --------------------------------------------- */}
      <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              Monitoring System
            </p>
          </div>

          <h2
            id="telemetry-overview-title"
            className="mt-1 text-lg font-black tracking-tight text-slate-900"
          >
            Environmental Telemetry Overview
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Live summary of Eco-Watch prediction activity
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="group flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-900 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 active:scale-95"
          aria-label="Synchronize dashboard data"
        >
          <RefreshCw
            className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180"
            aria-hidden="true"
          />

          <span>Sync Data</span>
        </button>
      </div>

      {/* ---------------------------------------------
          KPI CARDS
         --------------------------------------------- */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className={`group relative overflow-hidden rounded-2xl border ${card.border} bg-gradient-to-br ${card.glow} p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
            >
              {/* Decorative glow */}
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-white/70 blur-2xl transition-transform duration-500 group-hover:scale-125"
                aria-hidden="true"
              />

              {/* Card content */}
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg} shadow-inner`}
                  >
                    <Icon
                      className={`h-5 w-5 ${card.iconColor}`}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Tiny status indicator */}
                  <span
                    className={`h-2 w-2 rounded-full ${card.iconColor.replace(
                      'text-',
                      'bg-'
                    )}`}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {card.title}
                  </p>

                  <p className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                    {card.value}
                  </p>

                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* ---------------------------------------------
          SECONDARY INSIGHT STRIP
         --------------------------------------------- */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {/* High-risk summary */}
        <div className="glass-panel group relative overflow-hidden border border-red-100 bg-gradient-to-r from-white to-red-50/70 p-4">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-red-100/50 blur-2xl transition-transform duration-500 group-hover:scale-125"
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100">
                <TrendingUp
                  className="h-5 w-5 text-red-600"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  High-Risk Events
                </p>

                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  Critical + Emergency
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-black text-red-600">
                {highRisk}
              </p>

              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                events
              </p>
            </div>
          </div>
        </div>

        {/* Risk rate */}
        <div className="glass-panel group relative overflow-hidden border border-slate-200 bg-gradient-to-r from-white to-slate-50 p-4">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-sky-100/50 blur-2xl transition-transform duration-500 group-hover:scale-125"
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100">
                <Gauge
                  className="h-5 w-5 text-sky-600"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  High-Risk Rate
                </p>

                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  Share of all predictions
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-black text-slate-900">
                {highRiskRate}%
              </p>

              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                risk ratio
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}