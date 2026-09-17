const { GoogleGenAI } = require('@google/genai');

const apiKey = process.env.GEMINI_API_KEY;
const model =
    process.env.GEMINI_MODEL || 'gemini-3.6-flash';

if (!apiKey) {
    console.warn(
        '⚠️ GEMINI_API_KEY is not configured. Image analysis will be unavailable.'
    );
}

const ai = apiKey
    ? new GoogleGenAI({ apiKey })
    : null;

const responseSchema = {
    type: 'object',
    properties: {
        analysis_status: {
            type: 'string',
            enum: [
                'success',
                'not_a_water_scene',
                'poor_image_quality',
            ],
        },

        water_body_visible: {
            type: 'boolean',
        },

        image_quality: {
            type: 'string',
            enum: [
                'good',
                'fair',
                'poor',
            ],
        },

        water_color: {
            type: 'string',
            enum: [
                'clear',
                'blue',
                'green',
                'greenish',
                'brown',
                'yellowish',
                'dark',
                'mixed',
                'unknown',
            ],
        },

        visible_algae: {
            type: 'object',
            properties: {
                detected: {
                    type: 'boolean',
                },
                confidence: {
                    type: 'number',
                },
            },
            required: [
                'detected',
                'confidence',
            ],
        },

        surface_scum: {
            type: 'object',
            properties: {
                detected: {
                    type: 'boolean',
                },
                confidence: {
                    type: 'number',
                },
            },
            required: [
                'detected',
                'confidence',
            ],
        },

        foam: {
            type: 'object',
            properties: {
                detected: {
                    type: 'boolean',
                },
                confidence: {
                    type: 'number',
                },
            },
            required: [
                'detected',
                'confidence',
            ],
        },

        floating_material: {
            type: 'object',
            properties: {
                detected: {
                    type: 'boolean',
                },
                confidence: {
                    type: 'number',
                },
            },
            required: [
                'detected',
                'confidence',
            ],
        },

        visual_clarity: {
            type: 'string',
            enum: [
                'clear',
                'slightly_cloudy',
                'cloudy',
                'very_cloudy',
                'unknown',
            ],
        },

        turbidity_appearance: {
            type: 'string',
            enum: [
                'low',
                'moderate',
                'high',
                'very_high',
                'unknown',
            ],
        },

        surface_condition: {
            type: 'string',
            enum: [
                'normal',
                'algae_like_layer',
                'scum_like_layer',
                'foam_present',
                'mixed',
                'unknown',
            ],
        },

        overall_confidence: {
            type: 'number',
        },

        notes: {
            type: 'string',
        },

        limitations: {
            type: 'string',
        },
    },

    required: [
        'analysis_status',
        'water_body_visible',
        'image_quality',
        'water_color',
        'visible_algae',
        'surface_scum',
        'foam',
        'floating_material',
        'visual_clarity',
        'turbidity_appearance',
        'surface_condition',
        'overall_confidence',
        'notes',
        'limitations',
    ],
};

const buildPrompt = () => `
You are the visual-analysis component of Eco-Watch, an environmental monitoring application.

Analyze the supplied photograph ONLY for visible characteristics of a water body and its immediate visible surroundings.

Your task is NOT to diagnose water quality from invisible properties and NOT to claim laboratory measurements.

Identify only what can reasonably be inferred visually from the photograph.

Analyze:

1. Whether a water body is actually visible.
2. Image quality for environmental observation.
3. Apparent water colour.
4. Whether visible algae-like material is present.
5. Whether surface scum is present.
6. Whether foam is present.
7. Whether floating material/debris is present.
8. Apparent visual clarity.
9. Apparent turbidity appearance.
10. General visible surface condition.

Important rules:

- Do NOT claim to measure pH.
- Do NOT claim to measure temperature.
- Do NOT claim to measure dissolved oxygen.
- Do NOT claim to measure nutrients.
- Do NOT claim to measure actual chlorophyll concentration.
- Do NOT identify harmful algal bloom as scientifically confirmed from the photograph alone.
- Visible algae-like material is only a visual observation.
- Confidence values are indicative model confidence, not laboratory validation.
- If the image is not a water scene, set analysis_status to "not_a_water_scene".
- If the image is too poor to analyze reliably, set analysis_status to "poor_image_quality".
- Keep notes concise and factual.
- Keep limitations explicit.

Return ONLY the requested JSON structure.
`;

async function analyzeImage({
    imageUrl,
    mimeType = 'image/jpeg',
}) {
    if (!ai) {
        throw new Error(
            'Gemini API is not configured. Add GEMINI_API_KEY to backend/.env.'
        );
    }

    if (!imageUrl) {
        throw new Error(
            'An image URL is required for AI analysis.'
        );
    }

    const interaction =
        await ai.interactions.create({
            model,

            input: [
                {
                    type: 'text',
                    text: buildPrompt(),
                },
                {
                    type: 'image',
                    uri: imageUrl,
                    mime_type: mimeType,
                },
            ],

            response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: responseSchema,
            },

            generation_config: {
                thinking_level: 'minimal',
            },
        });

    if (!interaction?.output_text) {
        throw new Error(
            'Gemini returned no analysis output.'
        );
    }

    let parsed;

    try {
        parsed = JSON.parse(
            interaction.output_text
        );
    } catch (error) {
        console.error(
            'Gemini returned invalid JSON:',
            interaction.output_text
        );

        throw new Error(
            'Gemini returned an invalid structured response.'
        );
    }

    return {
        model,
        ...parsed,
    };
}

module.exports = {
    analyzeImage,
};