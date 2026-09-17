import {
    CalendarDays,
    FileText,
    Droplets,
    Save,
} from 'lucide-react';

import { useState } from 'react';

const ODOUR_OPTIONS = [
    {
        value: 'none',
        label: 'No noticeable odour',
    },
    {
        value: 'mild',
        label: 'Mild / unusual odour',
    },
    {
        value: 'strong',
        label: 'Strong / unpleasant odour',
    },
    {
        value: 'unknown',
        label: 'Not sure',
    },
];

function getCurrentDateTime() {
    const now = new Date();

    const offset =
        now.getTimezoneOffset();

    const localDate = new Date(
        now.getTime() -
            offset * 60 * 1000
    );

    return localDate
        .toISOString()
        .slice(0, 16);
}

export default function ObservationDetails({
    onConfirm,
}) {
    const [observedAt, setObservedAt] =
        useState(
            getCurrentDateTime()
        );

    const [odor, setOdor] =
        useState('unknown');

    const [description, setDescription] =
        useState('');

    const [error, setError] =
        useState('');

    // --------------------------------------------------
    // CONFIRM DETAILS
    // --------------------------------------------------
    const handleConfirm = () => {
        const trimmedDescription =
            description.trim();

        if (!observedAt) {
            setError(
                'Please select when the observation was made.'
            );

            return;
        }

        if (
            trimmedDescription.length >
            2000
        ) {
            setError(
                'Description must be 2000 characters or fewer.'
            );

            return;
        }

        setError('');

        onConfirm({
            observedAt: new Date(
                observedAt
            ).toISOString(),

            odor,

            description:
                trimmedDescription,

            confirmedAt:
                new Date().toISOString(),
        });
    };

    return (
        <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

            {/* =================================================
                HEADER
                ================================================= */}
            <div className="flex items-start gap-3">

                <div className="rounded-xl bg-emerald-100 p-3">
                    <FileText className="h-6 w-6 text-emerald-700" />
                </div>

                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Additional Observation Details
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Add information that can be directly observed
                        at the location.
                    </p>
                </div>

            </div>

            {/* =================================================
                OBSERVATION DATE / TIME
                ================================================= */}
            <div className="mt-6">

                <label
                    htmlFor="observation-date"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                    <CalendarDays className="h-4 w-4 text-emerald-600" />

                    Observation date & time
                </label>

                <input
                    id="observation-date"
                    type="datetime-local"
                    value={observedAt}
                    onChange={(event) =>
                        setObservedAt(
                            event.target.value
                        )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

                <p className="mt-1.5 text-xs text-slate-500">
                    This records when the citizen observed the water
                    condition.
                </p>

            </div>

            {/* =================================================
                ODOUR
                ================================================= */}
            <div className="mt-6">

                <label
                    htmlFor="observation-odor"
                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                    <Droplets className="h-4 w-4 text-emerald-600" />

                    Water odour
                </label>

                <select
                    id="observation-odor"
                    value={odor}
                    onChange={(event) =>
                        setOdor(
                            event.target.value
                        )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                    {ODOUR_OPTIONS.map(
                        (option) => (
                            <option
                                key={
                                    option.value
                                }
                                value={
                                    option.value
                                }
                            >
                                {option.label}
                            </option>
                        )
                    )}
                </select>

            </div>

            {/* =================================================
                DESCRIPTION
                ================================================= */}
            <div className="mt-6">

                <div className="flex items-center justify-between gap-3">

                    <label
                        htmlFor="observation-description"
                        className="text-sm font-semibold text-slate-700"
                    >
                        What did you observe?
                    </label>

                    <span className="text-xs text-slate-400">
                        {description.length}
                        /2000
                    </span>

                </div>

                <textarea
                    id="observation-description"
                    value={description}
                    onChange={(event) =>
                        setDescription(
                            event.target.value
                        )
                    }
                    maxLength={2000}
                    rows={5}
                    placeholder="Describe anything unusual you could directly see or smell, such as floating vegetation, unusual colour, visible scum, foam, or a strong odour."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

            </div>

            {/* =================================================
                GUIDANCE
                ================================================= */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                    Observation guidance
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-600">
                    Describe only what you can directly observe.
                    Avoid guessing laboratory measurements or
                    declaring a harmful algal bloom solely from
                    appearance.
                </p>

            </div>

            {/* =================================================
                ERROR
                ================================================= */}
            {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
                    {error}
                </div>
            )}

            {/* =================================================
                CONFIRM BUTTON
                ================================================= */}
            <div className="mt-6 flex justify-end">

                <button
                    type="button"
                    onClick={
                        handleConfirm
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                    <Save className="h-4 w-4" />
                    Save Observation Details
                </button>

            </div>

        </section>
    );
}