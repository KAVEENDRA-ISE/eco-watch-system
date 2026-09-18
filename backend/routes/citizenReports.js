const express = require('express');

const upload = require('../middleware/upload');
const CitizenReport = require('../models/CitizenReport');

const { uploadImage } = require('../services/imageStorage');
const { analyzeImage } = require('../services/imageAnalysis');
const {
    reverseGeocode,
} = require('../services/geocodingService');

const router = express.Router();

// --------------------------------------------------
// POST /api/citizen-reports/upload-photo
//
// Upload a citizen photograph to Cloudinary.
//
// This is intentionally separate from final report
// submission so the uploaded image can first go through
// EXIF extraction and AI analysis.
// --------------------------------------------------
router.post(
    '/upload-photo',
    upload.single('photo'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    error: 'No photo was uploaded.',
                });
            }

            const result = await uploadImage(
                req.file.buffer,
                req.file.originalname
            );

            return res.status(201).json({
                message: 'Photo uploaded successfully.',
                photo: {
                    url: result.secure_url,
                    publicId: result.public_id,
                    originalName: req.file.originalname,
                    format: result.format,
                    width: result.width,
                    height: result.height,
                    bytes: result.bytes,
                },
            });
        } catch (error) {
            console.error(
                'Citizen photo upload failed:',
                error
            );

            return res.status(500).json({
                error: 'Failed to upload citizen photo.',
            });
        }
    }
);

// --------------------------------------------------
// POST /api/citizen-reports/analyze-photo
//
// Analyze a previously uploaded Cloudinary image.
//
// This does NOT create the final citizen report yet.
// --------------------------------------------------
router.post(
    '/analyze-photo',
    async (req, res) => {
        try {
            const {
                imageUrl,
                mimeType,
            } = req.body;

            if (!imageUrl) {
                return res.status(400).json({
                    error: 'imageUrl is required for AI analysis.',
                });
            }

            console.log(
                '[Citizen AI] Starting image analysis...'
            );

            const analysis =
                await analyzeImage({
                    imageUrl,
                    mimeType:
                        mimeType ||
                        'image/jpeg',
                });

            console.log(
                '[Citizen AI] Image analysis completed.'
            );

            return res.json({
                message: 'Photo analyzed successfully.',
                analysis,
            });
        } catch (error) {
            console.error(
                '[Citizen AI] Analysis failed:',
                error
            );

            return res.status(500).json({
                error:
                    error.message ||
                    'Failed to analyze the uploaded photo.',
            });
        }
    }
);

// --------------------------------------------------
// GET /api/citizen-reports/reverse-geocode
//
// Convert latitude/longitude into a human-readable
// location name using the geocoding service.
// --------------------------------------------------
router.get(
    '/reverse-geocode',
    async (req, res) => {
        try {
            const latitude = Number(
                req.query.lat
            );

            const longitude = Number(
                req.query.lon
            );

            // ------------------------------------------
            // VALIDATE COORDINATES
            // ------------------------------------------
            if (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                latitude < -90 ||
                latitude > 90 ||
                longitude < -180 ||
                longitude > 180
            ) {
                return res.status(400).json({
                    error:
                        'Valid latitude and longitude are required.',
                });
            }

            console.log(
                `[Geocoding] Reverse lookup for ${latitude}, ${longitude}`
            );

            const location =
                await reverseGeocode(
                    latitude,
                    longitude
                );

            console.log(
                `[Geocoding] Location identified: ${location.displayName}`
            );

            return res.json({
                location,
            });
        } catch (error) {
            console.error(
                '[Geocoding] Reverse lookup failed:',
                error
            );

            return res.status(502).json({
                error:
                    'Unable to identify the location name.',
            });
        }
    }
);

// --------------------------------------------------
// POST /api/citizen-reports
//
// Create the final citizen observation record.
// --------------------------------------------------
router.post(
    '/',
    async (req, res) => {
        try {
            const {
                photo,
                location,
                locationSource,
                locationDetails,
                observedAt,
                observation,
                aiAnalysis,
                review,
            } = req.body;

            // ------------------------------------------
            // PHOTO VALIDATION
            // ------------------------------------------
            if (
                !photo ||
                !photo.url ||
                !photo.publicId
            ) {
                return res.status(400).json({
                    error:
                        'Photo information is required.',
                });
            }

            // ------------------------------------------
            // LOCATION VALIDATION
            // Expected GeoJSON:
            // {
            //   type: "Point",
            //   coordinates: [longitude, latitude]
            // }
            // ------------------------------------------
            if (
                !location ||
                location.type !== 'Point' ||
                !Array.isArray(
                    location.coordinates
                ) ||
                location.coordinates.length !== 2
            ) {
                return res.status(400).json({
                    error:
                        'Valid GeoJSON location is required.',
                });
            }

            const [
                longitude,
                latitude,
            ] = location.coordinates;

            // ------------------------------------------
            // COORDINATE VALIDATION
            // ------------------------------------------
            if (
                typeof longitude !== 'number' ||
                typeof latitude !== 'number' ||
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 ||
                longitude > 180 ||
                latitude < -90 ||
                latitude > 90
            ) {
                return res.status(400).json({
                    error:
                        'Invalid longitude or latitude.',
                });
            }

            // ------------------------------------------
            // LOCATION DETAILS
            //
            // Prefer the explicitly supplied
            // locationDetails object. If it is absent,
            // use the confirmed location stored inside
            // review.locationName.
            // ------------------------------------------
            const resolvedLocationDetails =
                locationDetails ||
                review?.locationName ||
                null;

            // ------------------------------------------
            // CREATE REPORT
            // ------------------------------------------
            const report =
                await CitizenReport.create({
                    photo,

                    location,

                    locationSource:
                        locationSource ||
                        'manual',

                    locationDetails:
                        resolvedLocationDetails,

                    observedAt:
                        observedAt ||
                        new Date(),

                    observation:
                        observation || {},

                    aiAnalysis:
                        aiAnalysis || {},

                    review:
                        review || {},
                });

            return res.status(201).json({
                message:
                    'Citizen report submitted successfully.',
                report,
            });
        } catch (error) {
            console.error(
                'Citizen report creation failed:',
                error
            );

            return res.status(500).json({
                error:
                    'Failed to create citizen report.',
            });
        }
    }
);

// --------------------------------------------------
// GET /api/citizen-reports
//
// Get recent citizen reports.
// --------------------------------------------------
router.get(
    '/',
    async (req, res) => {
        try {
            const reports =
                await CitizenReport.find()
                    .sort({
                        createdAt: -1,
                    })
                    .limit(100);

            return res.json(reports);
        } catch (error) {
            console.error(
                'Failed to fetch citizen reports:',
                error
            );

            return res.status(500).json({
                error:
                    'Failed to retrieve citizen reports.',
            });
        }
    }
);

module.exports = router;