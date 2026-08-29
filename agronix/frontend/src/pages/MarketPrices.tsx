import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Search, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { API_BASE } from '../config';

const MarketPrices = () => {
    const [prices, setPrices] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        district: '',
        commodity: '',
        market: ''
    });

    const districts = [
        "Chennai", "Coimbatore", "Madurai", "Trichy", "Salem",
        "Erode", "Tirunelveli", "Thanjavur", "Dindigul", "Vellore",
        "Dharmapuri", "Krishnagiri", "Theni", "Kanyakumari"
    ];

    const fetchPrices = async () => {
        setLoading(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const params = new URLSearchParams();
            if (filters.district) params.append('district', filters.district);
            if (filters.commodity) params.append('commodity', filters.commodity);
            if (filters.market) params.append('market', filters.market);

            const { data } = await axios.get(`${API_BASE}/api/market?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPrices(data.results || data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrices();
        const interval = setInterval(() => {
            const refresh = async () => {
                try {
                    const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
                    const params = new URLSearchParams();
                    if (filters.district) params.append('district', filters.district);
                    if (filters.commodity) params.append('commodity', filters.commodity);

                    const { data } = await axios.get(`${API_BASE}/api/market?${params.toString()}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setPrices(data.results || data);
                } catch (e) { console.error(e) }
            };
            refresh();
        }, 5000);

        return () => clearInterval(interval);
    }, [filters.district, filters.commodity]);

    return (
        <Layout>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <TrendingUp className="text-green-600" /> TN Market Intelligence
                    </h1>
                    <p className="text-gray-500 mt-1">Agricultural commodity prices across Tamil Nadu</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 hover-card">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2 relative">
                        <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
                        <input
                            placeholder="Search Commodity (e.g. Rice, Tomato)"
                            className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                            value={filters.commodity}
                            onChange={e => setFilters({ ...filters, commodity: e.target.value })}
                        />
                    </div>

                    <div className="relative">
                        <Filter className="absolute left-3 top-3.5 text-gray-400" size={20} />
                        <select
                            className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none appearance-none bg-white"
                            value={filters.district}
                            onChange={e => setFilters({ ...filters, district: e.target.value })}
                        >
                            <option value="">All Districts</option>
                            {districts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <button
                        onClick={fetchPrices}
                        className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 font-bold shadow-lg shadow-green-200 transition-all"
                    >
                        Search Markets
                    </button>
                </div>
            </div>

            {/* Market Prices Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider border-b border-gray-100">
                                <th className="p-4">Commodity</th>
                                <th className="p-4">District / Market</th>
                                <th className="p-4">Min Price</th>
                                <th className="p-4">Max Price</th>
                                <th className="p-4">Modal Price</th>
                                <th className="p-4">Trend</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center p-8 text-gray-400">Loading market prices...</td>
                                </tr>
                            ) : prices.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center p-8 text-gray-400">No market prices found. Try adjusting your filters.</td>
                                </tr>
                            ) : (
                                prices.map((item: any, index: number) => (
                                    <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4 font-semibold text-gray-800">
                                            {item.commodity}
                                            {item.updatedAt && (
                                                <span className="block text-[11px] font-normal text-gray-400">
                                                    {new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            <div>{item.district}</div>
                                            <div className="text-xs text-gray-400">{item.market}</div>
                                        </td>
                                        <td className="p-4 text-gray-600">₹{item.minPrice?.toLocaleString() || item.min_price}</td>
                                        <td className="p-4 text-gray-600">₹{item.maxPrice?.toLocaleString() || item.max_price}</td>
                                        <td className="p-4 font-bold text-gray-900 bg-gray-50/80 rounded-lg">₹{item.modalPrice?.toLocaleString() || item.modal_price}</td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${item.trend === 'Up' ? 'bg-green-100 text-green-700' : item.trend === 'Down' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {item.trend === 'Up' ? <TrendingUp size={14} /> : item.trend === 'Down' ? <TrendingDown size={14} /> : null}
                                                {item.trend || 'Stable'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default MarketPrices;
