import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Zap,
  Activity,
  TrendingUp,
} from 'lucide-react';

const STATUS_CONFIG = {
  SAFE: {
    icon: ShieldCheck,
    label: 'SAFE',
    accent: 'text-emerald-600',
    accentBg: 'bg-emerald-100',
    panel: 'bg-emerald-50',
    border: 'border-emerald-200',
    bar: 'bg-emerald-500',
    meter: 'bg-emerald-500',
    glow: 'shadow-emerald-100',
    description: 'Low bloom risk detected.',
  },

  WARNING: {
    icon: AlertTriangle,
    label: 'WARNING',
    accent: 'text-amber-600',
    accentBg: 'bg-amber-100',
    panel: 'bg-amber-50',
    border: 'border-amber-200',
    bar: 'bg-amber-500',
    meter: 'bg-amber-500',
    glow: 'shadow-amber-100',
    description: 'Elevated bloom risk detected.',
  },

  CRITICAL: {
    icon: ShieldAlert,
    label: 'CRITICAL',
    accent: 'text-red-600',
    accentBg: 'bg-red-100',
    panel: 'bg-red-50',
    border: 'border-red-200',
    bar: 'bg-red-500',
    meter: 'bg-red-500',
    glow: 'shadow-red-100',
    description: 'High bloom risk detected.',
  },

  EMERGENCY: {
    icon: Zap,
    label: 'EMERGENCY',
    accent: 'text-violet-600',
    accentBg: 'bg-violet-100',
    panel: 'bg-violet-50',
    border: 'border-violet-200',
    bar: 'bg-violet-500',
    meter: 'bg-violet-500',
    glow: 'shadow-violet-100',
    description: 'Critical water-quality anomaly detected.',
  },
};

export default function AlertBanner({ prediction }) {
  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------
  if (!prediction) {
    return (
      <section
        className="glass-panel flex min-h-[17rem] flex-col items-center justify-center border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
          <Activity
            className="h-6 w-6 animate-pulse text-slate-400"
            aria-hidden="true"
          />
        </div>

        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
          Monitoring Status
        </p>

        <h3 className="mt-1 text-base font-bold text-slate-700">
          System Ready
        </h3>

        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          Awaiting telemetry data. Run a prediction to
          evaluate the selected monitoring target.
        </p>
      </section>
    );
  }

  // --------------------------------------------------
  // SAFE DATA EXTRACTION
  // --------------------------------------------------
  const {
    status,
    bloom_probability,
    predicted_ndci,
    recommendation,
  } = prediction;

  const normalizedStatus =
    typeof status === 'string'
      ? status.toUpperCase()
      : 'SAFE';

  const config =
    STATUS_CONFIG[normalizedStatus] ||
    STATUS_CONFIG.SAFE;

  const Icon = config.icon;

  const riskValue = Number(bloom_probability);
  const ndciValue = Number(predicted_ndci);

  const riskScore = Number.isFinite(riskValue)
    ? Math.max(0, Math.min(100, riskValue))
    : 0;

  const ndci = Number.isFinite(ndciValue)
    ? ndciValue
    : 0;

  const action =
    typeof recommendation === 'string' &&
    recommendation.trim()
      ? recommendation
      : 'No additional action information is available.';

  const isHighPriority =
    normalizedStatus === 'CRITICAL' ||
    normalizedStatus === 'EMERGENCY';

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <section
      className={`glass-panel overflow-hidden border ${config.border} shadow-lg ${config.glow} transition-all duration-500`}
      role="alert"
      aria-live={isHighPriority ? 'assertive' : 'polite'}
      aria-atomic="true"
      aria-label={`${normalizedStatus} environmental risk alert`}
    >
      {/* Top status bar */}
      <div
        className={`h-1.5 w-full ${config.bar}`}
        aria-hidden="true"
      />

      <div className={`p-5 sm:p-6 ${config.panel}`}>

        {/* ==============================================
            HEADER
           ============================================== */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

          {/* Status identity */}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-black/5`}
            >
              <Icon
                className={`h-6 w-6 ${config.accent}`}
                aria-hidden="true"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`text-xl font-black tracking-tight ${config.accent}`}
                >
                  {config.label} ALERT
                </h2>

                {isHighPriority && (
                  <span
                    className={`h-2 w-2 animate-pulse rounded-full ${config.bar}`}
                    aria-hidden="true"
                  />
                )}
              </div>

              <p className="mt-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600">
                Status Evaluation
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {config.description}
              </p>
            </div>
          </div>

          {/* Risk score */}
          <div className="sm:min-w-[9rem] sm:text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
              Risk Score
            </p>

            <div
              className={`mt-0.5 text-3xl font-black tracking-tight ${config.accent}`}
              aria-label={`Risk score ${riskScore.toFixed(2)} percent`}
            >
              {riskScore.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* ==============================================
            RISK METER
           ============================================== */}
        <div className="mt-5 rounded-xl border border-white/70 bg-white/65 p-3 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
              Bloom Probability
            </span>

            <span className="text-[10px] font-bold text-slate-500">
              {riskScore.toFixed(1)} / 100
            </span>
          </div>

          <div
            className="h-2.5 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={riskScore}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label={`Bloom probability ${riskScore.toFixed(1)} percent`}
          >
            <div
              className={`h-full rounded-full ${config.meter} transition-all duration-700`}
              style={{ width: `${riskScore}%` }}
            />
          </div>

          <div className="mt-1.5 flex justify-between text-[8px] font-bold uppercase tracking-wider text-slate-400">
            <span>Low</span>
            <span>Elevated</span>
            <span>High</span>
            <span>Extreme</span>
          </div>
        </div>

        {/* ==============================================
            METRICS
           ============================================== */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

          {/* NDCI */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
                  Predicted NDCI
                </p>

                <p className="mt-1 text-2xl font-black tracking-tight text-slate-900">
                  {ndci.toFixed(4)}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                <TrendingUp
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            <p className="mt-2 text-[10px] text-slate-400">
              Continuous severity estimate
            </p>
          </div>

          {/* Action */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
              Action Required
            </p>

            <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
              {action}
            </p>
          </div>
        </div>

        {/* ==============================================
            SCREEN READER SUMMARY
           ============================================== */}
        <p className="sr-only">
          Current environmental risk status is{' '}
          {normalizedStatus}. Bloom probability is{' '}
          {riskScore.toFixed(2)} percent. Predicted NDCI is{' '}
          {ndci.toFixed(4)}. Recommended action:{' '}
          {action}
        </p>
      </div>
    </section>
  );
}