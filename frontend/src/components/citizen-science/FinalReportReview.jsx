import {
    AlertTriangle,
    CalendarDays,
    Camera,
    CheckCircle2,
    Droplets,
    MapPin,
    Send,
    Sparkles,
} from 'lucide-react';

function formatLabel(value) {
    if (!value) {
        return 'Not specified';
    }

    return value
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
}

function formatDateTime(value) {
    if (!value) {
        return 'Not specified';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Not specified';
    }

    return date.toLocaleString();
}

function BooleanBadge({ value }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                value
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
            }`}
        >
            {value ? 'Yes' : 'No'}
        </span>
    );
}

export default function FinalReportReview({
    photo,
    analysis,
    observation,
    location,
    details,
    submitting,
    error,
    onSubmit,
}) {
    if (
        !photo ||
        !analysis ||
        !observation ||
        !location ||
        !details
    ) {
        return null;
    }

    const locationName =
        location.locationName?.displayName ||
        'Confirmed location';

    const locationArea = [
        location.locationName?.locality,
        location.locationName?.state,
        location.locationName?.country,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

            {/* =================================================
                HEADER
                ================================================= */}
            <div className="flex items-start gap-3">

                <div className="rounded-xl bg-emerald-100 p-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                </div>

                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Final Report Review
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Review everything before submitting this citizen
                        observation to Eco-Watch.
                    </p>
                </div>

            </div>

            {/* =================================================
                PHOTO
                ================================================= */}
            <div className="mt-6">

                <div className="mb-3 flex items-center gap-2">
                    <Camera className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Observation Photo
                    </h3>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img
                        src={photo.url}
                        alt="Citizen observation"
                        className="max-h-[420px] w-full object-contain"
                    />
                </div>

                <div className="mt-3 rounded-xl border border-slate-200 bg-white/70 p-3">
                    <p className="text-sm font-semibold text-slate-800">
                        {photo.originalName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {photo.format?.toUpperCase() || 'IMAGE'}
                        {' • '}
                        {photo.width || '--'} × {photo.height || '--'}
                    </p>
                </div>

            </div>

            {/* =================================================
                AI OBSERVATION
                ================================================= */}
            <div className="mt-6">

                <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        AI Visual Analysis
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Water colour
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                analysis.water_color
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Visual clarity
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                analysis.visual_clarity
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Turbidity appearance
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                analysis.turbidity_appearance
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Overall confidence
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-800">
                            {Math.round(
                                (analysis.overall_confidence || 0) *
                                    100
                            )}
                            %
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                CITIZEN CONFIRMATION
                ================================================= */}
            <div className="mt-6">

                <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Citizen-Confirmed Observations
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-700">
                                Visible algae
                            </span>

                            <BooleanBadge
                                value={
                                    observation.visibleAlgae
                                }
                            />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-700">
                                Surface scum
                            </span>

                            <BooleanBadge
                                value={
                                    observation.surfaceScum
                                }
                            />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-700">
                                Foam
                            </span>

                            <BooleanBadge
                                value={
                                    observation.foam
                                }
                            />
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-700">
                                Floating material
                            </span>

                            <BooleanBadge
                                value={
                                    observation.floatingMaterial
                                }
                            />
                        </div>
                    </div>

                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Water colour
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                observation.waterColor
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Visual clarity
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                observation.visualClarity
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Turbidity appearance
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                observation.turbidityAppearance
                            )}
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                LOCATION
                ================================================= */}
            <div className="mt-6">

                <div className="mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Confirmed Location
                    </h3>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                                Location Identified
                            </p>

                            <p className="mt-1 text-xl font-bold text-slate-900">
                                {locationName}
                            </p>

                            {locationArea && (
                                <p className="mt-1 text-sm text-slate-600">
                                    {locationArea}
                                </p>
                            )}
                        </div>

                        <span className="inline-flex w-fit rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-600">
                            {location.source ===
                            'photo_exif'
                                ? '📷 Photo GPS'
                                : location.source ===
                                  'device'
                                ? '📱 Device GPS'
                                : '🗺️ Map Selection'}
                        </span>

                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                            <p className="text-xs font-semibold text-slate-500">
                                Latitude
                            </p>

                            <p className="mt-1 text-sm font-bold text-slate-800">
                                {location.lat.toFixed(
                                    6
                                )}
                            </p>
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                            <p className="text-xs font-semibold text-slate-500">
                                Longitude
                            </p>

                            <p className="mt-1 text-sm font-bold text-slate-800">
                                {location.lon.toFixed(
                                    6
                                )}
                            </p>
                        </div>

                    </div>

                </div>

            </div>

            {/* =================================================
                OBSERVATION DETAILS
                ================================================= */}
            <div className="mt-6">

                <div className="mb-3 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Observation Details
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Observed at
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-800">
                            {formatDateTime(
                                details.observedAt
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
                        <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Droplets className="h-3.5 w-3.5" />
                            Water odour
                        </p>

                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                            {formatLabel(
                                details.odor
                            )}
                        </p>
                    </div>

                </div>

                {details.description && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white/70 p-4">

                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Citizen description
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-700">
                            {details.description}
                        </p>

                    </div>
                )}

            </div>

            {/* =================================================
                SUBMISSION NOTICE
                ================================================= */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">

                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

                <div>
                    <p className="text-sm font-bold text-amber-900">
                        Final submission
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-800">
                        This will save the photograph, AI analysis,
                        citizen-confirmed observations, location, and
                        observation details as a citizen science report.
                    </p>
                </div>

            </div>

            {/* =================================================
                ERROR
                ================================================= */}
            {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-700">
                        {error}
                    </p>
                </div>
            )}

            {/* =================================================
                SUBMIT
                ================================================= */}
            <div className="mt-6 flex justify-end">

                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Submitting Report...
                        </>
                    ) : (
                        <>
                            <Send className="h-4 w-4" />
                            Submit Citizen Report
                        </>
                    )}
                </button>

            </div>

        </section>
    );
}