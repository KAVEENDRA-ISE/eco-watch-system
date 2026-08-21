import { useState } from 'react';
import { Send, Satellite, MapPin, Globe } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function PredictionPanel({ onPredictionComplete }) {
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Dynamic Location State
  const [location, setLocation] = useState({ lat: 12.9306, lon: 77.6710 });
  
  const [formData, setFormData] = useState({
    Month: new Date().getMonth() + 1,
    Mean_Temp_C: 28.5,
    Air_Temp_C: 30.2,
    Wind_Speed_kmh: 12.5,
    pH_Level: 7.2
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: parseFloat(e.target.value) });
  };

  const handleLocationChange = (e) => {
    setLocation({ ...location, [e.target.name]: parseFloat(e.target.value) || '' });
  };

  const handlePresetChange = (e) => {
    if (!e.target.value) return;
    const [lat, lon] = e.target.value.split(',');
    setLocation({ lat: parseFloat(lat), lon: parseFloat(lon) });
  };

  const handleSatelliteSync = async () => {
    setIsSyncing(true);
    const loadingToast = toast.loading(`Targeting coordinates: ${location.lat}, ${location.lon}...`, {
      style: { background: '#0F172A', color: '#38BDF8', border: '1px solid #0369A1' }
    });

    try {
      const response = await api.getSatelliteData(location.lat, location.lon);
      const data = response.data;

      setFormData(prev => ({
        ...prev,
        Month: data.Month,
        Mean_Temp_C: data.Water_Temp_C,
        Air_Temp_C: data.Air_Temp_C,
        Wind_Speed_kmh: data.Wind_Speed_kmh
      }));

      toast.success('Live telemetry synchronized!', { id: loadingToast });
    } catch (error) {
      console.error("Satellite Sync Error:", error);
      toast.error('Failed to sync satellite data.', { id: loadingToast });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const loadingToast = toast.loading('Running ML Prediction Pipeline...');
    
    try {
      const response = await api.predict(formData);
      toast.dismiss(loadingToast);
      onPredictionComplete(response.data);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.response?.data?.error || 'Prediction failed. Check server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-100 bg-white flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900">Telemetry Input</h2>
          <p className="text-xs text-slate-500 mt-0.5">Global Parameter Override</p>
        </div>
        
        <button 
          type="button" 
          onClick={handleSatelliteSync}
          disabled={isSyncing}
          className="p-2 bg-slate-50 text-sky-600 rounded-lg border border-slate-200 hover:bg-sky-50 transition-colors disabled:opacity-50 flex items-center space-x-2 px-3 shadow-sm"
          title="Sync Real-Time Satellite Data"
        >
          <Satellite className={`w-4 h-4 ${isSyncing ? 'animate-pulse text-sky-400' : ''}`} />
          <span className="text-xs font-semibold uppercase tracking-wider hidden sm:block">Sync API</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4 grow bg-slate-50/50 flex flex-col">
        
        {/* Quick Load Dropdown */}
        <div className="mb-2">
          <label className="input-label flex items-center text-slate-500">
            <Globe className="w-3 h-3 mr-1" /> Quick Load Coordinates (Optional)
          </label>
          <select 
            className="premium-input border-slate-200 text-slate-600 text-xs cursor-pointer"
            onChange={handlePresetChange}
            defaultValue=""
          >
            <option value="" disabled>-- Select a test location or type coordinates below --</option>
            <optgroup label="Bengaluru Local Targets">
              <option value="12.9306,77.6710">Bellandur Lake</option>
              <option value="12.9407,77.7460">Varthur Lake</option>
              <option value="12.9818,77.6206">Ulsoor Lake</option>
              <option value="12.9158,77.6186">Madiwala Lake</option>
              <option value="12.9252,77.6496">Agara Lake</option>
            </optgroup>
            <optgroup label="Global Monitoring Stations">
              <option value="41.8362,-81.0456">Lake Erie, Ohio, USA</option>
              <option value="31.2333,120.1833">Taihu Lake, China</option>
              <option value="-1.0,33.0">Lake Victoria, Africa</option>
              <option value="34.1110,74.8732">Dal Lake, Jammu & Kashmir</option>
            </optgroup>
          </select>
        </div>

        {/* Visible Coordinate Inputs (Proves the app is dynamic) */}
        <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200/60 mb-2">
          <div>
            <label className="input-label flex items-center text-sky-700">
              <MapPin className="w-3 h-3 mr-1" /> Latitude
            </label>
            <input type="number" name="lat" step="any" value={location.lat} onChange={handleLocationChange} className="premium-input border-sky-100 focus:ring-sky-900/10 bg-sky-50/30" required />
          </div>
          <div>
            <label className="input-label flex items-center text-sky-700">
              <MapPin className="w-3 h-3 mr-1" /> Longitude
            </label>
            <input type="number" name="lon" step="any" value={location.lon} onChange={handleLocationChange} className="premium-input border-sky-100 focus:ring-sky-900/10 bg-sky-50/30" required />
          </div>
        </div>

        {/* Standard Environmental Inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="input-label">Month (1-12)</label>
            <input type="number" name="Month" min="1" max="12" value={formData.Month} onChange={handleChange} className="premium-input" required />
          </div>
          <div>
            <label className="input-label">pH Level</label>
            <input type="number" name="pH_Level" step="0.1" min="0" max="14" value={formData.pH_Level} onChange={handleChange} className="premium-input" required />
          </div>
        </div>

        <div>
          <label className="input-label">Water Surface Temp (°C)</label>
          <input type="number" name="Mean_Temp_C" step="0.1" value={formData.Mean_Temp_C} onChange={handleChange} className="premium-input" required />
        </div>

        <div>
          <label className="input-label">Air Temperature (°C)</label>
          <input type="number" name="Air_Temp_C" step="0.1" value={formData.Air_Temp_C} onChange={handleChange} className="premium-input" required />
        </div>

        <div>
          <label className="input-label">Wind Speed (km/h)</label>
          <input type="number" name="Wind_Speed_kmh" step="0.1" value={formData.Wind_Speed_kmh} onChange={handleChange} className="premium-input" required />
        </div>

        <div className="pt-4 mt-auto">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-slate-900 text-white py-3 px-4 rounded-lg font-semibold hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/20 transition-all disabled:opacity-70"
          >
            {loading ? (
              <span className="animate-pulse">Processing Model...</span>
            ) : (
              <>
                <span>Run Prediction</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}