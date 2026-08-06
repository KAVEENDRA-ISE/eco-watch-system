const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
    status: { type: String, required: true },
    confidence: { type: String, required: true },
    risk_score: { type: Number, required: true },
    bloom_probability: { type: Number, required: true },
    predicted_ndci: { type: Number, required: true },
    recommendation: { type: String, required: true },
    model_version: { type: String, required: true },
    inputs: {
        Month: { type: Number, required: true },
        Mean_Temp_C: { type: Number, required: true },
        Air_Temp_C: { type: Number, required: true },
        Wind_Speed_kmh: { type: Number, required: true },
        pH_Level: { type: Number }
    }
}, {
    timestamps: true // Automatically creates 'createdAt' and 'updatedAt' as proper Date objects
});

// Index for ultra-fast sorting when React asks for the latest history
predictionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Prediction', predictionSchema);