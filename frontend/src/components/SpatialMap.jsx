import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet marker fix for Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const DEFAULT_LOCATION = {
  lat: 12.9306,
  lon: 77.6710,
};

// --------------------------------------------------
// STATUS CONFIGURATION
// --------------------------------------------------

const STATUS_CONFIG = {
  SAFE: {
    label: 'SAFE',
    color: '#10B981',
    light: '#ECFDF5',
    border: '#A7F3D0',
  },

  WARNING: {
    label: 'WARNING',
    color: '#F59E0B',
    light: '#FFFBEB',
    border: '#FDE68A',
  },

  CRITICAL: {
    label: 'CRITICAL',
    color: '#EF4444',
    light: '#FEF2F2',
    border: '#FECACA',
  },

  EMERGENCY: {
    label: 'EMERGENCY',
    color: '#8B5CF6',
    light: '#F5F3FF',
    border: '#DDD6FE',
  },
};

// --------------------------------------------------
// MAP VIEW UPDATER
// --------------------------------------------------

function MapUpdater({ lat, lon }) {
  const map = useMap();

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return;
    }

    map.flyTo([lat, lon], 12, {
      animate: true,
      duration: 1.5,
    });
  }, [lat, lon, map]);

  return null;
}

// --------------------------------------------------
// STATUS-AWARE MARKER
// --------------------------------------------------

function createStatusIcon(status) {
  const config =
    STATUS_CONFIG[status] ||
    STATUS_CONFIG.SAFE;

  return L.divIcon({
    className: '',
    html: `
      <div
        style="
          position: relative;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
        "
      >
        <div
          style="
            position: absolute;
            width: 32px;
            height: 32px;
            border-radius: 9999px;
            background: ${config.color};
            opacity: 0.18;
          "
        ></div>

        <div
          style="
            position: relative;
            width: 20px;
            height: 20px;
            border-radius: 9999px;
            background: ${config.color};
            border: 3px solid white;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.35);
          "
        ></div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
}

// --------------------------------------------------
// MAIN MAP
// --------------------------------------------------

export default function SpatialMap({
  location,
  prediction,
}) {
  const lat = Number.isFinite(location?.lat)
    ? location.lat
    : DEFAULT_LOCATION.lat;

  const lon = Number.isFinite(location?.lon)
    ? location.lon
    : DEFAULT_LOCATION.lon;

  const center = [lat, lon];

  const status =
    typeof prediction?.status === 'string'
      ? prediction.status.toUpperCase()
      : 'SAFE';

  const statusConfig =
    STATUS_CONFIG[status] ||
    STATUS_CONFIG.SAFE;

  const riskValue = Number(
    prediction?.bloom_probability
  );

  const riskScore = Number.isFinite(riskValue)
    ? Math.max(0, Math.min(100, riskValue))
    : null;

  const ndciValue = Number(
    prediction?.predicted_ndci
  );

  const predictedNdci = Number.isFinite(ndciValue)
    ? ndciValue
    : null;

  const markerIcon = createStatusIcon(status);

  return (
    <section
      className="glass-panel relative z-0 h-72 w-full overflow-hidden sm:h-80 lg:h-[34rem]"
      aria-label="Eco-Watch spatial monitoring map"
    >
      {/* ==================================================
          MAP HEADER
         ================================================== */}
      <div className="absolute left-0 top-0 z-[400] w-full border-b border-slate-200 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">

          {/* Left side */}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: statusConfig.color,
                }}
                aria-hidden="true"
              />

              <h3 className="truncate text-xs font-black uppercase tracking-wider text-slate-800">
                Target Lake Geometry
              </h3>
            </div>

            <p className="mt-0.5 text-[9px] text-slate-400">
              Observation location
            </p>
          </div>

          {/* Right side */}
          <div className="flex shrink-0 items-center gap-2">
            <span
              className="hidden rounded-full border px-2 py-1 text-[9px] font-black uppercase tracking-wider sm:inline-flex"
              style={{
                color: statusConfig.color,
                backgroundColor: statusConfig.light,
                borderColor: statusConfig.border,
              }}
            >
              {status}
            </span>

            <span className="font-mono text-[10px] font-bold text-slate-500">
              {lat.toFixed(4)}, {lon.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* ==================================================
          MAP
         ================================================== */}
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker
          position={center}
          icon={markerIcon}
        >
          <Popup>
            <div
              style={{
                minWidth: '190px',
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: statusConfig.color,
                  marginBottom: '4px',
                }}
              >
                {status} Monitoring Point
              </div>

              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  marginBottom: '8px',
                }}
              >
                Observation Point
              </div>

              <div
                style={{
                  fontSize: '11px',
                  color: '#64748B',
                  lineHeight: '1.6',
                }}
              >
                <div>
                  <strong>Latitude:</strong>{' '}
                  {lat.toFixed(4)}
                </div>

                <div>
                  <strong>Longitude:</strong>{' '}
                  {lon.toFixed(4)}
                </div>

                {riskScore !== null && (
                  <div>
                    <strong>Risk:</strong>{' '}
                    {riskScore.toFixed(2)}%
                  </div>
                )}

                {predictedNdci !== null && (
                  <div>
                    <strong>Predicted NDCI:</strong>{' '}
                    {predictedNdci.toFixed(4)}
                  </div>
                )}
              </div>
            </div>
          </Popup>
        </Marker>

        <MapUpdater
          lat={lat}
          lon={lon}
        />
      </MapContainer>

      {/* ==================================================
          MAP STATUS PANEL
         ================================================== */}
      <div className="absolute bottom-3 left-3 right-3 z-[400]">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/70 bg-white/90 px-3 py-2 shadow-lg backdrop-blur-md">

          <div className="flex min-w-0 items-center gap-2">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: statusConfig.light,
                border: `1px solid ${statusConfig.border}`,
              }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: statusConfig.color,
                }}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">
                Current Risk State
              </p>

              <p
                className="truncate text-xs font-bold"
                style={{
                  color: statusConfig.color,
                }}
              >
                {status}
              </p>
            </div>
          </div>

          <div className="text-right">
            {riskScore !== null ? (
              <>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Risk Score
                </p>

                <p className="text-sm font-black text-slate-900">
                  {riskScore.toFixed(2)}%
                </p>
              </>
            ) : (
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Awaiting prediction
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}