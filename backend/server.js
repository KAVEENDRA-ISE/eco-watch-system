const dns = require('dns');

// =========================================================
// DNS CONFIGURATION
// =========================================================

dns.setServers([
    '8.8.8.8',
    '1.1.1.1'
]);

// =========================================================
// IMPORTS
// =========================================================

const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
const mongoose = require('mongoose');

// =========================================================
// ENVIRONMENT VARIABLES
// =========================================================

require('dotenv').config({
    path: path.join(__dirname, '.env')
});

// =========================================================
// MODELS
// =========================================================

const Prediction =
    require('./models/Prediction');

const IoTTelemetry =
    require('./models/IoTTelemetry');

// =========================================================
// CITIZEN SCIENCE ROUTES
// =========================================================
//
// IMPORTANT:
// The actual route file is:
//
// backend/routes/citizenReports.js
//
// It provides:
//
// GET  /
// POST /upload-photo
// GET  /:id
// PATCH /:id/status
//
// When mounted at:
//
// /api/citizen-reports
//
// the final endpoints become:
//
// GET  /api/citizen-reports
// POST /api/citizen-reports/upload-photo
// GET  /api/citizen-reports/:id
// PATCH /api/citizen-reports/:id/status
//
// =========================================================

const citizenReportsRoutes =
    require('./routes/citizenReports');

// =========================================================
// CONSTANTS
// =========================================================

const PORT =
    process.env.PORT || 5000;

const HISTORY_LIMIT = 50;

const IOT_HISTORY_LIMIT = 50;

const MODEL_VERSION =
    'Bellandur-XGBoost-v1';

// ESP32 sends telemetry every 5 seconds.
// Consider data fresh for 30 seconds.
const IOT_FRESHNESS_SECONDS = 30;

// =========================================================
// EXPRESS APP
// =========================================================

const app = express();

// =========================================================
// MIDDLEWARE
// =========================================================

app.use(cors());

app.use(
    express.json({
        limit: '10mb'
    })
);

// =========================================================
// CITIZEN SCIENCE ROUTES
// =========================================================

app.use(
    '/api/citizen-reports',
    citizenReportsRoutes
);

console.log(
    '✅ Citizen Science routes mounted at /api/citizen-reports'
);

// =========================================================
// MONGODB
// =========================================================

mongoose.set(
    'bufferCommands',
    false
);

mongoose
    .connect(
        process.env.MONGO_URI,
        {
            family: 4
        }
    )
    .then(() => {

        console.log(
            '✅ Connected to MongoDB Atlas successfully!'
        );

    })
    .catch((err) => {

        console.error(
            '❌ MongoDB Connection Error:',
            err
        );
    });

// =========================================================
// HEALTH CHECK
// =========================================================

app.get(
    '/api/health',
    (req, res) => {

        res.json({

            status:
                'API is running',

            version:
                MODEL_VERSION,

            timestamp:
                new Date()
        });
    }
);

// =========================================================
// DASHBOARD STATS
// =========================================================

app.get(
    '/api/stats',
    async (req, res) => {

        try {

            const total =
                await Prediction.countDocuments();

            const safe =
                await Prediction.countDocuments({
                    status: 'SAFE'
                });

            const warning =
                await Prediction.countDocuments({
                    status: 'WARNING'
                });

            const critical =
                await Prediction.countDocuments({
                    status: 'CRITICAL'
                });

            const emergency =
                await Prediction.countDocuments({
                    status: 'EMERGENCY'
                });

            res.json({

                total_predictions:
                    total,

                safe,

                warning,

                critical,

                emergency
            });

        } catch (err) {

            console.error(
                'Failed to fetch dashboard stats:',
                err
            );

            res.status(500).json({

                error:
                    'Failed to retrieve prediction statistics.'
            });
        }
    }
);

// =========================================================
// PREDICTION HISTORY
// =========================================================

