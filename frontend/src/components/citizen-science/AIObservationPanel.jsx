import {
    Brain,
    CheckCircle2,
    Droplets,
    Eye,
    LoaderCircle,
    Sparkles,
    Waves,
    AlertTriangle,
} from 'lucide-react';

function confidenceLabel(value) {
    if (value >= 0.8) {
        return 'High confidence';
    }

    if (value >= 0.6) {
        return 'Moderate confidence';
    }

    return 'Low confidence';
}

function confidencePercent(value) {
    return `${Math.round(value * 100)}%`;
}

function DetectionRow({
    label,
    detected,
    confidence,
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-slate-800">
                        {label}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {confidenceLabel(
                            confidence
                        )}
                    </p>
                </div>

                <div className="text-right">
                    <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                            detected
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                        }`}
                    >
                        {detected
                            ? 'Detected'
                            : 'Not detected'}
                    </span>

                    <p className="mt-1 text-xs font-semibold text-slate-500">
                        {confidencePercent(
                            confidence
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function AIObservationPanel({
    analysis,
    analyzing,
    error,
}) {
    if (analyzing) {
        return (
            <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-emerald-100 p-3">
                        <Brain className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold text-slate-900">
                                Analyzing Photo
                            </h2>

                            <LoaderCircle className="h-4 w-4 animate-spin text-emerald-600" />
                        </div>

                        <p className="mt-1 text-sm text-slate-600">
                            Eco-Watch is examining the visible
                            environmental characteristics in the image.
                        </p>
                    </div>
                </div>

                <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-2/3 animate-pulse rounded-full bg-emerald-500" />
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="glass-panel rounded-2xl border border-red-200 bg-red-50/70 p-6 shadow-sm">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                    <div>
                        <h2 className="text-base font-bold text-red-900">
                            AI Analysis Failed
                        </h2>

                        <p className="mt-1 text-sm text-red-700">
                            {error}
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    if (!analysis) {
        return null;
    }

    return (
        <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

            {/* =================================================
                HEADER
                ================================================= */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-100 p-3">
                        <Brain className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold text-slate-900">
                                AI Visual Analysis
                            </h2>

                            <Sparkles className="h-4 w-4 text-emerald-500" />
                        </div>

                        <p className="text-sm text-slate-500">
                            Computer-vision observations from your photo
                        </p>
                    </div>
                </div>

                <div className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    Overall confidence:{' '}
                    {confidencePercent(
                        analysis.overall_confidence
                    )}
                </div>
            </div>

            {/* =================================================
                QUICK VISUAL SUMMARY
                ================================================= */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                    <div className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-emerald-600" />

                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Water colour
                        </span>
                    </div>

                    <p className="mt-2 text-lg font-bold capitalize text-slate-900">
                        {analysis.water_color.replace(
                            '_',
                            ' '
                        )}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                    <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-emerald-600" />

                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Visual clarity
                        </span>
                    </div>

                    <p className="mt-2 text-lg font-bold capitalize text-slate-900">
                        {analysis.visual_clarity.replace(
                            '_',
                            ' '
                        )}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                    <div className="flex items-center gap-2">
                        <Waves className="h-4 w-4 text-emerald-600" />

                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Turbidity appearance
                        </span>
                    </div>

                    <p className="mt-2 text-lg font-bold capitalize text-slate-900">
                        {analysis.turbidity_appearance.replace(
                            '_',
                            ' '
                        )}
                    </p>
                </div>

            </div>

            {/* =================================================
                DETECTIONS
                ================================================= */}
            <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Visual Indicators
                    </h3>

                    <span className="text-xs text-slate-500">
                        AI observations
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

                    <DetectionRow
                        label="Visible algae"
                        detected={
                            analysis.visible_algae.detected
                        }
                        confidence={
                            analysis.visible_algae.confidence
                        }
                    />

                    <DetectionRow
                        label="Surface scum"
                        detected={
                            analysis.surface_scum.detected
                        }
                        confidence={
                            analysis.surface_scum.confidence
                        }
                    />

                    <DetectionRow
                        label="Foam"
                        detected={
                            analysis.foam.detected
                        }
                        confidence={
                            analysis.foam.confidence
                        }
                    />

                    <DetectionRow
                        label="Floating material"
                        detected={
                            analysis.floating_material
                                .detected
                        }
                        confidence={
                            analysis.floating_material
                                .confidence
                        }
                    />

                </div>
            </div>

            {/* =================================================
                SURFACE CONDITION
                ================================================= */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-white/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Surface condition
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                    {analysis.surface_condition.replace(
                        /_/g,
                        ' '
                    )}
                </p>
            </div>

            {/* =================================================
                AI NOTES
                ================================================= */}
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    AI observation
                </p>

                <p className="mt-2 text-sm leading-6 text-emerald-950">
                    {analysis.notes}
                </p>
            </div>

            {/* =================================================
                LIMITATIONS
                ================================================= */}
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                    Important limitation
                </p>

                <p className="mt-2 text-sm leading-6 text-amber-950">
                    {analysis.limitations}
                </p>
            </div>

            {/* =================================================
                REVIEW MESSAGE
                ================================================= */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white/80 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                <div>
                    <p className="text-sm font-bold text-slate-800">
                        Review these observations
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                        AI results are visual observations, not laboratory
                        measurements. You will be able to confirm or correct
                        them before submitting the final citizen report.
                    </p>
                </div>
            </div>
        </section>
    );
}