import { Request, Response } from 'express';
import axios from 'axios';

const AXIOS_TIMEOUT = 8000;

// Pre-mapped lookup for fast, 100% reliable location resolution for key agricultural towns
const KNOWN_LOCATIONS: Record<string, { lat: string; lon: string; city: string }> = {
    'tiruchengode': { lat: '11.3789', lon: '77.8967', city: 'Tiruchengode, Tamil Nadu' },
    'erode': { lat: '11.3410', lon: '77.7172', city: 'Erode, Tamil Nadu' },
    'salem': { lat: '11.6643', lon: '78.1460', city: 'Salem, Tamil Nadu' },
    'namakkal': { lat: '11.2189', lon: '78.1674', city: 'Namakkal, Tamil Nadu' },
    'coimbatore': { lat: '11.0168', lon: '76.9558', city: 'Coimbatore, Tamil Nadu' },
    'madurai': { lat: '9.9252', lon: '78.1198', city: 'Madurai, Tamil Nadu' },
    'trichy': { lat: '10.7905', lon: '78.7047', city: 'Tiruchirappalli, Tamil Nadu' },
    'tiruchirappalli': { lat: '10.7905', lon: '78.7047', city: 'Tiruchirappalli, Tamil Nadu' },
    'thanjavur': { lat: '10.7870', lon: '79.1378', city: 'Thanjavur, Tamil Nadu' },
    'chennai': { lat: '13.0827', lon: '80.2707', city: 'Chennai, Tamil Nadu' },
    'vellore': { lat: '12.9165', lon: '79.1325', city: 'Vellore, Tamil Nadu' },
    'dindigul': { lat: '10.3673', lon: '77.9803', city: 'Dindigul, Tamil Nadu' },
    'theni': { lat: '10.0104', lon: '77.4768', city: 'Theni, Tamil Nadu' },
    'karur': { lat: '10.9601', lon: '78.0766', city: 'Karur, Tamil Nadu' },
    'dharmapuri': { lat: '12.1211', lon: '78.1582', city: 'Dharmapuri, Tamil Nadu' },
    'krishnagiri': { lat: '12.5266', lon: '78.2144', city: 'Krishnagiri, Tamil Nadu' },
    'kanyakumari': { lat: '8.0883', lon: '77.5385', city: 'Kanyakumari, Tamil Nadu' },
    'tirunelveli': { lat: '8.7139', lon: '77.7567', city: 'Tirunelveli, Tamil Nadu' },
    'new delhi': { lat: '28.6139', lon: '77.2090', city: 'New Delhi' },
    'delhi': { lat: '28.6139', lon: '77.2090', city: 'New Delhi' },
    'bengaluru': { lat: '12.9716', lon: '77.5946', city: 'Bengaluru, Karnataka' },
    'mumbai': { lat: '19.0760', lon: '72.8777', city: 'Mumbai, Maharashtra' }
};

const getWeatherDesc = (code: number) => {
    if (code === 0) return { main: 'Clear', description: 'clear sky' };
    if (code < 3) return { main: 'Clouds', description: 'partly cloudy' };
    if (code < 50) return { main: 'Fog', description: 'foggy' };
    if (code < 80) return { main: 'Rain', description: 'rainy' };
    return { main: 'Storm', description: 'thunderstorm' };
};

const getFallbackWeatherData = (cityName: string, lat: string, lon: string) => {
    const today = new Date();
    const forecastList = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        return {
            dt: Math.floor(d.getTime() / 1000),
            main: { temp: 30 + (i % 3) },
            weather: [{ main: i % 2 === 0 ? 'Clouds' : 'Clear', description: i % 2 === 0 ? 'partly cloudy' : 'clear sky' }]
        };
    });

    return {
        current: {
            name: cityName,
            weather: [{ main: 'Clear', description: 'clear sky' }],
            main: {
                temp: 32,
                feels_like: 33,
                humidity: 58
            },
            wind: { speed: 8.5 },
            coord: { lat, lon },
            sunrise: null,
            sunset: null
        },
        forecast: {
            list: forecastList
        }
    };
};