app.get(
    '/api/history',
    async (req, res) => {

        try {

            const history =
                await Prediction
                    .find()
                    .sort({
                        createdAt: -1
                    })
                    .limit(
                        HISTORY_LIMIT
                    );

            res.json(
                history
            );

        } catch (err) {

            console.error(
                'Failed to fetch prediction history:',
                err
            );

            res.status(500).json({

                error:
                    'Failed to retrieve prediction history.'
            });
        }
    }
);

// =========================================================
// ML PREDICTION ENDPOINT
// =========================================================

app.post(
    '/api/predict',
    (req, res) => {

        const {

            Month,

            Mean_Temp_C,

            Air_Temp_C,

            Wind_Speed_kmh,

            pH_Level

        } = req.body;

        // =================================================
        // INPUT VALIDATION
        // =================================================

        if (
            typeof Month !== 'number' ||
            Month < 1 ||
            Month > 12
        ) {

            return res.status(400).json({

                error:
                    'Invalid Month. Must be an integer between 1 and 12.'
            });
        }

        if (
            typeof Mean_Temp_C !== 'number' ||
            typeof Air_Temp_C !== 'number'
        ) {

            return res.status(400).json({

                error:
                    'Temperatures must be numeric.'
            });
        }

        if (
            typeof Wind_Speed_kmh !== 'number' ||
            Wind_Speed_kmh < 0
        ) {

            return res.status(400).json({

                error:
                    'Wind speed must be a positive number.'
            });
        }

        if (
            pH_Level !== undefined &&
            (
                typeof pH_Level !== 'number' ||
                pH_Level < 0 ||
                pH_Level > 14
            )
        ) {

            return res.status(400).json({

                error:
                    'pH level must be between 0 and 14.'
            });
        }

        // =================================================
        // PYTHON BRIDGE INPUT
        // =================================================

        const payload =
            JSON.stringify({

                Month,

                Mean_Temp_C,

                Air_Temp_C,

                Wind_Speed_kmh
            });

        // =================================================
        // PYTHON EXECUTABLE
        // =================================================

        const pythonExecutable =
            path.join(

                __dirname,

                '..',

                'env',

                'Scripts',

                'python.exe'
            );

        // =================================================
        // PREDICTION BRIDGE
        // =================================================

        const scriptPath =
            path.join(

                __dirname,

                '..',

                'ml-engine',

                'predict_bridge.py'
            );

        console.log(
            '\n========================================'
        );

        console.log(
            '🤖 ECO-WATCH ML PREDICTION'
        );

        console.log(
            '========================================'
        );

        console.log(
            '[Prediction] Python executable:',
            pythonExecutable
        );

        console.log(
            '[Prediction] Python script:',
            scriptPath
        );

        console.log(
            '[Prediction] Input:',
            payload
        );

        // =================================================
        // START PYTHON
        // =================================================

        const pythonProcess =
            spawn(

                pythonExecutable,

                [
                    scriptPath,

                    payload
                ]
            );

        let dataString = '';

        // =================================================
        // PYTHON STDOUT
        // =================================================

        pythonProcess.stdout.on(
            'data',
            (data) => {

                dataString +=
                    data.toString();
            }
        );

        // =================================================
        // PYTHON STDERR
        // =================================================

        pythonProcess.stderr.on(
            'data',
            (data) => {

                console.error(
                    `Python Stderr: ${data.toString()}`
                );
            }
        );

        // =================================================
        // PYTHON SPAWN ERROR
        // =================================================

        pythonProcess.on(
            'error',
            (error) => {

                console.error(
                    'Failed to start Python bridge:',
                    error
                );

                if (
                    !res.headersSent
                ) {

                    return res.status(500).json({

                        error:
                            'Failed to start Python prediction bridge.'
                    });
                }
            }
        );

        // =================================================
        // PYTHON PROCESS COMPLETE
        // =================================================

        pythonProcess.on(
            'close',
            async (code) => {

                console.log(
                    `[Prediction] Python process exited with code ${code}`
                );

                if (code !== 0) {

                    console.error(
                        '[Prediction] Raw Python output:',
                        dataString
                    );

                    return res.status(500).json({

                        error:
                            `Python process exited with error code ${code}.`
                    });
                }

                // =================================================
                // PARSE PYTHON OUTPUT
                // =================================================

                try {

                    const cleanOutput =
                        dataString.trim();

                    console.log(
                        '[Prediction] Python output:',
                        cleanOutput
                    );

                    const result =
                        JSON.parse(
                            cleanOutput
                        );

                    if (
                        result.error
                    ) {

                        return res.status(500).json({

                            error:
                                result.error
                        });
                    }

                    // =================================================
                    // ACTUAL PYTHON MODEL OUTPUT
                    // =================================================

                    const prob =
                        Number(
                            result.bloom_probability
                        );

                    const predictedNDCI =
                        Number(
                            result.predicted_ndci
                        );

                    if (
                        !Number.isFinite(
                            prob
                        ) ||
                        !Number.isFinite(
                            predictedNDCI
                        )
                    ) {

                        console.error(
                            'Invalid prediction fields returned by Python model:',
                            result
                        );

                        return res.status(500).json({

                            error:
                                'Invalid prediction returned by Python model.'
                        });
                    }

                    // =================================================
                    // PROBABILITY PERCENTAGE
                    // =================================================

                    const probPercentage =
                        prob * 100;

                    // =================================================
                    // CONFIDENCE
                    // =================================================

                    let confidence =
                        'LOW';

                    if (
                        probPercentage < 40
                    ) {

                        confidence =
                            'LOW';

                    } else if (
                        probPercentage <= 70
                    ) {

                        confidence =
                            'MEDIUM';

                    } else {

                        confidence =
                            'HIGH';
                    }

                    // =================================================
                    // ML RISK ASSESSMENT
                    // =================================================

                    let mlAlertStatus =
                        'SAFE';

                    let mlRecommendation =
                        'No significant bloom risk detected.';

                    if (

                        prob > 0.8 ||

                        predictedNDCI > 0.35 ||

                        (
                            prob > 0.7 &&
                            predictedNDCI > 0.3
                        )

                    ) {

                        mlAlertStatus =
                            'CRITICAL';

                        mlRecommendation =
                            'High probability of harmful algal bloom detected. Immediate inspection recommended.';

                    } else if (

                        prob > 0.4 ||

                        predictedNDCI > 0.2

                    ) {

                        mlAlertStatus =
                            'WARNING';

                        mlRecommendation =
                            'Elevated bloom risk detected. Increased monitoring recommended.';
                    }

                    // =================================================
                    // FETCH LATEST IOT TELEMETRY
                    // =================================================

                    let latestIoT =
                        null;

                    try {

                        latestIoT =
                            await IoTTelemetry
                                .findOne()
                                .sort({
                                    createdAt: -1
                                });

                    } catch (
                        iotFetchError
                    ) {

                        console.error(
                            'Failed to retrieve latest IoT telemetry:',
                            iotFetchError
                        );

                        latestIoT =
                            null;
                    }

                    // =================================================
                    // IOT RISK ASSESSMENT
                    // =================================================

                    let iotAvailable =
                        false;

                    let iotFresh =
                        false;

                    let iotAlertStatus =
                        'UNAVAILABLE';

                    let iotAgeSeconds =
                        null;

                    let iotData =
                        null;

                    // =================================================
                    // IOT DATA AVAILABLE
                    // =================================================

                    if (
                        latestIoT
                    ) {

                        const createdAt =
                            new Date(
                                latestIoT.createdAt
                            );

                        const now =
                            new Date();

                        iotAgeSeconds =
                            Math.max(

                                0,

                                Math.round(

                                    (
                                        now.getTime() -
                                        createdAt.getTime()
                                    ) / 1000

                                )
                            );

                        iotAvailable =
                            true;

                        iotFresh =
                            iotAgeSeconds <=
                            IOT_FRESHNESS_SECONDS;

                        iotData = {

                            available:
                                true,

                            fresh:
                                iotFresh,

                            age_seconds:
                                iotAgeSeconds,

                            device_id:
                                latestIoT.device_id,

                            water_temperature_c:
                                latestIoT.water_temperature_c,

                            ph:
                                latestIoT.ph,

                            turbidity_voltage:
                                latestIoT.turbidity_voltage,

                            turbidity_ntu_est:
                                latestIoT.turbidity_ntu_est,

                            timestamp:
                                latestIoT.createdAt
                        };

                        // =================================================
                        // LIVE IOT pH RISK
                        // =================================================

                        if (

                            iotFresh &&

                            (
                                latestIoT.ph < 6.0 ||
                                latestIoT.ph > 9.0
                            )

                        ) {

                            iotAlertStatus =
                                'EMERGENCY';

                        } else if (
                            iotFresh
                        ) {

                            iotAlertStatus =
                                'SAFE';
                        }

                    } else {

                        iotData = {

                            available:
                                false,

                            fresh:
                                false,

                            age_seconds:
                                null,

                            device_id:
                                null,

                            water_temperature_c:
                                null,

                            ph:
                                null,

                            turbidity_voltage:
                                null,

                            turbidity_ntu_est:
                                null,

                            timestamp:
                                null
                        };
                    }

                    // =================================================
                    // FINAL RISK
                    // =================================================

                    let alertStatus =
                        mlAlertStatus;

                    let recommendation =
                        mlRecommendation;

                    let riskTrigger =
                        'ML_MODEL';

                    // =================================================
                    // LIVE IoT EMERGENCY OVERRIDE
                    // =================================================

                    if (

                        iotFresh &&

                        iotAlertStatus ===
                            'EMERGENCY'

                    ) {

                        alertStatus =
                            'EMERGENCY';

                        confidence =
                            'HIGH';

                        recommendation =
                            'Critical water quality anomaly detected by live IoT pH sensor. Immediate inspection recommended.';

                        riskTrigger =
                            'LIVE_IOT_PH';
                    }

                    // =================================================
                    // MANUAL FRONTEND pH OVERRIDE
                    // =================================================

                    if (

                        pH_Level !== undefined &&

                        (
                            pH_Level < 6.0 ||
                            pH_Level > 9.0
                        )

                    ) {

                        alertStatus =
                            'EMERGENCY';

                        confidence =
                            'HIGH';

                        recommendation =
                            'Critical water quality anomaly detected. pH emergency override activated.';

                        riskTrigger =
                            'PH_LEVEL_INPUT';
                    }

                    // =================================================
                    // RESPONSE PAYLOAD
                    // =================================================

                    const responsePayload = {

                        model_version:
                            MODEL_VERSION,

                        status:
                            alertStatus,

                        confidence:
                            confidence,

                        risk_score:
                            Number(
                                probPercentage.toFixed(2)
                            ),

                        bloom_probability:
                            Number(
                                probPercentage.toFixed(2)
                            ),

                        predicted_ndci:
                            Number(
                                predictedNDCI.toFixed(4)
                            ),

                        recommendation:
                            recommendation,

                        risk_evaluation: {

                            ml_status:
                                mlAlertStatus,

                            iot_status:
                                iotAlertStatus,

                            final_status:
                                alertStatus,

                            trigger:
                                riskTrigger,

                            iot_data_available:
                                iotAvailable,

                            iot_data_fresh:
                                iotFresh
                        },

                        iot:
                            iotData,

                        inputs: {

                            Month,

                            Mean_Temp_C,

                            Air_Temp_C,

                            Wind_Speed_kmh,

                            pH_Level
                        }
                    };

                    // =================================================
                    // SAVE PREDICTION TO MONGODB
                    // =================================================

                    try {

                        const newPrediction =
                            await Prediction.create(
                                responsePayload
                            );

                        responsePayload.prediction_id =
                            newPrediction._id;

                        responsePayload.createdAt =
                            newPrediction.createdAt;

                    } catch (
                        dbError
                    ) {

                        console.error(
                            'Database save failed, but returning prediction anyway:',
                            dbError
                        );

                        responsePayload.createdAt =
                            new Date();
                    }

                    // =================================================
                    // LOG FINAL RISK EVALUATION
                    // =================================================

                    console.log(
                        '\n========================================'
                    );

                    console.log(
                        '🌿 ECO-WATCH RISK EVALUATION'
                    );

                    console.log(
                        '========================================'
                    );

                    console.log(
                        'ML Status:',
                        mlAlertStatus
                    );

                    console.log(
                        'ML Probability:',
                        `${probPercentage.toFixed(2)}%`
                    );

                    console.log(
                        'Predicted NDCI:',
                        predictedNDCI.toFixed(4)
                    );

                    console.log(
                        'IoT Available:',
                        iotAvailable
                    );

                    console.log(
                        'IoT Fresh:',
                        iotFresh
                    );

                    if (
                        latestIoT
                    ) {

                        console.log(
                            'Live IoT Device:',
                            latestIoT.device_id
                        );

                        console.log(
                            'Live IoT pH:',
                            latestIoT.ph
                        );

                        console.log(
                            'Live Water Temperature:',
                            latestIoT.water_temperature_c
                        );

                        console.log(
                            'Live Turbidity Voltage:',
                            latestIoT.turbidity_voltage
                        );

                        console.log(
                            'Live Estimated Turbidity:',
                            latestIoT.turbidity_ntu_est,
                            'NTU'
                        );

                        console.log(
                            'IoT Age:',
                            `${iotAgeSeconds} seconds`
                        );
                    }

                    console.log(
                        'Final Status:',
                        alertStatus
                    );

                    console.log(
                        'Risk Trigger:',
                        riskTrigger
                    );

                    console.log(
                        '========================================\n'
                    );

                    // =================================================
                    // RETURN RESPONSE
                    // =================================================

                    return res.json(
                        responsePayload
                    );

                } catch (
                    error
                ) {

                    console.error(
                        'Failed to parse Python output:',
                        error
                    );

                    console.error(
                        'Raw Python output:',
                        dataString
                    );

                    return res.status(500).json({

                        error:
                            'Server processing error.'
                    });
                }
            }
        );
    }
);

