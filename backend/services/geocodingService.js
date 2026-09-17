const NOMINATIM_URL =
    'https://nominatim.openstreetmap.org/reverse';

async function reverseGeocode(
    latitude,
    longitude
) {
    if (
        typeof latitude !== 'number' ||
        typeof longitude !== 'number'
    ) {
        throw new Error(
            'Valid latitude and longitude are required.'
        );
    }

    const params = new URLSearchParams({
        format: 'jsonv2',
        lat: latitude.toString(),
        lon: longitude.toString(),
        zoom: '14',
        addressdetails: '1',
        'accept-language': 'en',
    });

    const response = await fetch(
        `${NOMINATIM_URL}?${params.toString()}`,
        {
            headers: {
                'User-Agent':
                    'Eco-Watch/1.0',
                'Accept':
                    'application/json',
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            `Reverse geocoding failed with status ${response.status}.`
        );
    }

    const data = await response.json();

    const address = data.address || {};

    // Prefer a named mapped feature when available.
    const primaryName =
        data.name ||
        address.water_body ||
        address.park ||
        address.neighbourhood ||
        address.suburb ||
        address.city_district ||
        address.city ||
        address.town ||
        address.village ||
        null;

    const locality =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        address.suburb ||
        null;

    const state =
        address.state || null;

    const country =
        address.country || null;

    let displayName =
        primaryName;

    if (!displayName) {
        displayName =
            data.display_name ||
            [
                locality,
                state,
                country,
            ]
                .filter(Boolean)
                .join(', ');
    }

    return {
        displayName:
            displayName ||
            'Location identified from coordinates',

        name:
            data.name || null,

        locality,

        state,

        country,

        displayNameFull:
            data.display_name || null,

        latitude,

        longitude,

        source: 'OpenStreetMap Nominatim',
    };
}

module.exports = {
    reverseGeocode,
};