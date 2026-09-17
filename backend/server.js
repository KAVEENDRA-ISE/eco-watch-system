const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // Workaround for Windows local DNS SRV resolution

const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const Prediction = require('./models/Prediction');
const citizenReportRoutes = require('./routes/citizenReports');
const cloudinary = require('./config/cloudinary');
// Constants
const PORT = process.env.PORT || 5000;
const HISTORY_LIMIT = 50;
const MODEL_VERSION = "1.0";

const app = express();
app.use(cors());
app.use(express.json());
app.use(
    '/api/citizen-reports',
    citizenReportRoutes
);

// Global Mongoose Configuration
mongoose.set('bufferCommands', false);

// Connect to MongoDB Atlas (family: 4 forces IPv4 socket resolution)
mongoose.connect(process.env.MONGO_URI, { family: 4 })
    .then(() => console.log('✅ Connected to MongoDB Atlas successfully!'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err));
    // Cloudinary connectivity check
cloudinary.api.ping()
    .then((result) => {
        console.log(
            `✅ Connected to Cloudinary successfully! Status: ${result.status}`
        );
    })
    .catch((err) => {
        console.error(
            '❌ Cloudinary Connection Error:',
            err.message
        );
    });

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: "API is running", version: MODEL_VERSION, timestamp: new Date() });
});

// Dashboard KPI Stats Endpoint (For React Header Cards)
app.get('/api/stats', async (req, res) => {
    try {
        const total = await Prediction.countDocuments();
        const safe = await Prediction.countDocuments({ status: "SAFE" });
        const warning = await Prediction.countDocuments({ status: "WARNING" });
        const critical = await Prediction.countDocuments({ status: "CRITICAL" });
        const emergency = await Prediction.countDocuments({ status: "EMERGENCY" });

        res.json({
            total_predictions: total,
            safe: safe,
            warning: warning,
            critical: critical,
            emergency: emergency
        });
    } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
        res.status(500).json({ error: "Failed to retrieve prediction statistics." });
    }
});

// History Endpoint (For React Charts & Tables)
app.get('/api/history', async (req, res) => {
    try {
        const history = await Prediction.find()
            .sort({ createdAt: -1 })
            .limit(HISTORY_LIMIT);
        res.json(history);
    } catch (err) {
        console.error("Failed to fetch history:", err);
        res.status(500).json({ error: "Failed to retrieve prediction history." });
    }
});