// =========================================================
// IOT TELEMETRY - RECEIVE ESP32 DATA
// =========================================================

app.post(
    '/api/iot/telemetry',
    async (req, res) => {

        try {

            const {

                device_id,

                water_temperature_c,

                ph,

                turbidity_voltage,

                turbidity_ntu_est

            } = req.body;

            console.log(
                '\n========================================'
            );

            console.log(
                '📡 Incoming IoT Telemetry'
            );

            console.log(
                '========================================'
            );

            console.log(
                'Device:',
                device_id
            );

            console.log(
                'Water Temperature:',
                water_temperature_c
            );

            console.log(
                'pH:',
                ph
            );

            console.log(
                'Turbidity Voltage:',
                turbidity_voltage
            );

            console.log(
                'Estimated Turbidity:',
                turbidity_ntu_est,
                'NTU'
            );

            // =================================================
            // VALIDATION
            // =================================================

            if (
                !device_id ||
                typeof device_id !== 'string'
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'device_id is required.'
                });
            }

            if (

                typeof water_temperature_c !==
                    'number' ||

                !Number.isFinite(
                    water_temperature_c
                )

            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'water_temperature_c must be numeric.'
                });
            }

            if (
                water_temperature_c === -127
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Invalid DS18B20 temperature reading.'
                });
            }

            if (

                typeof ph !== 'number' ||

                !Number.isFinite(ph) ||

                ph < 0 ||

                ph > 14

            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'pH must be a number between 0 and 14.'
                });
            }

            if (

                typeof turbidity_voltage !==
                    'number' ||

                !Number.isFinite(
                    turbidity_voltage
                ) ||

                turbidity_voltage < 0

            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'turbidity_voltage must be a non-negative number.'
                });
            }

            if (

                typeof turbidity_ntu_est !==
                    'number' ||

                !Number.isFinite(
                    turbidity_ntu_est
                ) ||

                turbidity_ntu_est < 0

            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'turbidity_ntu_est must be a non-negative number.'
                });
            }

            // =================================================
            // SAVE TO MONGODB
            // =================================================

            const telemetry =
                await IoTTelemetry.create({

                    device_id,

                    water_temperature_c,

                    ph,

                    turbidity_voltage,

                    turbidity_ntu_est
                });

            console.log(
                '✅ IoT telemetry saved to MongoDB.'
            );

            console.log(
                'MongoDB ID:',
                telemetry._id
            );

            // =================================================
            // RESPONSE
            // =================================================

            return res.status(201).json({

                success:
                    true,

                message:
                    'IoT telemetry received and stored successfully.',

                data:
                    telemetry
            });

        } catch (
            error
        ) {

            console.error(
                '❌ IoT telemetry error:',
                error
            );

            return res.status(500).json({

                success:
                    false,

                message:
                    'Failed to store IoT telemetry.',

                error:
                    error.message
            });
        }
    }
);

