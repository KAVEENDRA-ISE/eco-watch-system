import { useState } from 'react';
import {
    CheckCircle2,
    Eye,
    Droplets,
    Waves,
} from 'lucide-react';

const WATER_COLORS = [
    { value: 'clear', label: 'Clear' },
    { value: 'blue', label: 'Blue' },
    { value: 'green', label: 'Green' },
    { value: 'greenish', label: 'Greenish' },
    { value: 'brown', label: 'Brown' },
    { value: 'yellowish', label: 'Yellowish' },
    { value: 'dark', label: 'Dark' },
    { value: 'mixed', label: 'Mixed' },
    { value: 'unknown', label: 'Unknown' },
];

const VISUAL_CLARITY = [
    { value: 'clear', label: 'Clear' },
    {
        value: 'slightly_cloudy',
        label: 'Slightly cloudy',
    },
    {
        value: 'cloudy',
        label: 'Cloudy',
    },
    {
        value: 'very_cloudy',
        label: 'Very cloudy',
    },
    {
        value: 'unknown',
        label: 'Unknown',
    },
];

const TURBIDITY = [
    { value: 'low', label: 'Low' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'high', label: 'High' },
    {
        value: 'very_high',
        label: 'Very high',
    },
    {
        value: 'unknown',
        label: 'Unknown',
    },
];

function buildInitialReview(analysis) {
    return {
        waterColor:
            analysis?.water_color || 'unknown',

        visibleAlgae:
            Boolean(
                analysis?.visible_algae?.detected
            ),

        surfaceScum:
            Boolean(
                analysis?.surface_scum?.detected
            ),

        foam:
            Boolean(
                analysis?.foam?.detected
            ),

        floatingMaterial:
            Boolean(
                analysis?.floating_material?.detected
            ),

        visualClarity:
            analysis?.visual_clarity ||
            'unknown',

        turbidityAppearance:
            analysis?.turbidity_appearance ||
            'unknown',
    };
}

function ToggleField({
    label,
    description,
    value,
    onChange,
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold text-slate-800">
                        {label}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {description}
                    </p>
                </div>

                <div className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1">
                    <button
                        type="button"
                        onClick={() => onChange(true)}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                            value === true
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'text-slate-600 hover:bg-white'
                        }`}
                    >
                        Yes
                    </button>

                    <button
                        type="button"
                        onClick={() => onChange(false)}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                            value === false
                                ? 'bg-slate-700 text-white shadow-sm'
                                : 'text-slate-600 hover:bg-white'
                        }`}
                    >
                        No
                    </button>
                </div>
            </div>
        </div>
    );
}

function SelectField({
    label,
    value,
    options,
    onChange,
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </span>

            <select
                value={value}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            >
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

export default function ObservationReview({
    analysis,
    onConfirm,
}) {
    const [review, setReview] = useState(() =>
        buildInitialReview(analysis)
    );

    const updateField = (field, value) => {
        setReview((current) => ({
            ...current,
            [field]: value,
        }));
    };

    const handleConfirm = () => {
        onConfirm({
            ...review,
            reviewedByCitizen: true,
            reviewedAt: new Date().toISOString(),
        });
    };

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
                        <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Review AI Observations
                        </h2>

                        <p className="text-sm text-slate-500">
                            Confirm or correct what the AI observed in your
                            photograph.
                        </p>
                    </div>
                </div>

                <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    Human verification
                </span>
            </div>

            {/* =================================================
                DETECTION REVIEW
                ================================================= */}
            <div className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                    <Eye className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Visible Indicators
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

                    <ToggleField
                        label="Visible algae"
                        description="Do you see algae-like material in the water?"
                        value={review.visibleAlgae}
                        onChange={(value) =>
                            updateField(
                                'visibleAlgae',
                                value
                            )
                        }
                    />

                    <ToggleField
                        label="Surface scum"
                        description="Is there a visible layer or film on the water surface?"
                        value={review.surfaceScum}
                        onChange={(value) =>
                            updateField(
                                'surfaceScum',
                                value
                            )
                        }
                    />

                    <ToggleField
                        label="Foam"
                        description="Is foam or froth visible on the water?"
                        value={review.foam}
                        onChange={(value) =>
                            updateField(
                                'foam',
                                value
                            )
                        }
                    />

                    <ToggleField
                        label="Floating material"
                        description="Do you see floating vegetation, debris, or other material?"
                        value={
                            review.floatingMaterial
                        }
                        onChange={(value) =>
                            updateField(
                                'floatingMaterial',
                                value
                            )
                        }
                    />

                </div>
            </div>

            {/* =================================================
                WATER APPEARANCE
                ================================================= */}
            <div className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-emerald-600" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                        Water Appearance
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                    <SelectField
                        label="Water colour"
                        value={review.waterColor}
                        options={WATER_COLORS}
                        onChange={(value) =>
                            updateField(
                                'waterColor',
                                value
                            )
                        }
                    />

                    <SelectField
                        label="Visual clarity"
                        value={review.visualClarity}
                        options={VISUAL_CLARITY}
                        onChange={(value) =>
                            updateField(
                                'visualClarity',
                                value
                            )
                        }
                    />

                    <SelectField
                        label="Turbidity appearance"
                        value={
                            review.turbidityAppearance
                        }
                        options={TURBIDITY}
                        onChange={(value) =>
                            updateField(
                                'turbidityAppearance',
                                value
                            )
                        }
                    />

                </div>
            </div>

            {/* =================================================
                INFORMATION / LIMITATION
                ================================================= */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <Waves className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

                <div>
                    <p className="text-sm font-bold text-amber-900">
                        Confirm what you can actually observe
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-800">
                        These are visual observations only. Do not enter
                        laboratory measurements such as pH or dissolved
                        oxygen here.
                    </p>
                </div>
            </div>

            {/* =================================================
                CONFIRM BUTTON
                ================================================= */}
            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={handleConfirm}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Observations
                </button>
            </div>

        </section>
    );
}