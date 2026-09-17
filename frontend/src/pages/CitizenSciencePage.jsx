import { useEffect, useState } from 'react';

import {
    Camera,
    MapPin,
    Brain,
    Users,
    CheckCircle2,
    Plus,
    ShieldCheck,
} from 'lucide-react';

import PhotoUploader from '../components/citizen-science/PhotoUploader';
import AIObservationPanel from '../components/citizen-science/AIObservationPanel';
import ObservationReview from '../components/citizen-science/ObservationReview';
import LocationPicker from '../components/citizen-science/LocationPicker';
import ObservationDetails from '../components/citizen-science/ObservationDetails';
import FinalReportReview from '../components/citizen-science/FinalReportReview';

import { citizenScienceApi } from '../services/citizenScienceApi';

export default function CitizenSciencePage() {
    const [uploadedPhoto, setUploadedPhoto] =
        useState(null);

    const [analysis, setAnalysis] =
        useState(null);

    const [analyzing, setAnalyzing] =
        useState(false);

    const [analysisError, setAnalysisError] =
        useState('');

    const [
        confirmedObservation,
        setConfirmedObservation,
    ] = useState(null);

    const [
        confirmedLocation,
        setConfirmedLocation,
    ] = useState(null);

    const [
        observationDetails,
        setObservationDetails,
    ] = useState(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [submitError, setSubmitError] =
        useState('');

    const [submittedReport, setSubmittedReport] =
        useState(null);

    // --------------------------------------------------
    // ANALYZE NEWLY UPLOADED PHOTO
    // --------------------------------------------------
    useEffect(() => {
        if (!uploadedPhoto?.url) {
            return;
        }

        const analyzeUploadedPhoto =
            async () => {
                setAnalyzing(true);

                setAnalysis(null);
                setAnalysisError('');

                setConfirmedObservation(null);
                setConfirmedLocation(null);
                setObservationDetails(null);

                setSubmitError('');
                setSubmittedReport(null);

                try {
                    const response =
                        await citizenScienceApi.analyzePhoto(
                            uploadedPhoto.url,
                            uploadedPhoto.format
                                ? `image/${uploadedPhoto.format}`
                                : 'image/jpeg'
                        );

                    const result =
                        response.data?.analysis;

                    if (!result) {
                        throw new Error(
                            'AI analysis returned no result.'
                        );
                    }

                    setAnalysis(result);
                } catch (error) {
                    console.error(
                        'Citizen photo analysis failed:',
                        error
                    );

                    setAnalysisError(
                        error.response?.data?.error ||
                            error.message ||
                            'Unable to analyze the uploaded photo.'
                    );
                } finally {
                    setAnalyzing(false);
                }
            };

        analyzeUploadedPhoto();
    }, [uploadedPhoto]);

    // --------------------------------------------------
    // HANDLE OBSERVATION CONFIRMATION
    // --------------------------------------------------
    const handleObservationConfirm = (
        observation
    ) => {
        setConfirmedObservation(
            observation
        );

        setConfirmedLocation(null);
        setObservationDetails(null);

        setSubmitError('');
        setSubmittedReport(null);
    };

    // --------------------------------------------------
    // HANDLE LOCATION CONFIRMATION
    // --------------------------------------------------
    const handleLocationConfirm = (
        location
    ) => {
        if (
            !location?.locationName?.displayName
        ) {
            return;
        }

        setConfirmedLocation(
            location
        );

        setObservationDetails(null);

        setSubmitError('');
        setSubmittedReport(null);
    };

    // --------------------------------------------------
    // HANDLE OBSERVATION DETAILS
    // --------------------------------------------------
    const handleObservationDetailsConfirm =
        (details) => {
            setObservationDetails(
                details
            );

            setSubmitError('');
            setSubmittedReport(null);
        };

    // --------------------------------------------------
    // RESET FOR A NEW REPORT
    // --------------------------------------------------
    const handleSubmitAnotherObservation =
        () => {
            setUploadedPhoto(null);
            setAnalysis(null);
            setAnalyzing(false);
            setAnalysisError('');

            setConfirmedObservation(
                null
            );

            setConfirmedLocation(
                null
            );

            setObservationDetails(
                null
            );

            setSubmitting(false);
            setSubmitError('');
            setSubmittedReport(
                null
            );

            window.scrollTo({
                top: 0,
                behavior: 'smooth',
            });
        };

    // --------------------------------------------------
    // EXIF LOCATION
    // --------------------------------------------------
    const exifLocation =
        uploadedPhoto?.exifLocation
            ? {
                  lat:
                      uploadedPhoto
                          .exifLocation
                          .latitude,

                  lon:
                      uploadedPhoto
                          .exifLocation
                          .longitude,

                  source:
                      'photo_exif',
              }
            : null;

    // --------------------------------------------------
    // SUBMIT FINAL REPORT
    // --------------------------------------------------
    const handleSubmitReport =
        async () => {
            if (!uploadedPhoto) {
                setSubmitError(
                    'Photo information is missing.'
                );
                return;
            }

            if (!analysis) {
                setSubmitError(
                    'AI analysis is missing.'
                );
                return;
            }

            if (!confirmedObservation) {
                setSubmitError(
                    'Citizen observations have not been confirmed.'
                );
                return;
            }

            if (!confirmedLocation) {
                setSubmitError(
                    'Please confirm the observation location.'
                );
                return;
            }

            if (
                !confirmedLocation
                    .locationName
                    ?.displayName
            ) {
                setSubmitError(
                    'The selected location has not been identified yet.'
                );
                return;
            }

            if (!observationDetails) {
                setSubmitError(
                    'Additional observation details are missing.'
                );
                return;
            }

            setSubmitting(true);
            setSubmitError('');

            try {
                const payload = {
                    // ------------------------------------------
                    // PHOTO
                    // ------------------------------------------
                    photo: {
                        url:
                            uploadedPhoto.url,

                        publicId:
                            uploadedPhoto.publicId,

                        originalName:
                            uploadedPhoto.originalName,

                        format:
                            uploadedPhoto.format,

                        width:
                            uploadedPhoto.width,

                        height:
                            uploadedPhoto.height,

                        bytes:
                            uploadedPhoto.bytes,

                        exifLocation:
                            uploadedPhoto.exifLocation ||
                            null,
                    },

                    // ------------------------------------------
                    // GEOJSON LOCATION
                    // [longitude, latitude]
                    // ------------------------------------------
                    location: {
                        type: 'Point',

                        coordinates: [
                            confirmedLocation.lon,
                            confirmedLocation.lat,
                        ],
                    },

                    // ------------------------------------------
                    // SOURCE
                    // ------------------------------------------
                    locationSource:
                        confirmedLocation.source,

                    // ------------------------------------------
                    // REVERSE-GEOCODED LOCATION
                    // ------------------------------------------
                    locationDetails:
                        confirmedLocation
                            .locationName ||
                        null,

                    // ------------------------------------------
                    // OBSERVATION TIME
                    // ------------------------------------------
                    observedAt:
                        observationDetails.observedAt,

                    // ------------------------------------------
                    // FINAL CITIZEN OBSERVATIONS
                    // ------------------------------------------
                    observation: {
                        odor:
                            observationDetails.odor,

                        description:
                            observationDetails
                                .description ||
                            '',

                        waterColor:
                            confirmedObservation
                                .waterColor,

                        visibleAlgae:
                            Boolean(
                                confirmedObservation
                                    .visibleAlgae
                            ),

                        surfaceScum:
                            Boolean(
                                confirmedObservation
                                    .surfaceScum
                            ),

                        foam:
                            Boolean(
                                confirmedObservation
                                    .foam
                            ),

                        floatingMaterial:
                            Boolean(
                                confirmedObservation
                                    .floatingMaterial
                            ),

                        visualClarity:
                            confirmedObservation
                                .visualClarity,

                        turbidityAppearance:
                            confirmedObservation
                                .turbidityAppearance,
                    },

                    // ------------------------------------------
                    // GEMINI RESULT
                    // ------------------------------------------
                    aiAnalysis:
                        analysis,

                    // ------------------------------------------
                    // CITIZEN REVIEW
                    // ------------------------------------------
                    review: {
                        reviewedByCitizen:
                            true,

                        reviewedAt:
                            confirmedObservation
                                .reviewedAt ||
                            new Date().toISOString(),

                        waterColor:
                            confirmedObservation
                                .waterColor,

                        visibleAlgae:
                            Boolean(
                                confirmedObservation
                                    .visibleAlgae
                            ),

                        surfaceScum:
                            Boolean(
                                confirmedObservation
                                    .surfaceScum
                            ),

                        foam:
                            Boolean(
                                confirmedObservation
                                    .foam
                            ),

                        floatingMaterial:
                            Boolean(
                                confirmedObservation
                                    .floatingMaterial
                            ),

                        visualClarity:
                            confirmedObservation
                                .visualClarity,

                        turbidityAppearance:
                            confirmedObservation
                                .turbidityAppearance,

                        locationName:
                            confirmedLocation
                                .locationName,

                        submittedAt:
                            new Date().toISOString(),
                    },
                };

                const response =
                    await citizenScienceApi.createReport(
                        payload
                    );

                const report =
                    response.data?.report;

                setSubmittedReport(
                    report || {
                        ...payload,
                    }
                );
            } catch (error) {
                console.error(
                    'Citizen report submission failed:',
                    error
                );

                setSubmitError(
                    error.response?.data?.error ||
                        error.message ||
                        'Failed to submit the citizen report.'
                );
            } finally {
                setSubmitting(
                    false
                );
            }
        };

    return (
        <main className="mx-auto mt-16 max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">

            {/* =================================================
                PAGE HEADER
                ================================================= */}
            <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                    <div>

                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                            <Users className="h-4 w-4" />
                            Citizen Science
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                            Community Water Observations
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                            Help Eco-Watch monitor water bodies by
                            submitting photographs and observations of
                            unusual water conditions.
                        </p>

                    </div>

                    <div className="grid grid-cols-3 gap-3">

                        <div className="rounded-xl border border-slate-200 bg-white/70 p-3 text-center shadow-sm">
                            <Camera className="mx-auto h-5 w-5 text-emerald-600" />

                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                Photo
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white/70 p-3 text-center shadow-sm">
                            <Brain className="mx-auto h-5 w-5 text-emerald-600" />

                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                AI Analysis
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white/70 p-3 text-center shadow-sm">
                            <MapPin className="mx-auto h-5 w-5 text-emerald-600" />

                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                Location
                            </p>
                        </div>

                    </div>

                </div>

            </section>

            {/* =================================================
                PRIVACY NOTE
                ================================================= */}
            {!submittedReport && (
                <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm">

                    <div className="flex items-start gap-3">

                        <div className="rounded-lg bg-slate-100 p-2">
                            <ShieldCheck className="h-5 w-5 text-slate-600" />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Photo & location information
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                Photos and observation location information
                                are stored with this report for environmental
                                monitoring.
                            </p>
                        </div>

                    </div>

                </section>
            )}

            {/* =================================================
                PHOTO UPLOAD
                ================================================= */}
            {!submittedReport && (
                <PhotoUploader
                    onUploadComplete={
                        setUploadedPhoto
                    }
                />
            )}

            {/* =================================================
                AI ANALYSIS
                ================================================= */}
            {uploadedPhoto &&
                !submittedReport && (
                    <AIObservationPanel
                        analysis={
                            analysis
                        }
                        analyzing={
                            analyzing
                        }
                        error={
                            analysisError
                        }
                    />
                )}

            {/* =================================================
                CITIZEN REVIEW
                ================================================= */}
            {analysis &&
                !analyzing &&
                !analysisError &&
                !submittedReport && (
                    <ObservationReview
                        key={
                            uploadedPhoto?.url
                        }
                        analysis={
                            analysis
                        }
                        onConfirm={
                            handleObservationConfirm
                        }
                    />
                )}

            {/* =================================================
                CONFIRMED OBSERVATION
                ================================================= */}
            {confirmedObservation &&
                !submittedReport && (
                    <section className="glass-panel rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-sm">

                        <div className="flex items-start gap-4">

                            <div className="rounded-xl bg-emerald-100 p-3">
                                <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                            </div>

                            <div className="flex-1">

                                <h2 className="text-lg font-bold text-slate-900">
                                    Observations Confirmed
                                </h2>

                                <p className="mt-1 text-sm text-slate-600">
                                    Your review has been captured. The next
                                    step is to specify where this observation
                                    was made.
                                </p>

                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                                    <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                                        <p className="text-xs font-semibold text-slate-500">
                                            Water colour
                                        </p>

                                        <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                                            {confirmedObservation
                                                .waterColor
                                                ?.replace(
                                                    /_/g,
                                                    ' '
                                                )}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                                        <p className="text-xs font-semibold text-slate-500">
                                            Visible algae
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-slate-800">
                                            {confirmedObservation
                                                .visibleAlgae
                                                ? 'Yes'
                                                : 'No'}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                                        <p className="text-xs font-semibold text-slate-500">
                                            Surface scum
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-slate-800">
                                            {confirmedObservation
                                                .surfaceScum
                                                ? 'Yes'
                                                : 'No'}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-emerald-200 bg-white/70 p-3">
                                        <p className="text-xs font-semibold text-slate-500">
                                            Floating material
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-slate-800">
                                            {confirmedObservation
                                                .floatingMaterial
                                                ? 'Yes'
                                                : 'No'}
                                        </p>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </section>
                )}

            {/* =================================================
                LOCATION
                ================================================= */}
            {confirmedObservation &&
                !submittedReport && (
                    <LocationPicker
                        initialLocation={
                            exifLocation
                        }
                        onConfirm={
                            handleLocationConfirm
                        }
                    />
                )}

            {/* =================================================
                CONFIRMED LOCATION
                ================================================= */}
            {confirmedLocation &&
                !submittedReport && (
                    <section className="glass-panel rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 shadow-sm">

                        <div className="flex items-start gap-4">

                            <div className="rounded-xl bg-emerald-100 p-3">
                                <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                            </div>

                            <div className="flex-1">

                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Location Confirmed
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-600">
                                            The observation location has been
                                            captured successfully.
                                        </p>
                                    </div>

                                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                        {confirmedLocation.source ===
                                        'photo_exif'
                                            ? '📷 Photo GPS'
                                            : confirmedLocation.source ===
                                              'device'
                                            ? '📱 Device GPS'
                                            : '🗺️ Map Selection'}
                                    </span>

                                </div>

                                <div className="mt-5 rounded-xl border border-emerald-200 bg-white/70 p-4">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                                        Location Identified
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-slate-900">
                                        {confirmedLocation
                                            .locationName
                                            ?.displayName}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-600">
                                        {[
                                            confirmedLocation
                                                .locationName
                                                ?.locality,

                                            confirmedLocation
                                                .locationName
                                                ?.state,

                                            confirmedLocation
                                                .locationName
                                                ?.country,
                                        ]
                                            .filter(
                                                Boolean
                                            )
                                            .join(
                                                ', '
                                            )}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </section>
                )}

            {/* =================================================
                ADDITIONAL DETAILS
                ================================================= */}
            {confirmedLocation &&
                !observationDetails &&
                !submittedReport && (
                    <ObservationDetails
                        onConfirm={
                            handleObservationDetailsConfirm
                        }
                    />
                )}

            {/* =================================================
                FINAL REVIEW
                ================================================= */}
            {observationDetails &&
                !submittedReport && (
                    <FinalReportReview
                        photo={
                            uploadedPhoto
                        }
                        analysis={
                            analysis
                        }
                        observation={
                            confirmedObservation
                        }
                        location={
                            confirmedLocation
                        }
                        details={
                            observationDetails
                        }
                        submitting={
                            submitting
                        }
                        error={
                            submitError
                        }
                        onSubmit={
                            handleSubmitReport
                        }
                    />
                )}

            {/* =================================================
                SUBMISSION SUCCESS
                ================================================= */}
            {submittedReport && (
                <section className="glass-panel rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 shadow-sm">

                    <div className="mx-auto max-w-3xl text-center">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                            <CheckCircle2 className="h-8 w-8 text-emerald-700" />
                        </div>

                        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-700">
                            Citizen Science Report
                        </p>

                        <h2 className="mt-2 text-3xl font-bold text-slate-900">
                            Report Submitted Successfully
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Your observation has been recorded by
                            Eco-Watch and stored for future environmental
                            monitoring and analysis.
                        </p>

                        {submittedReport._id && (
                            <div className="mx-auto mt-5 w-fit rounded-xl border border-emerald-200 bg-white/80 px-4 py-3">

                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Report ID
                                </p>

                                <p className="mt-1 break-all font-mono text-sm font-bold text-slate-800">
                                    {submittedReport._id}
                                </p>

                            </div>
                        )}

                        {/* ------------------------------------------
                            SUBMIT ANOTHER OBSERVATION
                            ------------------------------------------ */}
                        <button
                            type="button"
                            onClick={
                                handleSubmitAnotherObservation
                            }
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            <Plus className="h-4 w-4" />
                            Submit Another Observation
                        </button>

                    </div>

                </section>
            )}

        </main>
    );
}