// =========================================================
// IOT TELEMETRY - HISTORY
// =========================================================

app.get(
    '/api/iot/telemetry',
    async (req, res) => {

        try {

            const telemetry =
                await IoTTelemetry
                    .find()
                    .sort({
                        createdAt: -1
                    })
                    .limit(
                        IOT_HISTORY_LIMIT
                    );

            return res.json({

                success:
                    true,

                count:
                    telemetry.length,

                data:
                    telemetry
            });

        } catch (
            error
        ) {

            console.error(
                'Failed to fetch IoT telemetry:',
                error
            );

            return res.status(500).json({

                success:
                    false,

                message:
                    'Failed to retrieve IoT telemetry.'
            });
        }
    }
);

// =========================================================
// IOT TELEMETRY - LATEST
// =========================================================

app.get(
    '/api/iot/telemetry/latest',
    async (req, res) => {

        try {

            const latest =
                await IoTTelemetry
                    .findOne()
                    .sort({
                        createdAt: -1
                    });

            if (
                !latest
            ) {

                return res.status(404).json({

                    success:
                        false,

                    message:
                        'No IoT telemetry available yet.'
                });
            }

            return res.json({

                success:
                    true,

                data:
                    latest
            });

        } catch (
            error
        ) {

            console.error(
                'Failed to fetch latest IoT telemetry:',
                error
            );

            return res.status(500).json({

                success:
                    false,

                message:
                    'Failed to retrieve latest IoT telemetry.'
            });
        }
    }
);

