import axios from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:5000/api';

export const citizenScienceApi = {
    // --------------------------------------------------
    // Upload citizen photograph
    // --------------------------------------------------
    uploadPhoto: (file) => {
        const formData = new FormData();

        formData.append('photo', file);

        return axios.post(
            `${API_BASE_URL}/citizen-reports/upload-photo`,
            formData
        );
    },

    // --------------------------------------------------
    // Analyze uploaded photograph with AI
    // --------------------------------------------------
    analyzePhoto: (
        imageUrl,
        mimeType = 'image/jpeg'
    ) =>
        axios.post(
            `${API_BASE_URL}/citizen-reports/analyze-photo`,
            {
                imageUrl,
                mimeType,
            }
        ),

    // --------------------------------------------------
    // Reverse geocode coordinates
    // Converts latitude/longitude into a human-readable
    // location name.
    // --------------------------------------------------
    reverseGeocode: (
        latitude,
        longitude
    ) =>
        axios.get(
            `${API_BASE_URL}/citizen-reports/reverse-geocode`,
            {
                params: {
                    lat: latitude,
                    lon: longitude,
                },
            }
        ),

    // --------------------------------------------------
    // Retrieve recent citizen reports
    // --------------------------------------------------
    getReports: () =>
        axios.get(
            `${API_BASE_URL}/citizen-reports`
        ),

    // --------------------------------------------------
    // Create final citizen report
    // --------------------------------------------------
    createReport: (data) =>
        axios.post(
            `${API_BASE_URL}/citizen-reports`,
            data
        ),
};