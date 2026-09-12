import { useState } from 'react';
import {
  Send,
  Satellite,
  MapPin,
  Globe,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Thermometer,
  Wind,
  FlaskConical,
  Gauge,
  MapPinned,
} from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

const getErrorMessage = (error, fallbackMessage) => {
  // Backend returned a structured error
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }

  // Backend returned a message
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  // Network/server unavailable
  if (!error?.response && error?.request) {
    return 'Unable to reach the Eco-Watch API. Please check that the backend server is running.';
  }

  // JavaScript / runtime error
  if (error?.message) {
    return error.message;
  }

  return fallbackMessage;
};

export default function PredictionPanel({
  onPredictionComplete,
  location,
  onLocationChange,
}) {
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    Month: new Date().getMonth() + 1,
    Mean_Temp_C: 28.5,
    Air_Temp_C: 30.2,
    Wind_Speed_kmh: 12.5,
    pH_Level: 7.2,
  });

  // --------------------------------------------------
  // FORM INPUT HANDLING
  // --------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value === '' ? '' : parseFloat(value),
    }));

    setFormError('');
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;

    onLocationChange({
      ...location,
      [name]: value === '' ? '' : parseFloat(value),
    });

    setFormError('');
  };

  // --------------------------------------------------
  // PRESET LOCATION
  // --------------------------------------------------

  const handlePresetChange = (e) => {
    const value = e.target.value;

    if (!value) {
      return;
    }

    const [latValue, lonValue] = value.split(',');

    const lat = parseFloat(latValue);
    const lon = parseFloat(lonValue);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setFormError(
        'The selected monitoring location contains invalid coordinates.'
      );
      return;
    }

    onLocationChange({
      lat,
      lon,
    });

    setFormError('');
  };

  // --------------------------------------------------
  // SATELLITE / WEATHER SYNC
  // --------------------------------------------------

  const handleSatelliteSync = async () => {
    if (loading || isSyncing) {
      return;
    }

    const lat = Number(location?.lat);
    const lon = Number(location?.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setFormError(
        'Enter valid latitude and longitude before synchronizing data.'
      );

      toast.error('Invalid monitoring coordinates.');

      return;
    }

    setFormError('');
    setIsSyncing(true);

    const loadingToast = toast.loading(
      `Synchronizing data for ${lat.toFixed(4)}, ${lon.toFixed(4)}...`
    );

    try {
      const response = await api.getSatelliteData(lat, lon);
      const data = response?.data;

      // Validate API response before using it
      if (
        !data ||
        !Number.isFinite(Number(data.Month)) ||
        !Number.isFinite(Number(data.Water_Temp_C)) ||
        !Number.isFinite(Number(data.Air_Temp_C)) ||
        !Number.isFinite(Number(data.Wind_Speed_kmh))
      ) {
        throw new Error(
          'Satellite service returned incomplete or invalid environmental data.'
        );
      }

      setFormData((prev) => ({
        ...prev,
        Month: Number(data.Month),
        Mean_Temp_C: Number(data.Water_Temp_C),
        Air_Temp_C: Number(data.Air_Temp_C),
        Wind_Speed_kmh: Number(data.Wind_Speed_kmh),
      }));

      toast.success('Environmental data synchronized successfully.', {
        id: loadingToast,
      });
    } catch (error) {
      console.error('Satellite Sync Error:', error);

      const message = getErrorMessage(
        error,
        'Failed to synchronize environmental data.'
      );

      toast.error(message, {
        id: loadingToast,
      });

      setFormError(message);
    } finally {
      setIsSyncing(false);
    }
  };

  // --------------------------------------------------
  // PREDICTION SUBMISSION
  // --------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (loading || isSyncing) {
      return;
    }

    setFormError('');

    const lat = Number(location?.lat);
    const lon = Number(location?.lon);
    const month = Number(formData.Month);
    const pH = Number(formData.pH_Level);
    const waterTemp = Number(formData.Mean_Temp_C);
    const airTemp = Number(formData.Air_Temp_C);
    const windSpeed = Number(formData.Wind_Speed_kmh);

    // ------------------------------------------------
    // CLIENT-SIDE VALIDATION
    // ------------------------------------------------

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setFormError('Please enter valid monitoring coordinates.');

      toast.error('Invalid latitude or longitude.');

      return;
    }

    if (lat < -90 || lat > 90) {
      setFormError('Latitude must be between -90 and 90 degrees.');

      toast.error('Invalid latitude.');

      return;
    }

    if (lon < -180 || lon > 180) {
      setFormError('Longitude must be between -180 and 180 degrees.');

      toast.error('Invalid longitude.');

      return;
    }

    if (!Number.isFinite(month) || month < 1 || month > 12) {
      setFormError('Month must be between 1 and 12.');

      toast.error('Invalid month value.');

      return;
    }

    if (!Number.isFinite(pH) || pH < 0 || pH > 14) {
      setFormError('pH must be between 0 and 14.');

      toast.error('Invalid pH value.');

      return;
    }

    if (!Number.isFinite(waterTemp) || !Number.isFinite(airTemp)) {
      setFormError('Temperature values must be valid numbers.');

      toast.error('Invalid temperature value.');

      return;
    }

    if (!Number.isFinite(windSpeed) || windSpeed < 0) {
      setFormError('Wind speed must be a non-negative number.');

      toast.error('Invalid wind speed.');

      return;
    }

    // ------------------------------------------------
    // BUILD CLEAN API PAYLOAD
    // ------------------------------------------------

    const payload = {
      Month: month,
      Mean_Temp_C: waterTemp,
      Air_Temp_C: airTemp,
      Wind_Speed_kmh: windSpeed,
      pH_Level: pH,
    };

    setLoading(true);

    const loadingToast = toast.loading(
      'Running Eco-Watch prediction pipeline...'
    );

    try {
      const response = await api.predict(payload);
      const result = response?.data;

      // Validate prediction response
      if (!result || typeof result !== 'object') {
        throw new Error(
          'The prediction service returned an invalid response.'
        );
      }

      if (typeof result.status !== 'string') {
        throw new Error(
          'Prediction response is missing the risk status.'
        );
      }

      // App.jsx owns the success toast.
      toast.dismiss(loadingToast);
      onPredictionComplete(result);
    } catch (error) {
      console.error('Prediction Error:', error);

      const message = getErrorMessage(
        error,
        'Prediction failed. Please try again.'
      );

      toast.error(message, {
        id: loadingToast,
      });

      setFormError(message);
    } finally {
      setLoading(false);
    }
  };

  const displayLat = Number(location?.lat);
  const displayLon = Number(location?.lon);

  const coordinatesValid =
    Number.isFinite(displayLat) &&
    Number.isFinite(displayLon) &&
    displayLat >= -90 &&
    displayLat <= 90 &&
    displayLon >= -180 &&
    displayLon <= 180;

  return (
    <section
      className="glass-panel overflow-hidden"
      aria-labelledby="prediction-panel-title"
    >
      {/* ==================================================
          HEADER
         ================================================== */}
      <div className="border-b border-slate-200/70 bg-white/75 px-5 py-4 backdrop-blur-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100">
                <Gauge
                  className="h-5 w-5 text-sky-600"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h2
                  id="prediction-panel-title"
                  className="text-base font-black tracking-tight text-slate-900"
                >
                  Telemetry Input
                </h2>

                <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                  Configure environmental parameters
                </p>
              </div>
            </div>
          </div>

          {/* API Sync */}
          <button
            type="button"
            onClick={handleSatelliteSync}
            disabled={isSyncing || loading}
            aria-label="Synchronize environmental data"
            title="Synchronize environmental data"
            className="group flex shrink-0 items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sky-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSyncing ? (
              <Loader2
                className="h-4 w-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Satellite
                className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12"
                aria-hidden="true"
              />
            )}

            <span className="hidden text-[10px] font-black uppercase tracking-[0.12em] sm:inline">
              {isSyncing ? 'Syncing' : 'Sync API'}
            </span>
          </button>
        </div>

        {/* Mode strip */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                coordinatesValid
                  ? 'bg-emerald-500'
                  : 'bg-red-500'
              }`}
              aria-hidden="true"
            />

            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Monitoring Target
            </span>
          </div>

          <div className="flex items-center gap-2 text-right">
            <MapPinned
              className="h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />

            <span className="font-mono text-[10px] font-bold text-slate-700">
              {coordinatesValid
                ? `${displayLat.toFixed(4)}, ${displayLon.toFixed(4)}`
                : 'Invalid coordinates'}
            </span>
          </div>
        </div>
      </div>

      {/* ==================================================
          FORM
         ================================================== */}
      <form
        onSubmit={handleSubmit}
        className="flex grow flex-col gap-5 bg-slate-50/55 p-5"
        noValidate
      >
        {/* API / validation error */}
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 shadow-sm"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
              aria-hidden="true"
            />

            <span className="leading-relaxed">
              {formError}
            </span>
          </div>
        )}

        {/* ==================================================
            SECTION: MONITORING LOCATION
           ================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">
                01 · Monitoring Location
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Select a target or enter coordinates manually
              </p>
            </div>

            <MapPin
              className="h-4 w-4 text-sky-500"
              aria-hidden="true"
            />
          </div>

          {/* Quick location */}
          <div>
            <label
              htmlFor="location-preset"
              className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
            >
              <Globe
                className="h-3 w-3"
                aria-hidden="true"
              />
              Quick Load Location
            </label>

            <select
              id="location-preset"
              className="premium-input cursor-pointer border-slate-200 bg-white text-xs font-medium text-slate-700"
              onChange={handlePresetChange}
              defaultValue=""
              disabled={loading || isSyncing}
            >
              <option value="" disabled>
                Select a monitoring station
              </option>

              <optgroup label="Bengaluru Local Targets">

  <option value="12.9376,77.6701">
    Bellandur Lake
  </option>

  <option value="12.9487,77.7392">
    Varthur Lake
  </option>

  <option value="12.9825,77.6191">
    Ulsoor Lake
  </option>

  <option value="12.9069,77.6161">
    Madiwala Lake
  </option>

  <option value="12.9252,77.6496">
    Agara Lake
  </option>

</optgroup>

              <optgroup label="Global Monitoring Stations">
                <option value="41.8362,-81.0456">
                  Lake Erie, Ohio, USA
                </option>

                <option value="31.2333,120.1833">
                  Taihu Lake, China
                </option>

                <option value="-1.0,33.0">
                  Lake Victoria, Africa
                </option>

                <option value="34.1110,74.8732">
                  Dal Lake, Jammu & Kashmir
                </option>
              </optgroup>
            </select>
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="latitude"
                className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                Latitude
              </label>

              <input
                id="latitude"
                type="number"
                name="lat"
                step="any"
                min="-90"
                max="90"
                value={location?.lat ?? ''}
                onChange={handleLocationChange}
                className="premium-input border-sky-100 bg-sky-50/30 font-mono"
                required
                disabled={loading || isSyncing}
              />
            </div>

            <div>
              <label
                htmlFor="longitude"
                className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                Longitude
              </label>

              <input
                id="longitude"
                type="number"
                name="lon"
                step="any"
                min="-180"
                max="180"
                value={location?.lon ?? ''}
                onChange={handleLocationChange}
                className="premium-input border-sky-100 bg-sky-50/30 font-mono"
                required
                disabled={loading || isSyncing}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-200/80" />

        {/* ==================================================
            SECTION: ENVIRONMENTAL PARAMETERS
           ================================================== */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">
                02 · Environmental Parameters
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Values used by the prediction pipeline
              </p>
            </div>

            <Thermometer
              className="h-4 w-4 text-emerald-500"
              aria-hidden="true"
            />
          </div>

          {/* Month + pH */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="month"
                className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                Month
              </label>

              <input
                id="month"
                type="number"
                name="Month"
                min="1"
                max="12"
                value={formData.Month}
                onChange={handleChange}
                className="premium-input"
                required
                disabled={loading || isSyncing}
              />

              <p className="mt-1 text-[9px] text-slate-400">
                Range: 1–12
              </p>
            </div>

            <div>
              <label
                htmlFor="ph-level"
                className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                <FlaskConical
                  className="h-3 w-3"
                  aria-hidden="true"
                />
                pH Level
              </label>

              <input
                id="ph-level"
                type="number"
                name="pH_Level"
                step="0.1"
                min="0"
                max="14"
                value={formData.pH_Level}
                onChange={handleChange}
                className="premium-input"
                required
                disabled={loading || isSyncing}
              />

              <p className="mt-1 text-[9px] text-slate-400">
                Range: 0–14
              </p>
            </div>
          </div>

          {/* Water temperature */}
          <div>
            <label
              htmlFor="water-temp"
              className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
            >
              <Thermometer
                className="h-3 w-3"
                aria-hidden="true"
              />
              Water Surface Temperature
            </label>

            <div className="relative">
              <input
                id="water-temp"
                type="number"
                name="Mean_Temp_C"
                step="0.1"
                value={formData.Mean_Temp_C}
                onChange={handleChange}
                className="premium-input pr-14"
                required
                disabled={loading || isSyncing}
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                °C
              </span>
            </div>
          </div>

          {/* Air temperature */}
          <div>
            <label
              htmlFor="air-temp"
              className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
            >
              <Thermometer
                className="h-3 w-3"
                aria-hidden="true"
              />
              Air Temperature
            </label>

            <div className="relative">
              <input
                id="air-temp"
                type="number"
                name="Air_Temp_C"
                step="0.1"
                value={formData.Air_Temp_C}
                onChange={handleChange}
                className="premium-input pr-14"
                required
                disabled={loading || isSyncing}
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                °C
              </span>
            </div>
          </div>

          {/* Wind speed */}
          <div>
            <label
              htmlFor="wind-speed"
              className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
            >
              <Wind
                className="h-3 w-3"
                aria-hidden="true"
              />
              Wind Speed
            </label>

            <div className="relative">
              <input
                id="wind-speed"
                type="number"
                name="Wind_Speed_kmh"
                step="0.1"
                min="0"
                value={formData.Wind_Speed_kmh}
                onChange={handleChange}
                className="premium-input pr-20"
                required
                disabled={loading || isSyncing}
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                km/h
              </span>
            </div>
          </div>
        </div>

        {/* ==================================================
            DATA STATUS
           ================================================== */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-3 py-2.5">
          {isSyncing ? (
            <>
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-sky-500"
                aria-hidden="true"
              />

              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                Synchronizing environmental data
              </span>
            </>
          ) : coordinatesValid ? (
            <>
              <CheckCircle2
                className="h-3.5 w-3.5 text-emerald-500"
                aria-hidden="true"
              />

              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Inputs ready for prediction
              </span>
            </>
          ) : (
            <>
              <AlertCircle
                className="h-3.5 w-3.5 text-red-500"
                aria-hidden="true"
              />

              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                Check monitoring coordinates
              </span>
            </>
          )}
        </div>

        {/* ==================================================
            PREDICTION ACTION
           ================================================== */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={loading || isSyncing}
            aria-busy={loading}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-slate-900 px-4 py-3.5 font-bold text-white shadow-lg shadow-slate-900/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-900/20 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {/* subtle animated highlight */}
            <span
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              aria-hidden="true"
            />

            {loading ? (
              <>
                <Loader2
                  className="relative h-4 w-4 animate-spin"
                  aria-hidden="true"
                />

                <span className="relative text-xs uppercase tracking-[0.12em]">
                  Processing Model...
                </span>
              </>
            ) : (
              <>
                <span className="relative text-xs uppercase tracking-[0.12em]">
                  Run Prediction
                </span>

                <Send
                  className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </>
            )}
          </button>

          <p className="mt-2 text-center text-[9px] font-medium text-slate-400">
            XGBoost classification + SVR severity estimation
          </p>
        </div>
      </form>
    </section>
  );
}