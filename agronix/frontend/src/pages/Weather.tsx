import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Cloud, Droplets, Wind, Thermometer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { API_BASE } from '../config';

const Weather = () => {
    const { t } = useTranslation();
    const [weather, setWeather] = useState<any>(null);
    const [city, setCity] = useState('New Delhi');
    const [inputCity, setInputCity] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchWeather = async () => {
        setWeather(null);
        setLoading(true);
        setError('');
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const queryCity = city || 'New Delhi';
            const headers: Record<string, string> = {};
            if (token) headers.Authorization = `Bearer ${token}`;

            const { data } = await axios.get(`${API_BASE}/api/weather?city=${encodeURIComponent(queryCity)}`, { headers });
            setWeather(data);
        } catch (error: any) {
            console.error(error);
            setError(error.response?.data?.message || 'Failed to fetch weather data. Please check the city/pincode.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeather();
    }, [city]);

    const handleSearch = (e: any) => {
        e.preventDefault();
        if (inputCity.trim()) {
            setCity(inputCity.trim());
        }
    };

    return (
        <Layout>
            <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">🌥️ {t('weather', 'Weather Forecast')}</h1>
                <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                    <input
                        className="flex-1 md:w-64 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Search City or Pincode (e.g. 638152)"
                        value={inputCity}
                        onChange={(e) => setInputCity(e.target.value)}
                    />
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium">
                        Search
                    </button>
                    <button type="button" onClick={() => { setInputCity(''); setCity('New Delhi'); }} className="text-gray-500 hover:text-gray-700 underline text-sm ml-2">
                        Reset
                    </button>
                </form>
            </div>

            {loading && (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            )}

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-8 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={fetchWeather} className="text-sm underline hover:text-red-800">Try Again</button>
                </div>
            )}

            {!loading && !error && weather && weather.current && (
                <div className="animate-in fade-in duration-500">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-3xl p-8 mb-8 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Cloud size={200} />
                        </div>
                        <div className="flex flex-col md:flex-row justify-between items-center relative z-10">
                            <div>
                                <h2 className="text-4xl font-bold mb-2">{weather.current.name}</h2>
                                <p className="text-blue-100 text-xl capitalize flex items-center gap-2">
                                    {weather.current.weather[0].main === 'Clear' ? '☀️' :
                                        weather.current.weather[0].main === 'Not Found' ? '❓' : '☁️'}
                                    {weather.current.weather[0].description}
                                </p>
                                <div className="mt-6 flex flex-wrap gap-8">
                                    <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
                                        <Thermometer size={18} />
                                        <span>Feels {Math.round(weather.current.main.feels_like)}°C</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
                                        <Droplets size={18} />
                                        <span>Humidity {weather.current.main.humidity}%</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
                                        <Wind size={18} />
                                        <span>Wind {weather.current.wind.speed} m/s</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right mt-6 md:mt-0">
                                <span className="text-7xl font-bold tracking-tighter">{Math.round(weather.current.main.temp)}°</span>
                                <div className="text-blue-100 text-sm mt-1">Latitude: {weather.current.coord.lat}</div>
                            </div>
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2"><Cloud size={20} /> 5-Day Forecast</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {weather.forecast.list
                            .filter((item: any) => new Date(item.dt * 1000).toDateString() !== new Date().toDateString())
                            .slice(0, 5)
                            .map((item: any) => (
                                <div key={item.dt} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                                    <p className="text-gray-500 text-sm mb-2">{new Date(item.dt * 1000).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                    <div className="my-3 text-blue-500">
                                        <Cloud className="mx-auto" size={28} />
                                    </div>
                                    <p className="font-bold text-xl text-gray-800">{Math.round(item.main.temp)}°C</p>
                                    <p className="text-xs text-gray-400 capitalize mt-1">{item.weather[0].description}</p>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default Weather;
