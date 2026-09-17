import { useEffect, useRef, useState } from 'react';

import {
    Camera,
    ImagePlus,
    LoaderCircle,
    Upload,
    X,
    CheckCircle2,
    AlertCircle,
    MapPin,
} from 'lucide-react';

import exifr from 'exifr';

import { citizenScienceApi } from '../../services/citizenScienceApi';

export default function PhotoUploader({
    onUploadComplete,
}) {
    const fileInputRef = useRef(null);

    const [selectedFile, setSelectedFile] =
        useState(null);

    const [previewUrl, setPreviewUrl] =
        useState('');

    const [uploading, setUploading] =
        useState(false);

    const [readingExif, setReadingExif] =
        useState(false);

    const [exifLocation, setExifLocation] =
        useState(null);

    const [uploadedPhoto, setUploadedPhoto] =
        useState(null);

    const [error, setError] =
        useState('');

    // --------------------------------------------------
    // CLEAN UP OBJECT URL
    // --------------------------------------------------
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // --------------------------------------------------
    // EXTRACT GPS FROM PHOTO EXIF
    // --------------------------------------------------
    const extractPhotoGps = async (file) => {
        setReadingExif(true);

        try {
            const gps = await exifr.gps(file);

            if (
                gps &&
                typeof gps.latitude === 'number' &&
                typeof gps.longitude === 'number'
            ) {
                const location = {
                    latitude: gps.latitude,
                    longitude: gps.longitude,
                    source: 'photo_exif',
                };

                setExifLocation(location);

                return location;
            }

            setExifLocation(null);

            return null;
        } catch (error) {
            console.warn(
                'No usable EXIF GPS data found:',
                error
            );

            setExifLocation(null);

            return null;
        } finally {
            setReadingExif(false);
        }
    };

    // --------------------------------------------------
    // FILE SELECTION
    // --------------------------------------------------
    const handleFileSelect = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setError('');
        setUploadedPhoto(null);
        setExifLocation(null);

        if (!file.type.startsWith('image/')) {
            setSelectedFile(null);
            setPreviewUrl('');

            setError(
                'Please select a valid image file.'
            );

            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setSelectedFile(null);
            setPreviewUrl('');

            setError(
                'Image size must be 10 MB or smaller.'
            );

            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(file);
        setPreviewUrl(
            URL.createObjectURL(file)
        );

        // Read EXIF GPS in the browser.
        await extractPhotoGps(file);
    };

    // --------------------------------------------------
    // OPEN FILE PICKER
    // --------------------------------------------------
    const handleChoosePhoto = () => {
        fileInputRef.current?.click();
    };

    // --------------------------------------------------
    // CLEAR PHOTO
    // --------------------------------------------------
    const handleClear = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(null);
        setPreviewUrl('');
        setUploadedPhoto(null);
        setExifLocation(null);
        setError('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // --------------------------------------------------
    // UPLOAD PHOTO
    // --------------------------------------------------
    const handleUpload = async () => {
        if (!selectedFile) {
            setError(
                'Please select a photo first.'
            );

            return;
        }

        setUploading(true);
        setError('');

        try {
            // If EXIF reading is still running, finish it first.
            let detectedExifLocation =
                exifLocation;

            if (readingExif) {
                detectedExifLocation =
                    await extractPhotoGps(
                        selectedFile
                    );
            }

            const response =
                await citizenScienceApi.uploadPhoto(
                    selectedFile
                );

            const photo =
                response.data?.photo;

            if (!photo?.url) {
                throw new Error(
                    'Upload succeeded but no photo URL was returned.'
                );
            }

            const enrichedPhoto = {
                ...photo,

                exifLocation:
                    detectedExifLocation
                        ? {
                              latitude:
                                  detectedExifLocation.latitude,
                              longitude:
                                  detectedExifLocation.longitude,
                              source: 'photo_exif',
                          }
                        : null,
            };

            setUploadedPhoto(
                enrichedPhoto
            );

            if (onUploadComplete) {
                onUploadComplete(
                    enrichedPhoto
                );
            }
        } catch (uploadError) {
            console.error(
                'Citizen photo upload failed:',
                uploadError
            );

            setError(
                uploadError.response?.data?.error ||
                    uploadError.message ||
                    'Photo upload failed. Please try again.'
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <section className="glass-panel rounded-2xl border border-white p-6 shadow-sm">

            {/* =================================================
                HEADER
                ================================================= */}
            <div className="mb-5">
                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-emerald-100 p-3">
                        <Camera className="h-6 w-6 text-emerald-700" />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Submit an Observation
                        </h2>

                        <p className="text-sm text-slate-500">
                            Upload a photo of the water or surrounding environment.
                        </p>
                    </div>

                </div>
            </div>

            {/* =================================================
                FILE INPUT
                ================================================= */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                className="hidden"
            />

            {/* =================================================
                EMPTY STATE
                ================================================= */}
            {!previewUrl && (
                <button
                    type="button"
                    onClick={handleChoosePhoto}
                    className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 px-6 py-12 transition hover:border-emerald-400 hover:bg-emerald-50/40"
                >
                    <div className="mb-4 rounded-full bg-emerald-100 p-4">
                        <ImagePlus className="h-8 w-8 text-emerald-700" />
                    </div>

                    <span className="text-base font-semibold text-slate-800">
                        Upload or take a photo
                    </span>

                    <span className="mt-1 text-sm text-slate-500">
                        JPG, PNG or WebP • Maximum 10 MB
                    </span>
                </button>
            )}

            {/* =================================================
                SELECTED PHOTO
                ================================================= */}
            {previewUrl && (
                <div className="space-y-4">

                    {/* Photo preview */}
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                        <img
                            src={previewUrl}
                            alt="Citizen observation preview"
                            className="max-h-[500px] w-full object-contain"
                        />

                        <button
                            type="button"
                            onClick={handleClear}
                            disabled={uploading}
                            className="absolute right-3 top-3 rounded-full bg-slate-900/80 p-2 text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                            title="Remove photo"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* File information */}
                    <div className="rounded-xl border border-slate-200 bg-white/70 p-4">

                        <p className="truncate text-sm font-semibold text-slate-800">
                            {selectedFile?.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {(
                                (selectedFile?.size || 0) /
                                1024 /
                                1024
                            ).toFixed(2)}{' '}
                            MB
                        </p>

                    </div>

                    {/* =================================================
                        EXIF GPS STATUS
                        ================================================= */}
                    {readingExif && (
                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white/70 p-4">

                            <LoaderCircle className="h-5 w-5 animate-spin text-emerald-600" />

                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    Reading photo metadata...
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Checking whether the image contains GPS
                                    coordinates.
                                </p>
                            </div>

                        </div>
                    )}

                    {!readingExif &&
                        exifLocation && (
                            <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4">

                                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                                <div>
                                    <p className="text-sm font-semibold text-blue-900">
                                        GPS location found in photo
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-blue-700">
                                        Eco-Watch found embedded GPS coordinates
                                        in this photograph. You can review them
                                        before confirming the observation location.
                                    </p>

                                    <div className="mt-2 text-xs font-semibold text-blue-800">
                                        {exifLocation.latitude.toFixed(6)}
                                        {' , '}
                                        {exifLocation.longitude.toFixed(6)}
                                    </div>
                                </div>

                            </div>
                        )}

                    {!readingExif &&
                        !exifLocation && (
                            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        No photo GPS found
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        This image does not contain usable GPS
                                        metadata. You can use device GPS or select
                                        the observation point on the map later.
                                    </p>
                                </div>

                            </div>
                        )}

                    {/* =================================================
                        UPLOAD ACTIONS
                        ================================================= */}
                    {!uploadedPhoto && (
                        <div className="flex flex-col gap-3 sm:flex-row">

                            <button
                                type="button"
                                onClick={handleChoosePhoto}
                                disabled={uploading}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Upload className="h-4 w-4" />
                                Choose Different Photo
                            </button>

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={
                                    uploading ||
                                    readingExif
                                }
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {uploading ? (
                                    <>
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Uploading...
                                    </>
                                ) : readingExif ? (
                                    <>
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Reading Photo...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-4 w-4" />
                                        Upload Photo
                                    </>
                                )}
                            </button>

                        </div>
                    )}

                    {/* =================================================
                        UPLOAD SUCCESS
                        ================================================= */}
                    {uploadedPhoto && (
                        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                            <div>
                                <p className="text-sm font-semibold text-emerald-900">
                                    Photo uploaded successfully
                                </p>

                                <p className="mt-1 text-xs text-emerald-700">
                                    The image is securely stored and ready for
                                    AI analysis.
                                </p>
                            </div>

                        </div>
                    )}

                </div>
            )}

            {/* =================================================
                ERROR
                ================================================= */}
            {error && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                    <p className="text-sm text-red-700">
                        {error}
                    </p>

                </div>
            )}

        </section>
    );
}