import {
  Clock,
  CheckCircle,
  AlertTriangle,
  ShieldAlert,
  Zap,
  Database,
} from 'lucide-react';

const STATUS_CONFIG = {
  SAFE: {
    icon: CheckCircle,
    text: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },

  WARNING: {
    icon: AlertTriangle,
    text: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },

  CRITICAL: {
    icon: ShieldAlert,
    text: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },

  EMERGENCY: {
    icon: Zap,
    text: 'text-violet-700',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    dot: 'bg-violet-500',
  },
};

export default function HistoryTable({ history }) {
  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------
  if (!history || history.length === 0) {
    return (
      <section
        className="glass-panel flex min-h-[14rem] flex-col items-center justify-center border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
          <Database
            className="h-5 w-5 text-slate-400"
            aria-hidden="true"
          />
        </div>

        <h2 className="text-sm font-bold text-slate-700">
          No Prediction History
        </h2>

        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          Prediction events will appear here after the
          Eco-Watch system processes its first telemetry
          request.
        </p>
      </section>
    );
  }

  // --------------------------------------------------
  // STATUS CONFIG
  // --------------------------------------------------
  const getStatusConfig = (status) => {
    const normalized =
      typeof status === 'string'
        ? status.toUpperCase()
        : '';

    return (
      STATUS_CONFIG[normalized] || {
        icon: Database,
        text: 'text-slate-600',
        bg: 'bg-slate-100',
        border: 'border-slate-200',
        dot: 'bg-slate-400',
      }
    );
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <section
      className="glass-panel overflow-hidden"
      aria-labelledby="history-title"
    >
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 px-5 py-4 backdrop-blur-md sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                <Database
                  className="h-4 w-4 text-slate-600"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h2
                  id="history-title"
                  className="text-base font-black tracking-tight text-slate-900"
                >
                  Recent Telemetry Logs
                </h2>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Audit trail of recent prediction events
                </p>
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-right">
            <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
              Displaying
            </p>

            <p className="text-sm font-black text-slate-800">
              {Math.min(history.length, 10)}
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm text-slate-600">
          <caption className="sr-only">
            Recent Eco-Watch prediction and telemetry events
          </caption>

          <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-black uppercase tracking-[0.12em] text-slate-500">
            <tr>
              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                Timestamp
              </th>

              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                Status
              </th>

              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                Risk Score
              </th>

              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                NDCI
              </th>

              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                Water Temp
              </th>

              <th
                scope="col"
                className="px-5 py-3.5 sm:px-6"
              >
                pH Level
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {history.slice(0, 10).map((log, index) => {
              const {
                icon: StatusIcon,
                text,
                bg,
                border,
                dot,
              } = getStatusConfig(log?.status);

              const date = new Date(
                log?.createdAt
              );

              const risk = Number(
                log?.bloom_probability
              );

              const ndci = Number(
                log?.predicted_ndci
              );

              const waterTemp = log?.inputs?.Mean_Temp_C;
              const ph = log?.inputs?.pH_Level;

              const validDate =
                !Number.isNaN(date.getTime());

              const safeRisk = Number.isFinite(risk)
                ? risk
                : null;

              const safeNdci = Number.isFinite(ndci)
                ? ndci
                : null;

              return (
                <tr
                  key={
                    log?._id ||
                    log?.id ||
                    `${log?.createdAt}-${index}`
                  }
                  className="group transition-colors hover:bg-slate-50/80"
                >
                  {/* Timestamp */}
                  <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <Clock
                          className="h-4 w-4 text-slate-500"
                          aria-hidden="true"
                        />
                      </div>

                      <div>
                        {validDate ? (
                          <>
                            <p className="text-xs font-bold text-slate-800">
                              {date.toLocaleDateString()}
                            </p>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                              {date.toLocaleTimeString(
                                [],
                                {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                }
                              )}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-slate-400">
                            Unknown timestamp
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 sm:px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${bg} ${border} ${text}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${dot}`}
                        aria-hidden="true"
                      />

                      <StatusIcon
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />

                      {log?.status || 'UNKNOWN'}
                    </span>
                  </td>

                  {/* Risk */}
                  <td className="px-5 py-4 sm:px-6">
                    {safeRisk !== null ? (
                      <div className="min-w-[95px]">
                        <p className="text-sm font-black text-slate-900">
                          {safeRisk.toFixed(2)}%
                        </p>

                        <div className="mt-1 h-1.5 w-full max-w-[90px] overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-red-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  safeRisk
                                )
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">
                        N/A
                      </span>
                    )}
                  </td>

                  {/* NDCI */}
                  <td className="px-5 py-4 sm:px-6">
                    {safeNdci !== null ? (
                      <span className="font-mono text-xs font-semibold text-slate-600">
                        {safeNdci.toFixed(4)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        N/A
                      </span>
                    )}
                  </td>

                  {/* Water temperature */}
                  <td className="px-5 py-4 sm:px-6">
                    {waterTemp !== undefined &&
                    waterTemp !== null &&
                    waterTemp !== '' ? (
                      <span className="text-xs font-semibold text-slate-700">
                        {waterTemp}°C
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        N/A
                      </span>
                    )}
                  </td>

                  {/* pH */}
                  <td className="px-5 py-4 sm:px-6">
                    {ph !== undefined &&
                    ph !== null &&
                    ph !== '' ? (
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-700">
                        {ph}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        N/A
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[10px] text-slate-400 sm:px-6">
        Showing the most recent 10 prediction events returned
        by the Eco-Watch backend.
      </div>
    </section>
  );
}