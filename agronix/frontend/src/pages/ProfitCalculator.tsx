import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, IndianRupee, TrendingUp, TrendingDown } from 'lucide-react';
import Layout from '../components/Layout';
import { useTranslation } from 'react-i18next';

const ProfitCalculator = () => {
    const { t } = useTranslation();

    // Inputs
    const [yieldAmount, setYieldAmount] = useState<number | ''>('');
    const [price, setPrice] = useState<number | ''>('');
    const [cost, setCost] = useState<number | ''>('');

    // Results
    const [revenue, setRevenue] = useState<number>(0);
    const [profit, setProfit] = useState<number>(0);
    const [margin, setMargin] = useState<number>(0);
    const [calculated, setCalculated] = useState(false);

    const calculate = (e: React.FormEvent) => {
        e.preventDefault();
        const y = Number(yieldAmount) || 0;
        const p = Number(price) || 0;
        const c = Number(cost) || 0;

        const totalRevenue = y * p;
        const netProfit = totalRevenue - c;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        setRevenue(totalRevenue);
        setProfit(netProfit);
        setMargin(profitMargin);
        setCalculated(true);
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                <div className="bg-green-600 text-white p-6 rounded-2xl shadow-lg mb-8 flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-xl">
                        <Calculator size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">{t('profitCalculator')}</h1>
                        <p className="text-green-100">Calculate your farming returns instantly</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Form */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover-card"
                    >
                        <form onSubmit={calculate} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Crop Yield (Quintals)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={yieldAmount}
                                        onChange={e => setYieldAmount(Number(e.target.value))}
                                        className="w-full pl-4 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="e.g. 50"
                                        required
                                    />
                                    <span className="absolute right-4 top-3.5 text-gray-400 font-medium">Q</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Market Price (₹ per Quintal)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3.5 text-gray-400 font-medium">₹</span>
                                    <input
                                        type="number"
                                        value={price}
                                        onChange={e => setPrice(Number(e.target.value))}
                                        className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="e.g. 2000"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Total Cost of Cultivation (₹)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3.5 text-gray-400 font-medium">₹</span>
                                    <input
                                        type="number"
                                        value={cost}
                                        onChange={e => setCost(Number(e.target.value))}
                                        className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="e.g. 50000"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition shadow-lg shadow-green-200"
                            >
                                Calculate Profit
                            </button>
                        </form>
                    </motion.div>

                    {/* Results */}
                    <div className="space-y-6">
                        {calculated ? (
                            <>
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl"></div>
                                    <div className="relative z-10">
                                        <p className="text-green-100 font-medium mb-1">Net Profit / Loss</p>
                                        <div className="flex items-center gap-2">
                                            <IndianRupee size={32} />
                                            <h2 className="text-5xl font-bold">{profit.toLocaleString()}</h2>
                                        </div>
                                        <div className="mt-6 flex items-center gap-2 bg-white/20 w-fit px-4 py-2 rounded-lg backdrop-blur-sm">
                                            {profit >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                            <span className="font-bold">{Math.abs(margin).toFixed(1)}% Margin</span>
                                        </div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center"
                                >
                                    <div>
                                        <p className="text-gray-500 text-sm">Total Revenue</p>
                                        <p className="text-2xl font-bold text-gray-800">₹ {revenue.toLocaleString()}</p>
                                    </div>
                                    <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                                        <IndianRupee size={24} />
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center"
                                >
                                    <div>
                                        <p className="text-gray-500 text-sm">Total Cost</p>
                                        <p className="text-2xl font-bold text-gray-800">₹ {Number(cost).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-orange-50 p-3 rounded-full text-orange-600">
                                        <Calculator size={24} />
                                    </div>
                                </motion.div>
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 p-10">
                                <Calculator size={64} className="mb-4 opacity-50" />
                                <p className="text-center">Enter your details and click calculate to see your profit analysis.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProfitCalculator;
