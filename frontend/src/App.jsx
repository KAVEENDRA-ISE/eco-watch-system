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
    const [latestPrediction, setLatestPrediction] =
        useState(null);

    const [isServerOnline, setIsServerOnline] =
        useState(false);

    // --------------------------------------------------
    // ACTIVE APPLICATION SECTION
    // --------------------------------------------------
    const [activeSection, setActiveSection] =
        useState('dashboard');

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
    const [refreshTrigger, setRefreshTrigger] =
        useState(0);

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
                    setStats(
                        statsRes.data
                    );
                }

                // Prediction history
                if (historyRes.data) {
                    setHistory(
                        historyRes.data
                    );

                    // Use newest historical prediction
                    // as the latest result.
                    if (
                        historyRes.data
                            .length > 0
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
    // NEW PREDICTION CALLBACK
    // --------------------------------------------------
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

    // --------------------------------------------------
    // MANUAL REFRESH
    // --------------------------------------------------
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
                TOP NAVIGATION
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
               
                IMPORTANT:
                This component remains mounted even when
                Citizen Science is active. We only hide it.
                ================================================= */}
            <div
                className={
                    activeSection ===
                    'dashboard'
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
                            onRefresh={
                                handleRefresh
                            }
                        />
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
                                    location={
                                        location
                                    }
                                    onLocationChange={
                                        setLocation
                                    }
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
                                    location={
                                        location
                                    }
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
                                    history={
                                        history
                                    }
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
                            history={
                                history
                            }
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