// =========================================================
// LIVE SATELLITE SYNC
// =========================================================

app.get(
    '/api/satellite',
    (req, res) => {

        const lat =
            (
                req.query.lat ||
                12.9306
            ).toString();

        const lon =
            (
                req.query.lon ||
                77.6710
            ).toString();

        console.log(
            `[Satellite Sync] Initiating GEE fetch for coordinates: Lat ${lat}, Lon ${lon}`
        );

        // =================================================
        // PYTHON EXECUTABLE
        // =================================================

        const pythonExecutable =
            path.join(

                __dirname,

                '..',

                'env',

                'Scripts',

                'python.exe'
            );

        // =================================================
        // GEE SCRIPT
        // =================================================

        const scriptPath =
            path.join(

                __dirname,

                '..',

                'ml-engine',

                'gee_sync.py'
            );

        console.log(
            `[Satellite Sync] Python script: ${scriptPath}`
        );

        // =================================================
        // START PYTHON
        // =================================================

        const pythonProcess =
            spawn(

                pythonExecutable,

                [
                    scriptPath,

                    lat,

                    lon
                ]
            );

        let dataString = '';

        // =================================================
        // PYTHON STDOUT
        // =================================================

        pythonProcess.stdout.on(
            'data',
            (data) => {

                dataString +=
                    data.toString();
            }
        );

        // =================================================
        // PYTHON STDERR
        // =================================================

        pythonProcess.stderr.on(
            'data',
            (data) => {

                console.error(
                    `[GEE Stderr]: ${data.toString()}`
                );
            }
        );

        // =================================================
        // PYTHON SPAWN ERROR
        // =================================================

        pythonProcess.on(
            'error',
            (error) => {

                console.error(
                    '[Node Spawn Error]: Failed to start Python process.',
                    error
                );

                if (
                    !res.headersSent
                ) {

                    return res.status(500).json({

                        error:
                            'Failed to start Python bridge.'
                    });
                }
            }
        );

        // =================================================
        // PYTHON COMPLETE
        // =================================================

        pythonProcess.on(
            'close',
            (code) => {

                console.log(
                    `[Satellite Sync] Python process exited with code ${code}`
                );

                if (
                    code !== 0
                ) {

                    console.error(
                        `[Satellite Sync] Python Script Crashed! Raw Output: ${dataString}`
                    );

                    if (
                        !res.headersSent
                    ) {

                        return res.status(500).json({

                            error:
                                `Python process exited with error code ${code}.`
                        });
                    }

                    return;
                }

                // =================================================
                // PARSE SATELLITE JSON
                // =================================================

                try {

                    const cleanOutput =
                        dataString.trim();

                    console.log(
                        '[Satellite Sync] Python output:',
                        cleanOutput
                    );

                    const result =
                        JSON.parse(
                            cleanOutput
                        );

                    if (
                        result.error
                    ) {

                        console.error(
                            '[Satellite Sync] Python returned an error JSON:',
                            result.error
                        );

                        if (
                            !res.headersSent
                        ) {

                            return res.status(500).json({

                                error:
                                    result.error
                            });
                        }

                        return;
                    }

                    console.log(
                        '[Satellite Sync] Data successfully parsed and sent to frontend.'
                    );

                    return res.json(
                        result
                    );

                } catch (
                    error
                ) {

                    console.error(
                        '[Satellite Sync] JSON Parsing Error:',
                        error
                    );

                    console.error(
                        '[Satellite Sync] Raw Data received:',
                        dataString
                    );

                    if (
                        !res.headersSent
                    ) {

                        return res.status(500).json({

                            error:
                                'Server processing error during satellite sync.'
                        });
                    }
                }
            }
        );
    }
);

