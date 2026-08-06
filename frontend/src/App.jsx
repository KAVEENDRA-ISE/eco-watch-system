import { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { api } from './services/api';

// Components
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import PredictionPanel from './components/PredictionPanel';
import AlertBanner from './components/AlertBanner';
import TrendCharts from './components/TrendCharts';
import HistoryTable from './components/HistoryTable';

export default function App() {
  const [stats, setStats] = useState({ total_predictions: 0, safe: 0, warning: 0, critical: 0, emergency: 0 });
  const [history, setHistory] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [isServerOnline, setIsServerOnline] = useState(false);
  
  // This is our magic trigger. Whenever it changes, useEffect runs again!
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [healthRes, statsRes, historyRes] = await Promise.all([
          api.checkHealth().catch(() => ({ data: { status: 'Offline' } })),
          api.getStats(),
          api.getHistory()
        ]);
        
        if (healthRes.data?.status === 'API is running') setIsServerOnline(true);
        if (statsRes.data) setStats(statsRes.data);
        if (historyRes.data) {
          setHistory(historyRes.data);
          if (historyRes.data.length > 0) setLatestPrediction(historyRes.data[0]);
        }
      } catch (error) {
        console.error("Dashboard initialization failed:", error);
        toast.error("Failed to connect to the backend server.");
      }
    };

    fetchDashboardData();
  }, [refreshTrigger]); // ESLint is completely happy because we only depend on this state

  // Callback for when the PredictionPanel successfully gets a new result
  const handleNewPrediction = (newResult) => {
    setLatestPrediction(newResult);
    toast.success('Prediction completed successfully!');
    setRefreshTrigger(prev => prev + 1); // This safely triggers the useEffect to fetch fresh stats/history
  };

  // NEW: Manual Refresh Function for the Sync Button
  const handleRefresh = () => {
    toast('Syncing latest database records...', { icon: '🔄' });
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Premium Light Toast Notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          style: { background: '#ffffff', color: '#1e293b', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' } 
        }} 
      />
      
      {/* Top Navigation & Status */}
      <Navbar isOnline={isServerOnline} />
      
      {/* Main Dashboard Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 mt-16">
        
        {/* KPI Cards Row NOW WITH REFRESH PROP */}
        <StatsOverview stats={stats} onRefresh={handleRefresh} />
        
        {/* Middle Section: Controls & Live Results */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Input Panel */}
          <div className="lg:col-span-1">
            <PredictionPanel onPredictionComplete={handleNewPrediction} />
          </div>
          
          {/* Right Column: Alert Banner & Charts */}
          <div className="lg:col-span-2 space-y-6">
            <AlertBanner prediction={latestPrediction} />
            <TrendCharts history={history} />
          </div>
          
        </div>

        {/* Bottom Section: Audit Log */}
        <HistoryTable history={history} />
        
      </main>
    </div>
  );
}