import { useState } from 'react';
import { Send, Satellite } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function PredictionPanel({ onPredictionComplete }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    Month: 5,
    Mean_Temp_C: 28.5,
    Air_Temp_C: 30.2,
    Wind_Speed_kmh: 12.5,
    pH_Level: 7.2
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: parseFloat(e.target.value) });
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
          <p className="text-xs text-slate-500 mt-0.5">Manual Parameter Override</p>
        </div>
        <button type="button" className="p-2 bg-slate-50 text-slate-500 rounded-lg border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-colors" title="Sync Satellite Data">
          <Satellite className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4 flex-grow bg-slate-50/50">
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
              <span className="animate-pulse">Processing...</span>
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