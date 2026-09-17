import { useEffect, useRef, useState } from 'react';

import {
    LoaderCircle,
    MapPin,
    Navigation,
    CheckCircle2,
    AlertCircle,
    Camera,
    MapPinned,
} from 'lucide-react';

import {
    MapContainer,
    Marker,
    TileLayer,
    useMap,
    useMapEvents,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import { citizenScienceApi } from '../../services/citizenScienceApi';

// --------------------------------------------------
// DEFAULT MAP VIEW
// Generic for any water body.
// --------------------------------------------------
const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

// --------------------------------------------------
// MAP CLICK HANDLER
// --------------------------------------------------
function MapClickHandler({ onLocationSelect }) {
    useMapEvents({
        click(event) {
            onLocationSelect({
                lat: event.latlng.lat,
                lon: event.latlng.lng,
                source: 'map',
            });
        },
    });

    return null;
}

// --------------------------------------------------
// RECENTER MAP
// This effect only updates the Leaflet map itself.
// It does NOT update React state.
// --------------------------------------------------
function RecenterMap({ location }) {
    const map = useMap();

    useEffect(() => {
        if (!location) {
            return;
        }

        map.setView(
            [location.lat, location.lon],
            15,
            {
                animate: true,
            }
        );
    }, [location, map]);

    return null;
}

// --------------------------------------------------
// FORMAT COORDINATE
// --------------------------------------------------
function formatCoordinate(value) {
    if (typeof value !== 'number') {
        return '--';
    }

    return value.toFixed(6);
}

// --------------------------------------------------
// LOCATION SOURCE LABEL
// --------------------------------------------------
function getSourceLabel(source) {
    switch (source) {
        case 'photo_exif':
            return 'Photo GPS';

        case 'device':
            return 'Device GPS';

        case 'map':
            return 'Map Selection';

        default:
            return 'Location';
    }
}

// --------------------------------------------------
// SOURCE ICON
// --------------------------------------------------
function SourceIcon({ source }) {
    if (source === 'photo_exif') {
        return (
            <Camera className="h-5 w-5 text-blue-700" />
        );
    }

    if (source === 'device') {
        return (
            <Navigation className="h-5 w-5 text-emerald-700" />
        );
    }

    return (
        <MapPinned className="h-5 w-5 text-slate-700" />
    );
}

// --------------------------------------------------
// MAIN LOCATION PICKER
// --------------------------------------------------
export default function LocationPicker({
    initialLocation = null,
    onConfirm,
}) {
    // Because CitizenSciencePage gives this component a new
    // key for each new photo, the initial EXIF location is
    // safely used as the starting location here.
    const [selectedLocation, setSelectedLocation] =
        useState(() => initialLocation);

    const [locationName, setLocationName] =
        useState(null);

    const [isLocating, setIsLocating] =
        useState(false);

    const [isGeocoding, setIsGeocoding] =
        useState(false);

    const [error, setError] =
        useState('');

    // Used to prevent an older reverse-geocoding response
    // from overwriting a newer map selection.
    const geocodeRequestRef =
        useRef(0);

    // Used to debounce repeated map clicks.
    const geocodeTimerRef =
        useRef(null);

    // --------------------------------------------------
    // CLEAN UP DEBOUNCE TIMER
    // No state updates are performed here.
    // --------------------------------------------------
    useEffect(() => {
        return () => {
            if (geocodeTimerRef.current) {
                clearTimeout(
                    geocodeTimerRef.current
                );
            }
        };
    }, []);

    // --------------------------------------------------
    // REVERSE GEOCODE
    // --------------------------------------------------
    const reverseGeocodeLocation = async (
        location
    ) => {
        if (!location) {
            return null;
        }

        const requestId =
            geocodeRequestRef.current + 1;

        geocodeRequestRef.current =
            requestId;

        setIsGeocoding(true);
        setError('');

        try {
            const response =
                await citizenScienceApi.reverseGeocode(
                    location.lat,
                    location.lon
                );

            // Ignore stale responses.
            if (
                requestId !==
                geocodeRequestRef.current
            ) {
                return null;
            }

            const result =
                response.data?.location;

            if (!result) {
                throw new Error(
                    'No location information was returned.'
                );
            }

            setLocationName({
                ...result,
                source: location.source,
            });

            return result;
        } catch (geocodeError) {
            console.error(
                'Reverse geocoding failed:',
                geocodeError
            );

            if (
                requestId ===
                geocodeRequestRef.current
            ) {
                setLocationName(null);

                setError(
                    'The coordinates were detected, but the place name could not be identified. You can still confirm the location using the map.'
                );
            }

            return null;
        } finally {
            if (
                requestId ===
                geocodeRequestRef.current
            ) {
                setIsGeocoding(false);
            }
        }
    };

    // --------------------------------------------------
    // SCHEDULE REVERSE GEOCODING
    // --------------------------------------------------
    const scheduleReverseGeocode = (
        location
    ) => {
        if (geocodeTimerRef.current) {
            clearTimeout(
                geocodeTimerRef.current
            );
        }

        geocodeTimerRef.current =
            setTimeout(() => {
                reverseGeocodeLocation(
                    location
                );
            }, 700);
    };

    // --------------------------------------------------
    // USE PHOTO GPS
    // --------------------------------------------------
    const usePhotoLocation = () => {
        if (!initialLocation) {
            return;
        }

        const location = {
            ...initialLocation,
            source: 'photo_exif',
        };

        setError('');
        setSelectedLocation(location);

        // This is triggered by a user action,
        // so the state update is fine.
        reverseGeocodeLocation(
            location
        );
    };

    // --------------------------------------------------
    // DEVICE GPS
    // --------------------------------------------------
    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            setError(
                'Geolocation is not supported by this browser.'
            );

            return;
        }

        setIsLocating(true);
        setError('');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const location = {
                    lat:
                        position.coords.latitude,
                    lon:
                        position.coords.longitude,
                    source: 'device',
                };

                setSelectedLocation(
                    location
                );

                setLocationName(null);

                setIsLocating(false);

                reverseGeocodeLocation(
                    location
                );
            },
            (locationError) => {
                console.error(
                    'Geolocation failed:',
                    locationError
                );

                let message =
                    'Unable to get your current location.';

                if (
                    locationError.code ===
                    locationError.PERMISSION_DENIED
                ) {
                    message =
                        'Location permission was denied. You can select the observation point directly on the map.';
                } else if (
                    locationError.code ===
                    locationError.POSITION_UNAVAILABLE
                ) {
                    message =
                        'Your current location is unavailable. Please select the point on the map.';
                } else if (
                    locationError.code ===
                    locationError.TIMEOUT
                ) {
                    message =
                        'Location request timed out. Please try again or select the point on the map.';
                }

                setError(message);
                setIsLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 30000,
            }
        );
    };

    // --------------------------------------------------
    // MAP SELECTION
    // --------------------------------------------------
    const handleMapLocation = (
        location
    ) => {
        setError('');
        setLocationName(null);
        setSelectedLocation(location);

        scheduleReverseGeocode(
            location
        );
    };

    // --------------------------------------------------
    // CONFIRM LOCATION
    // --------------------------------------------------
    const handleConfirm = () => {
        if (!selectedLocation) {
            setError(
                'Please select or confirm the observation location.'
            );

            return;
        }

        onConfirm({
            ...selectedLocation,

            locationName:
                locationName
                    ? {
                          displayName:
                              locationName.displayName,

                          name:
                              locationName.name,

                          locality:
                              locationName.locality,

                          state:
                              locationName.state,

                          country:
                              locationName.country,

                          displayNameFull:
                              locationName.displayNameFull,

                          source:
                              locationName.source,
                      }
                    : null,

            confirmedAt:
                new Date().toISOString(),
        });
    };

    return (
        <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

            {/* =================================================
                HEADER
                ================================================= */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-emerald-100 p-3">
                        <MapPin className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Observation Location
                        </h2>

                        <p className="text-sm text-slate-500">
                            Confirm where this observation was recorded.
                        </p>
                    </div>

                </div>

                {selectedLocation && (
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Location selected
                    </span>
                )}

            </div>

            {/* =================================================
                LOCATION SOURCE OPTIONS
                ================================================= */}
            <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-3">

                {/* PHOTO GPS */}
                {initialLocation && (
                    <button
                        type="button"
                        onClick={usePhotoLocation}
                        className={`rounded-xl border p-4 text-left transition ${
                            selectedLocation?.source ===
                            'photo_exif'
                                ? 'border-blue-300 bg-blue-50 shadow-sm'
                                : 'border-slate-200 bg-white/70 hover:border-blue-200 hover:bg-blue-50/40'
                        }`}
                    >
                        <div className="flex items-center gap-3">

                            <div className="rounded-lg bg-blue-100 p-2">
                                <Camera className="h-5 w-5 text-blue-700" />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-slate-800">
                                    Use Photo GPS
                                </p>

                                <p className="text-xs text-slate-500">
                                    Embedded in the image
                                </p>
                            </div>

                        </div>

                        <div className="mt-3 text-xs font-semibold text-blue-700">
                            {formatCoordinate(
                                initialLocation.lat
                            )}
                            {' , '}
                            {formatCoordinate(
                                initialLocation.lon
                            )}
                        </div>
                    </button>
                )}

                {/* DEVICE GPS */}
                <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={isLocating}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-emerald-100 p-2">

                            {isLocating ? (
                                <LoaderCircle className="h-5 w-5 animate-spin text-emerald-700" />
                            ) : (
                                <Navigation className="h-5 w-5 text-emerald-700" />
                            )}

                        </div>

                        <div>
                            <p className="text-sm font-bold text-slate-800">
                                Use Current Location
                            </p>

                            <p className="text-xs text-slate-500">
                                Device GPS
                            </p>
                        </div>

                    </div>
                </button>

                {/* MAP SELECTION */}
                <div className="flex items-center rounded-xl border border-slate-200 bg-white/70 p-4">

                    <div className="rounded-lg bg-slate-100 p-2">
                        <MapPinned className="h-5 w-5 text-slate-600" />
                    </div>

                    <div className="ml-3">
                        <p className="text-sm font-bold text-slate-800">
                            Select on Map
                        </p>

                        <p className="text-xs text-slate-500">
                            Click anywhere below
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                PHOTO GPS NOTICE
                ================================================= */}
            {initialLocation &&
                !locationName &&
                selectedLocation?.source ===
                    'photo_exif' &&
                !isGeocoding && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4">

                        <Camera className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                        <div>
                            <p className="text-sm font-semibold text-blue-900">
                                GPS coordinates found in photo
                            </p>

                            <p className="mt-1 text-xs leading-5 text-blue-700">
                                Click "Use Photo GPS" above to identify
                                the mapped location name.
                            </p>
                        </div>

                    </div>
                )}

            {/* =================================================
                LOCATION IDENTIFICATION
                ================================================= */}
            {selectedLocation && (
                <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/60 p-5">

                    <div className="flex items-start gap-3">

                        <div className="rounded-xl bg-blue-100 p-2.5">
                            <SourceIcon
                                source={
                                    selectedLocation.source
                                }
                            />
                        </div>

                        <div className="min-w-0 flex-1">

                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                                        Location Identified
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-slate-900">
                                        {isGeocoding
                                            ? 'Identifying location...'
                                            : locationName?.displayName ||
                                              'Location selected'}
                                    </p>
                                </div>

                                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                    {getSourceLabel(
                                        selectedLocation.source
                                    )}
                                </span>

                            </div>

                            {isGeocoding && (
                                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-blue-700">
                                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                                    Finding the nearest mapped place...
                                </div>
                            )}

                            {!isGeocoding &&
                                locationName && (
                                    <p className="mt-2 text-sm text-slate-600">
                                        {[
                                            locationName.locality,
                                            locationName.state,
                                            locationName.country,
                                        ]
                                            .filter(
                                                Boolean
                                            )
                                            .join(
                                                ', '
                                            )}
                                    </p>
                                )}

                            <div className="mt-3 text-xs font-semibold text-slate-500">
                                GPS:{' '}
                                {formatCoordinate(
                                    selectedLocation.lat
                                )}
                                {' , '}
                                {formatCoordinate(
                                    selectedLocation.lon
                                )}
                            </div>

                        </div>

                    </div>

                </div>
            )}

            {/* =================================================
                MAP
                ================================================= */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">

                <MapContainer
                    center={
                        selectedLocation
                            ? [
                                  selectedLocation.lat,
                                  selectedLocation.lon,
                              ]
                            : DEFAULT_CENTER
                    }
                    zoom={
                        selectedLocation
                            ? 15
                            : DEFAULT_ZOOM
                    }
                    scrollWheelZoom
                    className="h-[430px] w-full"
                >
                    <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapClickHandler
                        onLocationSelect={
                            handleMapLocation
                        }
                    />

                    <RecenterMap
                        location={
                            selectedLocation
                        }
                    />

                    {selectedLocation && (
                        <Marker
                            position={[
                                selectedLocation.lat,
                                selectedLocation.lon,
                            ]}
                        />
                    )}
                </MapContainer>

            </div>

            {/* =================================================
                ERROR
                ================================================= */}
            {error && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                    <p className="text-sm leading-5 text-red-700">
                        {error}
                    </p>

                </div>
            )}

            {/* =================================================
                CONFIRM
                ================================================= */}
            <div className="mt-6 flex justify-end">

                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={
                        !selectedLocation ||
                        isGeocoding
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                    {isGeocoding ? (
                        <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Identifying Location...
                        </>
                    ) : (
                        <>
                            <CheckCircle2 className="h-4 w-4" />
                            Confirm Location
                        </>
                    )}
                </button>

            </div>

        </section>
    );
}