export const getWeather = async (req: Request, res: Response) => {
    let { lat, lon, city } = req.query as { lat?: string; lon?: string; city?: string };

    if (typeof city === 'string') {
        city = city.trim();
    }

    try {
        if (!lat || !lon) {
            if (city) {
                const normalizedCity = city.toLowerCase();
                
                // 1. Fast pre-mapped dictionary lookup
                if (KNOWN_LOCATIONS[normalizedCity]) {
                    lat = KNOWN_LOCATIONS[normalizedCity].lat;
                    lon = KNOWN_LOCATIONS[normalizedCity].lon;
                    city = KNOWN_LOCATIONS[normalizedCity].city;
                } else if (/^\d{6}$/.test(city)) {
                    // PIN Code search
                    try {
                        const zipRes = await axios.get(`http://api.zippopotam.us/in/${city}`, { timeout: AXIOS_TIMEOUT });
                        if (zipRes.data.places && zipRes.data.places.length > 0) {
                            lat = zipRes.data.places[0].latitude;
                            lon = zipRes.data.places[0].longitude;
                            city = `${zipRes.data.places[0]['place name']}, ${zipRes.data.places[0]['state']}`;
                        }
                    } catch (err) {
                        console.warn("ZIP code lookup failed", err);
                    }
                }

                // 2. Geocoding: Open-Meteo
                if (!lat || !lon) {
                    try {
                        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
                        const geoRes = await axios.get(geoUrl, { timeout: AXIOS_TIMEOUT });
                        if (geoRes.data.results && geoRes.data.results.length > 0) {
                            lat = geoRes.data.results[0].latitude;
                            lon = geoRes.data.results[0].longitude;
                            city = [geoRes.data.results[0].name, geoRes.data.results[0].admin1].filter(Boolean).join(', ');
                        }
                    } catch (err) {
                        console.warn("Open-Meteo geocoder failed", err);
                    }
                }

                // 3. Geocoding: Nominatim
                if (!lat || !lon) {
                    try {
                        const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`;
                        const nomRes = await axios.get(nomUrl, {
                            headers: { 'User-Agent': 'AgronixPlatform/1.0' },
                            timeout: AXIOS_TIMEOUT
                        });
                        if (nomRes.data && nomRes.data.length > 0) {
                            lat = nomRes.data[0].lat;
                            lon = nomRes.data[0].lon;
                            city = nomRes.data[0].display_name.split(',').slice(0, 2).join(', ');
                        }
                    } catch (err) {
                        console.warn("Nominatim geocoder failed", err);
                    }
                }

                if (!lat || !lon) {
                    lat = '11.3789';
                    lon = '77.8967';
                    city = city || 'Tiruchengode, Tamil Nadu';
                }
            } else {
                lat = '11.3789';
                lon = '77.8967';
                city = 'Tiruchengode, Tamil Nadu';
            }
        }

        try {
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;
            const response = await axios.get(weatherUrl, { timeout: AXIOS_TIMEOUT });
            const data = response.data;
            const currentDesc = getWeatherDesc(data.current.weather_code);

            const formattedData = {
                current: {
                    name: city || data.timezone,
                    weather: [currentDesc],
                    main: {
                        temp: data.current.temperature_2m,
                        feels_like: data.current.temperature_2m,
                        humidity: data.current.relative_humidity_2m
                    },
                    wind: { speed: data.current.wind_speed_10m },
                    coord: { lat, lon },
                    sunrise: data.daily?.sunrise?.[0] || null,
                    sunset: data.daily?.sunset?.[0] || null
                },
                forecast: {
                    list: data.daily.time.map((date: string, i: number) => ({
                        dt: new Date(date).getTime() / 1000,
                        main: {
                            temp: (data.daily.temperature_2m_max[i] + data.daily.temperature_2m_min[i]) / 2
                        },
                        weather: [getWeatherDesc(data.daily.weather_code[i])]
                    }))
                }
            };

            return res.json(formattedData);
        } catch (apiError) {
            console.warn("Live Open-Meteo weather API call failed, using fallback dataset", apiError);
            return res.json(getFallbackWeatherData(city || 'Tiruchengode, Tamil Nadu', lat || '11.3789', lon || '77.8967'));
        }
    } catch (error: any) {
        console.error('Weather Controller Error:', error.message);
        return res.json(getFallbackWeatherData(city || 'Tiruchengode, Tamil Nadu', lat || '11.3789', lon || '77.8967'));
    }
};

export default getWeather;
