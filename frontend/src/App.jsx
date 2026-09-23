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
    const [stats, setStats] = useState({
        total_predictions: 0,
        safe: 0,
        warning: 0,
        critical: 0,
        emergency: 0,
    });

    const [history, setHistory] = useState([]);
    const [latestPrediction, setLatestPrediction] = useState(null);

    const [isServerOnline, setIsServerOnline] = useState(false);

    // --------------------------------------------------
    // LIVE IoT TELEMETRY
    // --------------------------------------------------
    const [telemetry, setTelemetry] = useState(null);
    const [telemetryLoading, setTelemetryLoading] = useState(true);
    const [telemetryError, setTelemetryError] = useState('');
    const [currentTime, setCurrentTime] = useState(() => Date.now());

    // --------------------------------------------------
    // ACTIVE APPLICATION SECTION
    // --------------------------------------------------
    const [activeSection, setActiveSection] = useState('dashboard');

    // --------------------------------------------------
    // SHARED LOCATION STATE
    // Default: Bellandur Lake for the existing
    // Eco-Watch dashboard.
    // --------------------------------------------------
    const [location, setLocation] = useState({
        lat: 12.9306,
        lon: 77.6710,
    });

    // --------------------------------------------------
    // REFRESH TRIGGER FOR DASHBOARD DATA
    // --------------------------------------------------
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // --------------------------------------------------
    // FETCH DASHBOARD DATA
    // --------------------------------------------------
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

                // Backend status
                if (
                    healthRes.data?.status ===
                    'API is running'
                ) {
                    setIsServerOnline(true);
                } else {
                    setIsServerOnline(false);
                }

                // Statistics
                if (statsRes.data) {
                    setStats(statsRes.data);
                }

                // Prediction history
                if (historyRes.data) {
                    setHistory(historyRes.data);

                    // Use newest historical prediction
                    // as the latest result.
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

    // --------------------------------------------------
    // FETCH LATEST IoT TELEMETRY
    // --------------------------------------------------
    useEffect(() => {
        let cancelled = false;

        const fetchLatestTelemetry = async () => {
            try {
                const response =
                    await api.getLatestIoTTelemetry();

                if (cancelled) {
                    return;
                }

                const data = response?.data?.data;

                if (data) {
                    setTelemetry(data);
                    setTelemetryError('');
                } else {
                    setTelemetryError(
                        'No IoT telemetry data received.'
                    );
                }
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    'IoT telemetry fetch failed:',
                    error
                );

                setTelemetryError(
                    'Unable to retrieve live IoT telemetry.'
                );
            } finally {
                if (!cancelled) {
                    setTelemetryLoading(false);
                }
            }
        };

        fetchLatestTelemetry();

        const intervalId = setInterval(
            fetchLatestTelemetry,
            5000
        );

        return () => {
            cancelled = true;
            clearInterval(intervalId);
        };
    }, []);

    // --------------------------------------------------
    // CLOCK FOR TELEMETRY AGE
    // --------------------------------------------------
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(Date.now());
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, []);

    // --------------------------------------------------
    // TELEMETRY AGE
    // --------------------------------------------------
    const getTelemetryAgeSeconds = () => {
        const timestamp = new Date(
            telemetry?.createdAt
        ).getTime();

        if (!Number.isFinite(timestamp)) {
            return null;
        }

        return Math.max(
            0,
            Math.floor(
                (currentTime - timestamp) / 1000
            )
        );
    };

    const telemetryAgeSeconds =
        getTelemetryAgeSeconds();

    const isTelemetryLive =
        telemetryAgeSeconds !== null &&
        telemetryAgeSeconds <= 15;

    const formatTelemetryTime = () => {
        if (!telemetry?.createdAt) {
            return 'Not available';
        }

        const date = new Date(
            telemetry.createdAt
        );

        if (Number.isNaN(date.getTime())) {
            return 'Not available';
        }

        return date.toLocaleString();
    };

    // --------------------------------------------------
    // NEW PREDICTION CALLBACK
    // --------------------------------------------------
    const handleNewPrediction = (newResult) => {
        setLatestPrediction(newResult);

        toast.success(
            'Prediction completed successfully!'
        );

        // Refresh statistics and history.
        setRefreshTrigger((prev) => prev + 1);
    };

    // --------------------------------------------------
    // MANUAL REFRESH
    // --------------------------------------------------
    const handleRefresh = () => {
        toast('Syncing latest database records...', {
            icon: '🔄',
        });

        setRefreshTrigger((prev) => prev + 1);
    };

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------
    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-50 to-emerald-100 pb-12">

            {/* =================================================
                TOAST NOTIFICATIONS
                ================================================= */}
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#ffffff',
                        color: '#1e293b',
                        border: '1px solid #e2e8f0',
                        boxShadow:
                            '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    },
                }}
            />

            {/* =================================================
                TOP NAVIGATION
                ================================================= */}
            <Navbar
                isOnline={isServerOnline}
                activeSection={activeSection}
                onSectionChange={setActiveSection}
            />

            {/* =================================================
                DASHBOARD
                IMPORTANT:
                This component remains mounted even when
                Citizen Science is active. We only hide it.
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
                        KPI / STATISTICS SECTION
                        ================================================= */}
                    <ErrorBoundary
                        fallbackMessage="Dashboard statistics are temporarily unavailable."
                    >
                        <StatsOverview
                            stats={stats}
                            onRefresh={handleRefresh}
                        />
                    </ErrorBoundary>

                    {/* =================================================
                        LIVE IoT TELEMETRY
                        ================================================= */}
                    <ErrorBoundary
                        fallbackMessage="Live IoT telemetry is temporarily unavailable."
                    >
                        <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur">
                            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-lg font-semibold text-slate-800">
                                            Live IoT Telemetry
                                        </h2>

                                        <span
                                            className={
                                                isTelemetryLive
                                                    ? 'rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700'
                                                    : 'rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700'
                                            }
                                        >
                                            {isTelemetryLive
                                                ? 'LIVE'
                                                : telemetry
                                                  ? 'STALE'
                                                  : 'WAITING'}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm text-slate-500">
                                        ESP32 environmental sensor node
                                    </p>
                                </div>

                                <div className="text-sm text-slate-500">
                                    Device:{' '}
                                    <span className="font-medium text-slate-700">
                                        {telemetry?.device_id ||
                                            'ECOWATCH-01'}
                                    </span>
                                </div>
                            </div>

                            {telemetryLoading && !telemetry ? (
                                <div className="rounded-xl bg-slate-50 p-6 text-sm text-slate-500">
                                    Waiting for the latest ESP32 telemetry...
                                </div>
                            ) : telemetryError && !telemetry ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                                    {telemetryError}
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                        {/* Water Temperature */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <p className="text-sm text-slate-500">
                                                Water Temperature
                                            </p>

                                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                                {Number.isFinite(
                                                    Number(
                                                        telemetry?.water_temperature_c
                                                    )
                                                )
                                                    ? Number(
                                                          telemetry.water_temperature_c
                                                      ).toFixed(2)
                                                    : '--'}
                                                <span className="ml-1 text-base font-medium">
                                                    °C
                                                </span>
                                            </p>
                                        </div>

                                        {/* pH */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <p className="text-sm text-slate-500">
                                                pH
                                            </p>

                                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                                {Number.isFinite(
                                                    Number(
                                                        telemetry?.ph
                                                    )
                                                )
                                                    ? Number(
                                                          telemetry.ph
                                                      ).toFixed(2)
                                                    : '--'}
                                            </p>
                                        </div>

                                        {/* Turbidity Voltage */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <p className="text-sm text-slate-500">
                                                Turbidity Voltage
                                            </p>

                                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                                {Number.isFinite(
                                                    Number(
                                                        telemetry?.turbidity_voltage
                                                    )
                                                )
                                                    ? Number(
                                                          telemetry.turbidity_voltage
                                                      ).toFixed(3)
                                                    : '--'}
                                                <span className="ml-1 text-base font-medium">
                                                    V
                                                </span>
                                            </p>
                                        </div>

                                        {/* Estimated NTU */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <p className="text-sm text-slate-500">
                                                Estimated Turbidity
                                            </p>

                                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                                {Number.isFinite(
                                                    Number(
                                                        telemetry?.turbidity_ntu_est
                                                    )
                                                )
                                                    ? Number(
                                                          telemetry.turbidity_ntu_est
                                                      ).toFixed(2)
                                                    : '--'}
                                                <span className="ml-1 text-base font-medium">
                                                    NTU
                                                </span>
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                Reference-curve estimate
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                                        <span>
                                            Last received:{' '}
                                            {formatTelemetryTime()}
                                        </span>

                                        <span>
                                            {telemetryAgeSeconds !== null
                                                ? `Updated ${telemetryAgeSeconds} second${
                                                      telemetryAgeSeconds === 1
                                                          ? ''
                                                          : 's'
                                                  } ago`
                                                : 'Update age unavailable'}
                                        </span>
                                    </div>

                                    {telemetryError && (
                                        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                                            {telemetryError} Showing the last
                                            successfully received reading.
                                        </div>
                                    )}
                                </>
                            )}
                        </section>
                    </ErrorBoundary>

                    {/* =================================================
                        MAIN DASHBOARD GRID
                        ================================================= */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                        {/* =================================================
                            LEFT COLUMN
                            ================================================= */}
                        <div className="flex flex-col gap-6 lg:col-span-1">

                            {/* Prediction Controls */}
                            <ErrorBoundary
                                fallbackMessage="Prediction module unavailable."
                            >
                                <PredictionPanel
                                    onPredictionComplete={
                                        handleNewPrediction
                                    }
                                    location={location}
                                    onLocationChange={setLocation}
                                />
                            </ErrorBoundary>

                            {/* ML Diagnostics */}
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

                            {/* Alert Banner */}
                            <ErrorBoundary
                                fallbackMessage="Alert module unavailable. Check the prediction response."
                            >
                                <AlertBanner
                                    prediction={
                                        latestPrediction
                                    }
                                />
                            </ErrorBoundary>

                            {/* Spatial Map */}
                            <ErrorBoundary
                                fallbackMessage="Spatial mapping service is currently unavailable."
                            >
                                <SpatialMap
                                    location={location}
                                    prediction={
                                        latestPrediction
                                    }
                                />
                            </ErrorBoundary>

                            {/* Historical Charts */}
                            <ErrorBoundary
                                fallbackMessage="Historical trend charts are temporarily unavailable."
                            >
                                <TrendCharts
                                    history={history}
                                />
                            </ErrorBoundary>

                        </div>
                    </div>

                    {/* =================================================
                        HISTORY / AUDIT LOG
                        ================================================= */}
                    <ErrorBoundary
                        fallbackMessage="Prediction history could not be displayed."
                    >
                        <HistoryTable
                            history={history}
                        />
                    </ErrorBoundary>

                </main>
            </div>

            {/* =================================================
                CITIZEN SCIENCE

                IMPORTANT:
                CitizenSciencePage also remains mounted even
                when Dashboard is active. Its React state is
                therefore preserved.
                ================================================= */}
            <div
                className={
                    activeSection === 'citizen-science'
                        ? 'block'
                        : 'hidden'
                }
            >
                <CitizenSciencePage />
            </div>

        </div>
    );
}