// Prediction Endpoint with Database Persistence
app.post('/api/predict', (req, res) => {
    const { Month, Mean_Temp_C, Air_Temp_C, Wind_Speed_kmh, pH_Level } = req.body;

    // Input Validation
    if (typeof Month !== 'number' || Month < 1 || Month > 12) {
        return res.status(400).json({ error: "Invalid Month. Must be an integer between 1 and 12." });
    }
    if (typeof Mean_Temp_C !== 'number' || typeof Air_Temp_C !== 'number') {
        return res.status(400).json({ error: "Temperatures must be numeric." });
    }
    if (typeof Wind_Speed_kmh !== 'number' || Wind_Speed_kmh < 0) {
        return res.status(400).json({ error: "Wind speed must be a positive number." });
    }
    if (pH_Level !== undefined && (typeof pH_Level !== 'number' || pH_Level < 0 || pH_Level > 14)) {
        return res.status(400).json({ error: "pH level must be between 0 and 14." });
    }

    const payload = JSON.stringify({ Month, Mean_Temp_C, Air_Temp_C, Wind_Speed_kmh });
    const pythonExecutable = path.join(__dirname, '..', 'env', 'Scripts', 'python.exe');
    const scriptPath = path.join(__dirname, '..', 'ml-engine', 'predict_bridge.py');

    const pythonProcess = spawn(pythonExecutable, [scriptPath, payload]);
    let dataString = '';

    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error(`Python Stderr: ${data.toString()}`);
    });

    pythonProcess.on('close', async (code) => {
        if (code !== 0) {
            console.error(`Python script crashed with code ${code}.`);
            return res.status(500).json({ error: `Python process exited with error code ${code}.` });
        }

        try {
            const result = JSON.parse(dataString.trim());
            
            if (result.error) {
                return res.status(500).json({ error: result.error });
            }

            const prob = result.bloom_probability;
            const ndci = result.predicted_ndci;
            
            let alertStatus = "SAFE";
            let recommendation = "No significant bloom risk detected.";
            let confidence = "LOW";

            const probPercentage = parseFloat((prob * 100).toFixed(2));
            const safeNDCI = parseFloat(ndci.toFixed(4));

            if (probPercentage < 40) confidence = "LOW";
            else if (probPercentage <= 70) confidence = "MEDIUM";
            else confidence = "HIGH";

            if (pH_Level !== undefined && (pH_Level > 9.0 || pH_Level < 6.0)) {
                alertStatus = "EMERGENCY";
                recommendation = "Critical water quality anomaly detected. IoT sensor override activated.";
                confidence = "HIGH";
            } else if (prob > 0.8 || ndci > 0.35 || (prob > 0.7 && ndci > 0.3)) {
                alertStatus = "CRITICAL";
                recommendation = "High probability of harmful algal bloom detected. Immediate inspection recommended.";
            } else if (prob > 0.4 || ndci > 0.2) {
                alertStatus = "WARNING";
                recommendation = "Elevated bloom risk detected. Increased monitoring recommended.";
            }

            const responsePayload = {
                model_version: MODEL_VERSION,
                status: alertStatus,
                confidence: confidence,
                risk_score: probPercentage,
                bloom_probability: probPercentage,
                predicted_ndci: safeNDCI,
                recommendation: recommendation,
                inputs: { Month, Mean_Temp_C, Air_Temp_C, Wind_Speed_kmh, pH_Level }
            };

            // Non-blocking database save
            try {
                const newPrediction = await Prediction.create(responsePayload);
                responsePayload.prediction_id = newPrediction._id;
                responsePayload.createdAt = newPrediction.createdAt;
            } catch (dbError) {
                console.error("Database save failed, but returning prediction anyway:", dbError);
                responsePayload.createdAt = new Date();
            }

            res.json(responsePayload);

        } catch (error) {
            console.error("Failed to parse Python output:", error);
            res.status(500).json({ error: "Server processing error." });
        }
    });
});
// Phase 6: LIVE Satellite Sync Endpoint
// Phase 6: LIVE Satellite Sync Endpoint (With Error Logging)
app.get('/api/satellite', (req, res) => {
    // 1. Force coordinates to be strings for the spawn process
    const lat = (req.query.lat || 12.9306).toString();
    const lon = (req.query.lon || 77.6710).toString();
    
    console.log(`[Satellite Sync] Initiating GEE fetch for coordinates: Lat ${lat}, Lon ${lon}`);

    const pythonExecutable = path.join(__dirname, '..', 'env', 'Scripts', 'python.exe');
    const scriptPath = path.join(__dirname, '..', 'ml-engine', 'gee_sync.py');
    
    const pythonProcess = spawn(pythonExecutable, [scriptPath, lat, lon]);
    let dataString = '';

    // Catch output
    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    // Catch Python errors
    pythonProcess.stderr.on('data', (data) => {
        console.error(`[GEE Stderr]: ${data.toString()}`);
    });

    // Catch Node spawn errors (e.g., Python path is wrong)
    pythonProcess.on('error', (error) => {
        console.error(`[Node Spawn Error]: Failed to start Python process.`, error);
        if (!res.headersSent) res.status(500).json({ error: "Failed to start Python bridge." });
    });

    pythonProcess.on('close', (code) => {
        console.log(`[Satellite Sync] Python process exited with code ${code}`);
        
        if (code !== 0) {
            console.error(`[Satellite Sync] Python Script Crashed! Raw Output: ${dataString}`);
            if (!res.headersSent) return res.status(500).json({ error: "Failed to fetch live satellite data." });
        }
        
        try {
            const result = JSON.parse(dataString.trim());
            if (result.error) {
                console.error(`[Satellite Sync] Python returned an error JSON:`, result.error);
                if (!res.headersSent) return res.status(500).json({ error: result.error });
            }
            console.log(`[Satellite Sync] Data successfully parsed and sent to frontend.`);
            res.json(result);
        } catch (error) {
            console.error(`[Satellite Sync] JSON Parsing Error. Raw Data received:`, dataString);
            if (!res.headersSent) res.status(500).json({ error: "Server processing error during satellite sync." });
        }
    });
});
app.listen(PORT, () => console.log(`✅ API Gateway is running on port ${PORT}`));