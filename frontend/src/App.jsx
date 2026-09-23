import { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { api } from './services/api';

// Pages
import CitizenSciencePage from './pages/CitizenSciencePage';

// Components
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import PredictionPanel from './components/PredictionPanel';
import ModelDiagnostics from './components/ModelDiagnostics';
import AlertBanner from './components/AlertBanner';
import SpatialMap from './components/SpatialMap';
import TrendCharts from './components/TrendCharts';
import HistoryTable from './components/HistoryTable';

export default function App() {

    // =========================================================
    // DASHBOARD STATE
    // =========================================================

    const [stats, setStats] = useState({
        total_predictions: 0,
        safe: 0,
        warning: 0,
        critical: 0,
        emergency: 0,
    });

    const [history, setHistory] = useState([]);

    const [latestPrediction, setLatestPrediction] =
        useState(null);

    const [isServerOnline, setIsServerOnline] =
        useState(false);

    // =========================================================
    // ACTIVE SECTION
    // =========================================================

    const [activeSection, setActiveSection] =
        useState('dashboard');

    // =========================================================
    // MONITORING LOCATION
    // =========================================================

    const [location, setLocation] = useState({
        lat: 12.9306,
        lon: 77.6710,
    });

    // =========================================================
    // DASHBOARD REFRESH
    // =========================================================

    const [refreshTrigger, setRefreshTrigger] =
        useState(0);

    // =========================================================
    // LIVE IOT TELEMETRY
    // =========================================================

    const [telemetry, setTelemetry] =
        useState(null);

    const [telemetryLoading, setTelemetryLoading] =
        useState(true);

    const [telemetryError, setTelemetryError] =
        useState(null);

    // Used to calculate telemetry age without calling
    // Date.now() directly during React render.
    const [currentTime, setCurrentTime] =
        useState(() => Date.now());

    // =========================================================
    // FETCH DASHBOARD DATA
    // =========================================================

    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const [
                    healthRes,
                    statsRes,
                    historyRes,
                ] = await Promise.all([

                    api
                        .checkHealth()
                        .catch(() => ({
                            data: {
                                status: 'Offline',
                            },
                        })),

                    api.getStats(),

                    api.getHistory(),
                ]);

                // -------------------------------------------------
                // SERVER STATUS
                // -------------------------------------------------

                if (
                    healthRes.data?.status ===
                    'API is running'
                ) {

                    setIsServerOnline(true);

                } else {

                    setIsServerOnline(false);
                }

                // -------------------------------------------------
                // STATISTICS
                // -------------------------------------------------

                if (
                    statsRes.data
                ) {

                    setStats(
                        statsRes.data
                    );
                }

                // -------------------------------------------------
                // PREDICTION HISTORY
                // -------------------------------------------------

                if (
                    historyRes.data
                ) {

                    setHistory(
                        historyRes.data
                    );

                    if (
                        historyRes.data.length > 0
                    ) {

                        setLatestPrediction(
                            historyRes.data[0]
                        );
                    }
                }

            } catch (error) {

                console.error(
                    'Dashboard initialization failed:',
                    error
                );

                setIsServerOnline(false);

                toast.error(
                    'Failed to connect to the backend server.'
                );
            }
        };

        fetchDashboardData();

    }, [refreshTrigger]);

    // =========================================================
    // LIVE IOT TELEMETRY
    // =========================================================
    //
    // This polls the backend every 5 seconds.
    //
    // IMPORTANT:
    // IoT data is displayed separately from the ML prediction.
    // It does NOT replace the normal ML prediction.
    // =========================================================

    useEffect(() => {

        let mounted = true;

        const fetchLatestTelemetry = async () => {

            try {

                const response =
                    await api.getLatestIoTTelemetry();

                if (
                    mounted &&
                    response.data?.data
                ) {

                    setTelemetry(
                        response.data.data
                    );

                    setTelemetryError(
                        null
                    );
                }

            } catch {

                if (
                    mounted
                ) {

                    setTelemetryError(
                        'No IoT telemetry available.'
                    );
                }

            } finally {

                if (
                    mounted
                ) {

                    setTelemetryLoading(
                        false
                    );
                }
            }
        };

        // Initial request
        fetchLatestTelemetry();

        // Continue polling every 5 seconds
        const interval =
            setInterval(
                fetchLatestTelemetry,
                5000
            );

        return () => {

            mounted = false;

            clearInterval(
                interval
            );
        };

    }, []);

    // =========================================================
    // TELEMETRY CLOCK
    // =========================================================

    useEffect(() => {

        const clock =
            setInterval(() => {

                setCurrentTime(
                    Date.now()
                );

            }, 1000);

        return () => {

            clearInterval(
                clock
            );
        };

    }, []);

    // =========================================================
    // TELEMETRY AGE
    // =========================================================

    const getTelemetryAgeSeconds = () => {

        if (
            !telemetry?.createdAt
        ) {

            return null;
        }

        const timestamp =
            new Date(
                telemetry.createdAt
            ).getTime();

        if (
            Number.isNaN(timestamp)
        ) {

            return null;
        }

        return Math.max(
            0,
            Math.floor(
                (
                    currentTime -
                    timestamp
                ) / 1000
            )
        );
    };

    const telemetryAge =
        getTelemetryAgeSeconds();

    // =========================================================
    // IOT CONNECTION STATE
    // =========================================================

    const isIoTLive =
        telemetryAge !== null &&
        telemetryAge <= 30;

    const hasIoTData =
        telemetry !== null;

    let iotConnectionStatus =
        'OFFLINE';

    if (
        telemetryLoading
    ) {

        iotConnectionStatus =
            'WAITING';

    } else if (
        isIoTLive
    ) {

        iotConnectionStatus =
            'LIVE';

    } else if (
        hasIoTData
    ) {

        iotConnectionStatus =
            'STALE';
    }

    // =========================================================
    // IOT SENSOR EVALUATION
    // =========================================================
    //
    // The IoT sensors do NOT run the ML bloom prediction.
    //
    // They provide current water-quality measurements:
    //
    // pH
    // Water temperature
    // Turbidity
    //
    // We evaluate the pH against the configured safety range.
    // =========================================================

    let iotRisk =
        'UNAVAILABLE';

    if (
        isIoTLive &&
        telemetry
    ) {

        const ph =
            Number(
                telemetry.ph
            );

        if (
            ph < 6 ||
            ph > 9
        ) {

            iotRisk =
                'EMERGENCY';

        } else {

            iotRisk =
                'SAFE';
        }
    }

    // =========================================================
    // NEW ML PREDICTION CALLBACK
    // =========================================================

    const handleNewPrediction = (
        newResult
    ) => {

        setLatestPrediction(
            newResult
        );

        toast.success(
            'Prediction completed successfully!'
        );

        // Refresh statistics and history.
        setRefreshTrigger(
            (prev) => prev + 1
        );
    };

    // =========================================================
    // MANUAL REFRESH
    // =========================================================

    const handleRefresh = () => {

        toast(
            'Syncing latest database records...',
            {
                icon: '🔄',
            }
        );

        setRefreshTrigger(
            (prev) => prev + 1
        );
    };

    // =========================================================
    // STATUS STYLE HELPER
    // =========================================================

    const getStatusClasses = (
        status
    ) => {

        switch (
            status
        ) {

            case 'CRITICAL':

                return {
                    container:
                        'border-red-200 bg-red-50',

                    badge:
                        'bg-red-100 text-red-700 border-red-200',

                    value:
                        'text-red-600',
                };

            case 'EMERGENCY':

                return {
                    container:
                        'border-red-300 bg-red-50',

                    badge:
                        'bg-red-100 text-red-700 border-red-200',

                    value:
                        'text-red-600',
                };

            case 'WARNING':

                return {
                    container:
                        'border-amber-200 bg-amber-50',

                    badge:
                        'bg-amber-100 text-amber-700 border-amber-200',

                    value:
                        'text-amber-600',
                };

            case 'SAFE':

                return {
                    container:
                        'border-emerald-200 bg-emerald-50',

                    badge:
                        'bg-emerald-100 text-emerald-700 border-emerald-200',

                    value:
                        'text-emerald-600',
                };

            default:

                return {
                    container:
                        'border-slate-200 bg-slate-50',

                    badge:
                        'bg-slate-100 text-slate-600 border-slate-200',

                    value:
                        'text-slate-500',
                };
        }
    };

    // =========================================================
    // ML VALUES
    // =========================================================

    const mlProbability =
        latestPrediction?.bloom_probability;

    const mlNDCI =
        latestPrediction?.predicted_ndci;

    const mlStatus =
        latestPrediction?.status ||
        'UNAVAILABLE';

    const mlConfidence =
        latestPrediction?.confidence ||
        '—';

    const mlRiskScore =
        latestPrediction?.risk_score;

    const mlStyles =
        getStatusClasses(
            mlStatus
        );

    const iotStyles =
        getStatusClasses(
            iotRisk
        );

    // =========================================================
    // RENDER
    // =========================================================

    return (

        <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-50 to-emerald-100 pb-12">

            {/* =================================================
                TOASTS
                ================================================= */}

            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background:
                            '#ffffff',

                        color:
                            '#1e293b',

                        border:
                            '1px solid #e2e8f0',

                        boxShadow:
                            '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    },
                }}
            />

            {/* =================================================
                NAVBAR
                ================================================= */}

            <Navbar
                isOnline={
                    isServerOnline
                }

                activeSection={
                    activeSection
                }

                onSectionChange={
                    setActiveSection
                }
            />

            {/* =================================================
                DASHBOARD
                ================================================= */}

            <div
                className={
                    activeSection === 'dashboard'
                        ? 'block'
                        : 'hidden'
                }
            >

                <main className="mx-auto mt-16 max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">

                    {/* =================================================
                        DASHBOARD STATISTICS
                        ================================================= */}

                    <ErrorBoundary
                        fallbackMessage="Dashboard statistics are temporarily unavailable."
                    >

                        <StatsOverview
                            stats={
                                stats
                            }

                            onRefresh={
                                handleRefresh
                            }
                        />

                    </ErrorBoundary>

                    {/* =================================================
                        TWO INDEPENDENT OUTPUTS
                        ================================================= */}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        {/* =================================================
                            NORMAL ML PREDICTION
                            ================================================= */}

                        <div
                            className={`
                                rounded-2xl
                                border
                                p-6
                                shadow-sm
                                ${mlStyles.container}
                            `}
                        >

                            {/* HEADER */}

                            <div className="flex items-start justify-between">

                                <div>

                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                                        Normal ML Prediction
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                                        Satellite + Machine Learning
                                    </h2>

                                </div>

                                <div
                                    className={`
                                        rounded-full
                                        border
                                        px-3
                                        py-1
                                        text-xs
                                        font-bold
                                        ${mlStyles.badge}
                                    `}
                                >
                                    {mlStatus}
                                </div>

                            </div>

                            {/* ML VALUES */}

                            <div className="mt-6 grid grid-cols-2 gap-4">

                                {/* BLOOM PROBABILITY */}

                                <div className="rounded-xl bg-white/80 p-4">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Bloom Probability
                                    </p>

                                    <p
                                        className={`
                                            mt-1
                                            text-3xl
                                            font-bold
                                            ${mlStyles.value}
                                        `}
                                    >

                                        {Number.isFinite(
                                            Number(
                                                mlProbability
                                            )
                                        )
                                            ? `${Number(
                                                mlProbability
                                            ).toFixed(2)}%`
                                            : '—'}

                                    </p>

                                </div>

                                {/* PREDICTED NDCI */}

                                <div className="rounded-xl bg-white/80 p-4">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Predicted NDCI
                                    </p>

                                    <p className="mt-1 text-3xl font-bold text-slate-900">

                                        {Number.isFinite(
                                            Number(
                                                mlNDCI
                                            )
                                        )
                                            ? Number(
                                                mlNDCI
                                            ).toFixed(4)
                                            : '—'}

                                    </p>

                                </div>

                            </div>

                            {/* CONFIDENCE / SCORE */}

                            <div className="mt-4 flex items-center justify-between rounded-xl bg-white/70 px-4 py-3">

                                <div>

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Model Confidence
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-slate-800">
                                        {mlConfidence}
                                    </p>

                                </div>

                                <div className="text-right">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Risk Score
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-slate-800">

                                        {Number.isFinite(
                                            Number(
                                                mlRiskScore
                                            )
                                        )
                                            ? `${Number(
                                                mlRiskScore
                                            ).toFixed(2)}%`
                                            : '—'}

                                    </p>

                                </div>

                            </div>

                            <p className="mt-4 text-xs text-slate-600">

                                Uses live satellite/weather inputs
                                sent through the XGBoost/SVR
                                prediction pipeline.

                            </p>

                        </div>

                        {/* =================================================
                            IOT SENSOR EVALUATION
                            ================================================= */}

                        <div
                            className={`
                                rounded-2xl
                                border
                                p-6
                                shadow-sm
                                ${iotStyles.container}
                            `}
                        >

                            {/* HEADER */}

                            <div className="flex items-start justify-between">

                                <div>

                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                                        IoT Sensor Evaluation
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                                        ESP32 Water-Quality Sensors
                                    </h2>

                                </div>

                                <div
                                    className={`
                                        rounded-full
                                        border
                                        px-3
                                        py-1
                                        text-xs
                                        font-bold
                                        ${iotStyles.badge}
                                    `}
                                >
                                    {iotConnectionStatus}
                                </div>

                            </div>

                            {/* DEVICE / IOT RISK */}

                            <div className="mt-4 rounded-xl bg-white/80 px-4 py-3">

                                <div className="flex items-center justify-between">

                                    <div>

                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                            Device
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-slate-800">

                                            {telemetry?.device_id ||
                                                'ECOWATCH-01'}

                                        </p>

                                    </div>

                                    <div className="text-right">

                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                            IoT Risk
                                        </p>

                                        <p
                                            className={`
                                                mt-1
                                                text-sm
                                                font-bold
                                                ${iotStyles.value}
                                            `}
                                        >
                                            {iotRisk}
                                        </p>

                                    </div>

                                </div>

                            </div>

                            {/* SENSOR VALUES */}

                            <div className="mt-4 grid grid-cols-3 gap-3">

                                {/* PH */}

                                <div className="rounded-xl bg-white/80 p-3">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        pH
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-slate-900">

                                        {telemetry?.ph !== undefined
                                            ? Number(
                                                telemetry.ph
                                            ).toFixed(2)
                                            : '—'}

                                    </p>

                                </div>

                                {/* WATER TEMPERATURE */}

                                <div className="rounded-xl bg-white/80 p-3">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Water Temp
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-slate-900">

                                        {telemetry?.water_temperature_c !== undefined
                                            ? `${Number(
                                                telemetry.water_temperature_c
                                            ).toFixed(2)}°C`
                                            : '—'}

                                    </p>

                                </div>

                                {/* TURBIDITY */}

                                <div className="rounded-xl bg-white/80 p-3">

                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Turbidity
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-slate-900">

                                        {telemetry?.turbidity_ntu_est !== undefined
                                            ? Number(
                                                telemetry.turbidity_ntu_est
                                            ).toFixed(1)
                                            : '—'}

                                    </p>

                                    <p className="text-[9px] text-slate-400">
                                        estimated NTU
                                    </p>

                                </div>

                            </div>

                            {/* TELEMETRY STATUS */}

                            <div className="mt-4 rounded-xl bg-white/70 px-4 py-3">

                                {telemetryError &&
                                !telemetry ? (

                                    <p className="text-xs font-medium text-slate-500">
                                        No IoT telemetry has been received yet.
                                    </p>

                                ) : telemetryAge !== null ? (

                                    <div className="flex items-center justify-between">

                                        <p className="text-xs text-slate-500">

                                            Last received:

                                            {' '}

                                            {telemetryAge < 60
                                                ? `${telemetryAge} seconds ago`
                                                : `${Math.floor(
                                                    telemetryAge / 60
                                                )} minutes ago`}

                                        </p>

                                        <p className="text-xs font-semibold text-slate-500">

                                            {isIoTLive
                                                ? 'Live sensor connection'
                                                : 'Telemetry is stale'}

                                        </p>

                                    </div>

                                ) : (

                                    <p className="text-xs font-medium text-slate-500">
                                        Waiting for ESP32 telemetry...
                                    </p>

                                )}

                            </div>

                            <p className="mt-4 text-xs text-slate-600">

                                Evaluates current physical sensor
                                measurements separately from the
                                ML bloom prediction.

                            </p>

                        </div>

                    </div>

                    {/* =================================================
                        MAIN DASHBOARD GRID
                        ================================================= */}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                        {/* =================================================
                            LEFT COLUMN
                            ================================================= */}

                        <div className="flex flex-col gap-6 lg:col-span-1">

                            {/* PREDICTION PANEL */}

                            <ErrorBoundary
                                fallbackMessage="Prediction module unavailable."
                            >

                                <PredictionPanel
                                    onPredictionComplete={
                                        handleNewPrediction
                                    }

                                    location={
                                        location
                                    }

                                    onLocationChange={
                                        setLocation
                                    }
                                />

                            </ErrorBoundary>

                            {/* MODEL DIAGNOSTICS */}

                            <ErrorBoundary
                                fallbackMessage="Model diagnostics unavailable."
                            >

                                <ModelDiagnostics />

                            </ErrorBoundary>

                        </div>

                        {/* =================================================
                            RIGHT COLUMN
                            ================================================= */}

                        <div className="space-y-6 lg:col-span-2">

                            {/* =================================================
                                FINAL ECO-WATCH RISK
                                ================================================= */}

                            <ErrorBoundary
                                fallbackMessage="Alert module unavailable. Check the prediction response."
                            >

                                <AlertBanner
                                    prediction={
                                        latestPrediction
                                    }
                                />

                            </ErrorBoundary>

                            {/* =================================================
                                SPATIAL MAP
                                ================================================= */}

                            <ErrorBoundary
                                fallbackMessage="Spatial mapping service is currently unavailable."
                            >

                                <SpatialMap
                                    location={
                                        location
                                    }

                                    prediction={
                                        latestPrediction
                                    }
                                />

                            </ErrorBoundary>

                            {/* =================================================
                                HISTORICAL TREND
                                ================================================= */}

                            <ErrorBoundary
                                fallbackMessage="Historical trend charts are temporarily unavailable."
                            >

                                <TrendCharts
                                    history={
                                        history
                                    }
                                />

                            </ErrorBoundary>

                        </div>

                    </div>

                    {/* =================================================
                        PREDICTION HISTORY
                        ================================================= */}

                    <ErrorBoundary
                        fallbackMessage="Prediction history could not be displayed."
                    >

                        <HistoryTable
                            history={
                                history
                            }
                        />

                    </ErrorBoundary>

                </main>

            </div>

            {/* =================================================
                CITIZEN SCIENCE
                ================================================= */}

            <div
                className={
                    activeSection ===
                    'citizen-science'
                        ? 'block'
                        : 'hidden'
                }
            >

                <CitizenSciencePage />

            </div>

        </div>
    );
}