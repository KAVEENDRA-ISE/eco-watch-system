const mongoose = require('mongoose');

const { Schema } = mongoose;

// --------------------------------------------------
// CITIZEN REPORT SCHEMA
// --------------------------------------------------
const citizenReportSchema = new Schema(
    {
        // ==================================================
        // PHOTO / CLOUDINARY
        // ==================================================
        photo: {
            url: {
                type: String,
                required: true,
            },

            publicId: {
                type: String,
                required: true,
            },

            originalName: {
                type: String,
                default: null,
            },

            format: {
                type: String,
                default: null,
            },

            width: {
                type: Number,
                default: null,
            },

            height: {
                type: Number,
                default: null,
            },

            bytes: {
                type: Number,
                default: null,
            },

            // EXIF GPS extracted from the original image
            exifLocation: {
                latitude: {
                    type: Number,
                    default: null,
                },

                longitude: {
                    type: Number,
                    default: null,
                },

                source: {
                    type: String,
                    default: null,
                },
            },
        },

        // ==================================================
        // OBSERVATION LOCATION
        // GeoJSON Point:
        // coordinates = [longitude, latitude]
        // ==================================================
        location: {
            type: {
                type: String,
                enum: ['Point'],
                required: true,
                default: 'Point',
            },

            coordinates: {
                type: [Number],
                required: true,

                validate: {
                    validator(value) {
                        if (!Array.isArray(value)) {
                            return false;
                        }

                        if (value.length !== 2) {
                            return false;
                        }

                        const [
                            longitude,
                            latitude,
                        ] = value;

                        return (
                            Number.isFinite(
                                longitude
                            ) &&
                            Number.isFinite(
                                latitude
                            ) &&
                            longitude >= -180 &&
                            longitude <= 180 &&
                            latitude >= -90 &&
                            latitude <= 90
                        );
                    },

                    message:
                        'Location coordinates must be [longitude, latitude] with valid ranges.',
                },
            },
        },

        // ==================================================
        // LOCATION SOURCE
        // ==================================================
        locationSource: {
            type: String,
            enum: [
                'photo_exif',
                'device',
                'map',
                'manual',
            ],
            default: 'manual',
        },

        // ==================================================
        // HUMAN-READABLE LOCATION
        // Returned by reverse geocoding.
        // ==================================================
        locationDetails: {
            displayName: {
                type: String,
                default: null,
            },

            name: {
                type: String,
                default: null,
            },

            locality: {
                type: String,
                default: null,
            },

            state: {
                type: String,
                default: null,
            },

            country: {
                type: String,
                default: null,
            },

            displayNameFull: {
                type: String,
                default: null,
            },

            source: {
                type: String,
                default: null,
            },
        },

        // ==================================================
        // OBSERVATION TIME
        // ==================================================
        observedAt: {
            type: Date,
            default: Date.now,
        },

        // ==================================================
        // CITIZEN OBSERVATION
        // These are observations the citizen can directly
        // see/smell rather than laboratory measurements.
        // ==================================================
        observation: {
            odor: {
                type: String,
                enum: [
                    'none',
                    'mild',
                    'strong',
                    'unknown',
                ],
                default: 'unknown',
            },

            description: {
                type: String,
                default: '',
                maxlength: 2000,
            },

            waterColor: {
                type: String,
                default: 'unknown',
            },

            visibleAlgae: {
                type: Boolean,
                default: false,
            },

            surfaceScum: {
                type: Boolean,
                default: false,
            },

            foam: {
                type: Boolean,
                default: false,
            },

            floatingMaterial: {
                type: Boolean,
                default: false,
            },

            visualClarity: {
                type: String,
                default: 'unknown',
            },

            turbidityAppearance: {
                type: String,
                default: 'unknown',
            },
        },

        // ==================================================
        // AI ANALYSIS
        //
        // Stored as Mixed intentionally so the complete
        // Gemini response is preserved without losing
        // fields because of schema naming differences.
        //
        // Example:
        // water_color
        // visible_algae
        // overall_confidence
        // limitations
        // notes
        // model
        // ==================================================
        aiAnalysis: {
            type: Schema.Types.Mixed,
            default: {},
        },

        // ==================================================
        // CITIZEN REVIEW
        // Preserve the user's final corrections separately
        // from the original AI output.
        // ==================================================
        review: {
            reviewedByCitizen: {
                type: Boolean,
                default: false,
            },

            reviewedAt: {
                type: Date,
                default: null,
            },

            waterColor: {
                type: String,
                default: 'unknown',
            },

            visibleAlgae: {
                type: Boolean,
                default: false,
            },

            surfaceScum: {
                type: Boolean,
                default: false,
            },

            foam: {
                type: Boolean,
                default: false,
            },

            floatingMaterial: {
                type: Boolean,
                default: false,
            },

            visualClarity: {
                type: String,
                default: 'unknown',
            },

            turbidityAppearance: {
                type: String,
                default: 'unknown',
            },

            // Preserve the reverse-geocoded location as part
            // of the review snapshot as well.
            locationName: {
                type: Schema.Types.Mixed,
                default: null,
            },

            submittedAt: {
                type: Date,
                default: null,
            },
        },

        // ==================================================
        // REPORT STATUS
        // ==================================================
        status: {
            type: String,
            enum: [
                'SUBMITTED',
                'REVIEWED',
                'FLAGGED',
            ],
            default: 'SUBMITTED',
        },
    },

    {
        timestamps: true,
    }
);

// --------------------------------------------------
// GEOSPATIAL INDEX
// Enables future community-map queries.
// --------------------------------------------------
citizenReportSchema.index({
    location: '2dsphere',
});

// --------------------------------------------------
// MODEL
// --------------------------------------------------
module.exports =
    mongoose.model(
        'CitizenReport',
        citizenReportSchema
    );