// =========================================================
// 404 HANDLER
// =========================================================
//
// This must remain AFTER all API routes.
// =========================================================

app.use(
    (req, res) => {

        res.status(404).json({

            success:
                false,

            error:
                'Route not found.',

            method:
                req.method,

            path:
                req.originalUrl
        });
    }
);

// =========================================================
// GLOBAL ERROR HANDLER
// =========================================================

app.use(
    (err, req, res, next) => {

        console.error(
            'Unhandled server error:',
            err
        );

        if (
            res.headersSent
        ) {

            return next(err);
        }

        return res.status(500).json({

            success:
                false,

            error:
                'Internal server error.'
        });
    }
);

// =========================================================
// START SERVER
// =========================================================

app.listen(
    PORT,
    () => {

        console.log(
            ''
        );

        console.log(
            '========================================'
        );

        console.log(
            '🌿 ECO-WATCH API GATEWAY'
        );

        console.log(
            '========================================'
        );

        console.log(
            `✅ Server running on port ${PORT}`
        );

        console.log(
            `✅ Health: http://localhost:${PORT}/api/health`
        );

        console.log(
            `✅ Citizen Science: http://localhost:${PORT}/api/citizen-reports`
        );

        console.log(
            `✅ IoT Latest: http://localhost:${PORT}/api/iot/telemetry/latest`
        );

        console.log(
            `✅ IoT History: http://localhost:${PORT}/api/iot/telemetry`
        );

        console.log(
            `✅ Satellite: http://localhost:${PORT}/api/satellite`
        );

        console.log(
            '========================================'
        );
    }
);