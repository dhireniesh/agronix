import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Plus, Droplets, Thermometer, Wind, Activity, Clock, AlertTriangle, CloudRain, Gauge, Leaf, Sprout, TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import FarmCard from '../components/FarmCard';
import AddFarmModal from '../components/AddFarmModal';
import ReportModal from '../components/ReportModal';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';

const randWalk = (value: number, min: number, max: number, step: number) => {
    const next = value + (Math.random() - 0.5) * step;
    return Math.max(min, Math.min(max, Number(next.toFixed(1))));
};

const DEMO_CROPS = ['Tomato', 'Paddy (Rice)', 'Sugarcane', 'Cotton'];
const DEMO_STAGES = ['Vegetative Growth', 'Flowering', 'Fruiting', 'Maturity'];
const DEMO_ACTIVITY_TEMPLATES = [
    'Irrigation cycle completed for Zone A',
    'Soil moisture sensor reading updated',
    'Weather forecast checked - no rain expected today',
    'Crop health scan: no new disease alerts',
    'Fertilizer application logged',
    'Market price for {crop} updated'
];

const buildDemoActivity = (crop: string) => {
    const now = Date.now();
    return DEMO_ACTIVITY_TEMPLATES.map((tpl, i) => ({
        text: tpl.replace('{crop}', crop),
        time: new Date(now - i * 1000 * 60 * (7 + i * 6)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
};

const Dashboard = () => {
    const { t } = useTranslation();
    const [farms, setFarms] = useState<any[]>([]);
    const [activeFarm, setActiveFarm] = useState<any>(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [isReportModalOpen, setReportModalOpen] = useState(false);
    const { user } = useAuth();
    const [sensorData, setSensorData] = useState<any[]>([]);
    const [liveMetrics, setLiveMetrics] = useState({ temp: 0, humidity: 0, moisture: 0, light: 0 });
    const [prevMetrics, setPrevMetrics] = useState({ temp: 0, humidity: 0, moisture: 0 });
    const [lastUpdated, setLastUpdated] = useState<string>("");
    const [thingSpeakError, setThingSpeakError] = useState<string | null>(null);
    const liveMetricsRef = useRef(liveMetrics);
    useEffect(() => { liveMetricsRef.current = liveMetrics; }, [liveMetrics]);

    const [demoCrop] = useState(() => DEMO_CROPS[Math.floor(Math.random() * DEMO_CROPS.length)]);
    const [demoStage] = useState(() => DEMO_STAGES[Math.floor(Math.random() * DEMO_STAGES.length)]);
    const [demoEnv, setDemoEnv] = useState({
        soilTemp: 26.5,
        rainfall: 4,
        windSpeed: 9,
        waterLevel: 72,
        marketPrice: 2450
    });
    const [demoActivity] = useState(() => buildDemoActivity(demoCrop));

    const isDemoMode = !activeFarm || !!thingSpeakError;

    const fetchFarms = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            try {
                const { data } = await axios.get(`${API_BASE}/api/farms`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setFarms(data);
                if (data.length > 0 && !activeFarm) {
                    setActiveFarm(data[0]);
                }
            } catch (err) {
                console.warn("Backend farms fetch failed", err);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchThingSpeakData = async () => {
        if (!activeFarm) return;

        const { channelId, readKey } = activeFarm;

        if (!channelId || !readKey) {
            setThingSpeakError("ThingSpeak API key or Channel ID missing for the active farm.");
            return;
        }

        setThingSpeakError(null);

        try {
            const feedsRes = await fetch(`https://api.thingspeak.com/channels/${channelId}/feeds.json?results=20&api_key=${readKey}`);

            if (!feedsRes.ok) {
                const errorData = await feedsRes.json();
                throw new Error(errorData.error || "Failed to fetch feeds from ThingSpeak");
            }

            const feedsData = await feedsRes.json();
            const parseValue = (val: any) => {
                if (val === null || val === undefined || val === '') return null;
                const num = Number(val);
                return isNaN(num) ? null : num;
            };

            const feeds = feedsData.feeds.map((feed: any) => ({
                time: new Date(feed.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                rawTime: feed.created_at,
                temp: parseValue(feed.field1),
                humidity: parseValue(feed.field2),
                moisture: parseValue(feed.field3),
                light: parseValue(feed.field4)
            }));

            setSensorData(feeds);

            if (feeds.length > 0) {
                const latest = feeds[feeds.length - 1];
                setPrevMetrics(liveMetricsRef.current);
                const nextMetrics = {
                    temp: latest.temp ?? 0,
                    humidity: latest.humidity ?? 0,
                    moisture: latest.moisture ?? 0,
                    light: latest.light ?? 0
                };
                liveMetricsRef.current = nextMetrics;
                setLiveMetrics(nextMetrics);
                setLastUpdated(new Date(latest.rawTime).toLocaleString());
            } else {
                setThingSpeakError("No data received from ThingSpeak channel.");
            }

        } catch (err: any) {
            console.error("ThingSpeak Error:", err);
            setThingSpeakError(err.message || "Failed to connect to ThingSpeak");
        }
    };

    useEffect(() => {
        fetchFarms();
    }, []);

    useEffect(() => {
        fetchThingSpeakData();
        const interval = setInterval(fetchThingSpeakData, 15000);
        return () => clearInterval(interval);
    }, [activeFarm]);

    useEffect(() => {
        if (!isDemoMode) return;
        if (liveMetrics.temp === 0 && liveMetrics.humidity === 0) {
            setLiveMetrics({ temp: 28.5, humidity: 72, moisture: 64, light: 820 });
            setLastUpdated(new Date().toLocaleString());
        }

        const interval = setInterval(() => {
            const current = liveMetricsRef.current;
            setPrevMetrics(current);
            const nextMetrics = {
                temp: randWalk(current.temp || 28, 18, 40, 0.8),
                humidity: randWalk(current.humidity || 70, 30, 95, 2),
                moisture: randWalk(current.moisture || 60, 20, 90, 2),
                light: randWalk(current.light || 800, 100, 1200, 40)
            };
            liveMetricsRef.current = nextMetrics;
            setLiveMetrics(nextMetrics);
            setDemoEnv(prev => ({
                soilTemp: randWalk(prev.soilTemp, 18, 34, 0.5),
                rainfall: Math.max(0, randWalk(prev.rainfall, 0, 40, 3)),
                windSpeed: randWalk(prev.windSpeed, 2, 25, 1.5),
                waterLevel: randWalk(prev.waterLevel, 30, 95, 1.5),
                marketPrice: randWalk(prev.marketPrice, 1800, 3200, 30)
            }));
            setSensorData(prevData => {
                const next = [...prevData, {
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    ...nextMetrics
                }];
                return next.slice(-20);
            });
            setLastUpdated(new Date().toLocaleString());
        }, 4000);

        return () => clearInterval(interval);
    }, [isDemoMode]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    const Trend = ({ current, previous }: { current: number; previous: number }) => {
        if (!previous || current === previous) return null;
        const up = current > previous;
        return up ? <TrendingUp size={14} className="text-green-500" /> : <TrendingDown size={14} className="text-red-500" />;
    };

    const cropHealth = demoEnv.soilTemp > 32 || demoEnv.waterLevel < 35 ? 'Needs Attention' : 'Healthy';

    return (
        <Layout>
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
                {/* Header Section with high contrast frosted glass container */}
                <div className="backdrop-blur-md bg-white/85 border border-white/60 p-6 rounded-2xl shadow-lg shadow-emerald-950/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-emerald-950 tracking-tight flex items-center gap-2">
                            {t('welcome')}, {user?.name.split(' ')[0]} 👋
                        </h1>
                        <div className="flex items-center gap-3 flex-wrap mt-1.5">
                            <p className="text-emerald-900 font-semibold text-sm">
                                {t('realTimeAnalytics')} {activeFarm ? `- ${activeFarm.name}` : ''}
                            </p>
                            {isDemoMode ? (
                                <span className="text-xs bg-amber-100 text-amber-900 font-bold px-2.5 py-0.5 rounded-full border border-amber-300 shadow-sm">
                                    {t('demoLiveEnvironment')}
                                </span>
                            ) : (
                                <span className="text-xs bg-emerald-100 text-emerald-900 font-bold px-2.5 py-0.5 rounded-full border border-emerald-300 animate-pulse shadow-sm">
                                    Live
                                </span>
                            )}
                        </div>
                        {lastUpdated && (
                            <p className="text-xs text-emerald-800/90 font-medium mt-1.5 flex items-center gap-1.5">
                                <Clock size={14} className="text-emerald-700" />
                                <span>Last updated: {lastUpdated}</span>
                            </p>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-5 py-2.5 rounded-xl hover:from-emerald-700 hover:to-green-700 transition shadow-md shadow-emerald-900/20 text-sm font-bold">
                            <Plus size={18} /> <span>{t('addFarm')}</span>
                        </button>
                        <button onClick={() => setReportModalOpen(true)} className="flex items-center gap-2 bg-white/90 text-emerald-800 border border-emerald-300/80 px-5 py-2.5 rounded-xl hover:bg-emerald-50 transition shadow-sm text-sm font-bold">
                            <span>Get Report</span>
                        </button>
                    </div>
                </div>

                {isDemoMode && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl flex items-start gap-3">
                        <AlertTriangle size={20} className="mt-0.5 shrink-0" />
                        <div>
                            <p className="font-bold">{t('demoSensorData')}</p>
                            <p className="text-sm">
                                {activeFarm ? `Showing simulated readings because live data from "${activeFarm.name}"'s ThingSpeak channel is unavailable${thingSpeakError ? `: ${thingSpeakError}` : '.'}` : 'No farm connected yet - showing a simulated live environment. Add a farm with your ThingSpeak channel ID and read key to see real sensor data.'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Live Sensor Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <motion.div variants={itemVariants} className="bg-red-50 p-6 rounded-2xl border border-red-100 flex items-center gap-4 hover-card transition-all duration-300">
                        <div className="bg-white p-3 rounded-xl text-red-500 shadow-sm"><Thermometer size={28} /></div>
                        <div>
                            <p className="text-red-500 font-medium text-sm">{t('temperature')}</p>
                            <p className="text-2xl font-bold text-gray-800 flex items-center gap-1.5">{liveMetrics.temp ?? "--"}°C <Trend current={liveMetrics.temp} previous={prevMetrics.temp} /></p>
                        </div>
                    </motion.div>
                    <motion.div variants={itemVariants} className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4 hover-card transition-all duration-300">
                        <div className="bg-white p-3 rounded-xl text-blue-500 shadow-sm"><Droplets size={28} /></div>
                        <div>
                            <p className="text-blue-500 font-medium text-sm">{t('soilMoisture')}</p>
                            <p className="text-2xl font-bold text-gray-800 flex items-center gap-1.5">{liveMetrics.moisture ?? "--"}% <Trend current={liveMetrics.moisture} previous={prevMetrics.moisture} /></p>
                        </div>
                    </motion.div>
                    <motion.div variants={itemVariants} className="bg-teal-50 p-6 rounded-2xl border border-teal-100 flex items-center gap-4 hover-card transition-all duration-300">
                        <div className="bg-white p-3 rounded-xl text-teal-500 shadow-sm"><Wind size={28} /></div>
                        <div>
                            <p className="text-teal-500 font-medium text-sm">{t('humidity')}</p>
                            <p className="text-2xl font-bold text-gray-800 flex items-center gap-1.5">{liveMetrics.humidity ?? "--"}% <Trend current={liveMetrics.humidity} previous={prevMetrics.humidity} /></p>
                        </div>
                    </motion.div>
                    <motion.div variants={itemVariants} className="bg-yellow-50 p-6 rounded-2xl border border-yellow-100 flex items-center gap-4 hover-card transition-all duration-300">
                        <div className="bg-white p-3 rounded-xl text-yellow-500 shadow-sm"><Activity size={28} /></div>
                        <div>
                            <p className="text-yellow-500 font-medium text-sm">{t('lightIntensity')}</p>
                            <p className="text-2xl font-bold text-gray-800">{liveMetrics.light ?? "--"} <span className="text-sm text-gray-500 font-normal">lx</span></p>
                        </div>
                    </motion.div>
                </div>

                {/* Extended Farm/Crop Summary */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <h3 className="text-lg font-bold text-gray-800">{t('farmSummary')} & {t('cropSummary')}</h3>
                        <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">{t('demoData')}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><Gauge size={14} /> {t('soilTemperature')}</div><p className="text-lg font-bold text-gray-800">{demoEnv.soilTemp}°C</p></div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><CloudRain size={14} /> {t('rainfall')}</div><p className="text-lg font-bold text-gray-800">{demoEnv.rainfall} mm</p></div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><Wind size={14} /> {t('windSpeed')}</div><p className="text-lg font-bold text-gray-800">{demoEnv.windSpeed} km/h</p></div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><Droplets size={14} /> {t('waterLevel')}</div><p className="text-lg font-bold text-gray-800">{demoEnv.waterLevel}%</p></div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><Leaf size={14} /> {t('cropHealth')}</div><p className={`text-lg font-bold ${cropHealth === 'Healthy' ? 'text-green-600' : 'text-orange-600'}`}>{cropHealth}</p></div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100 hover-card"><div className="flex items-center gap-2 text-gray-400 text-xs font-medium mb-1"><IndianRupee size={14} /> {demoCrop} Price</div><p className="text-lg font-bold text-gray-800">₹{Math.round(demoEnv.marketPrice)}/qtl</p></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                        <div className="bg-white p-4 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-400 font-medium mb-1">Crop</p>
                            <p className="font-bold text-gray-800 flex items-center gap-1.5"><Sprout size={16} className="text-green-500" /> {demoCrop}</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-400 font-medium mb-1">{t('growthStage')}</p>
                            <p className="font-bold text-gray-800">{demoStage}</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-400 font-medium mb-1">{t('irrigationStatus')}</p>
                            <p className="font-bold text-gray-800">{demoEnv.waterLevel < 50 ? 'Irrigation Recommended' : 'Adequate'}</p>
                        </div>
                    </div>
                </div>

                {/* Live Chart */}
                <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover-card">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2"><Activity size={20} className="text-green-600" /> {isDemoMode ? `${t('demoLiveEnvironment')} - Environmental Trends` : 'Live Environmental Data'}</h3>
                    <div className="h-80"><ResponsiveContainer width="100%" height="100%"><LineChart data={sensorData}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="time" stroke="#9ca3af" fontSize={12} /><YAxis stroke="#9ca3af" fontSize={12} /><Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} /><Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={3} dot={false} name="Temperature" connectNulls={false} /><Line type="monotone" dataKey="humidity" stroke="#14b8a6" strokeWidth={3} dot={false} name="Humidity" connectNulls={false} /><Line type="monotone" dataKey="moisture" stroke="#3b82f6" strokeWidth={3} dot={false} name="Moisture" connectNulls={false} /><Line type="monotone" dataKey="light" stroke="#eab308" strokeWidth={3} dot={false} name="Light" connectNulls={false} /></LineChart></ResponsiveContainer></div>
                </motion.div>

                {/* Recent Activity */}
                <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 mb-4"><h3 className="text-lg font-bold text-gray-800">{t('recentActivity')}</h3>{isDemoMode && <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">{t('demoData')}</span>}</div>
                    <ul className="space-y-3">{demoActivity.map((item, i) => (<li key={i} className="flex items-center justify-between text-sm border-b border-gray-50 last:border-0 pb-2 last:pb-0"><span className="text-gray-700">{item.text}</span><span className="text-gray-400 text-xs shrink-0 ml-3">{item.time}</span></li>))}</ul>
                </motion.div>

                {/* Farm List */}
                <motion.div variants={itemVariants}>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">My Farms</h3>
                    {farms.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300"><p className="text-gray-500 mb-4">{t('noFarms')}</p><button onClick={() => setModalOpen(true)} className="text-green-600 font-bold hover:underline">{t('addFirstFarm')}</button></div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{farms.map((farm: any) => (<div key={farm._id} onClick={() => setActiveFarm(farm)} className={`cursor-pointer ring-2 ring-offset-2 transition-all rounded-2xl ${activeFarm?._id === farm._id ? 'ring-green-500' : 'ring-transparent'}`}><FarmCard farm={farm} /></div>))}</div>
                    )}
                </motion.div>

                <AddFarmModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} onFarmAdded={fetchFarms} />
                <ReportModal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} farmId={activeFarm?._id} />
            </motion.div>
        </Layout>
    );
};

export default Dashboard;
