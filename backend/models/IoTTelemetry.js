const mongoose = require('mongoose');

const IoTTelemetrySchema = new mongoose.Schema(
    {
        device_id: {
            type: String,
            required: true,
            trim: true
        },

        water_temperature_c: {
            type: Number,
            required: true
        },

        ph: {
            type: Number,
            required: true,
            min: 0,
            max: 14
        },

        // Raw turbidity sensor output after reconstructing
        // the original voltage from the 10k/10k divider.
        turbidity_voltage: {
            type: Number,
            required: true,
            min: 0
        },

        // Estimated turbidity derived from the published
        // reference voltage-to-NTU curve.
        turbidity_ntu_est: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

// Latest records are frequently requested by the dashboard.
IoTTelemetrySchema.index({
    createdAt: -1
});

module.exports = mongoose.model(
    'IoTTelemetry',
    IoTTelemetrySchema
);