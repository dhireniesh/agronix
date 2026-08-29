import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CloudSun, LineChart, MessageSquare, Microscope, Settings, Users, LogOut, Calculator, Languages } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const Sidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();
    const { t, i18n } = useTranslation();

    const isActive = (path: string) => location.pathname === path ? 'bg-green-700 text-white shadow-md' : 'text-green-100 hover:bg-green-700/60';

    const menuItems = [
        { path: '/dashboard', icon: <LayoutDashboard size={20} />, label: t('dashboard') },
        { path: '/crop-doctor', icon: <Microscope size={20} />, label: t('cropDoctor') },
        { path: '/weather', icon: <CloudSun size={20} />, label: t('weather') },
        { path: '/market', icon: <LineChart size={20} />, label: t('market') },
        { path: '/profit-calculator', icon: <Calculator size={20} />, label: t('profitCalculator') },
        { path: '/community', icon: <Users size={20} />, label: t('community') },
        { path: '/chat', icon: <MessageSquare size={20} />, label: t('aiAssistant') },
        { path: '/settings', icon: <Settings size={20} />, label: t('settings') },
    ];

    const toggleLanguage = () => {
        i18n.changeLanguage(i18n.language === 'en' ? 'ta' : 'en');
    };

    return (
        <div className="bg-green-800 text-white w-64 h-screen flex-shrink-0 flex flex-col justify-between border-r border-green-700/50 shadow-xl select-none overflow-hidden">
            <div className="p-5 border-b border-green-700/40">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    🌱 Agronix
                </h1>
            </div>

            <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all ${isActive(item.path)}`}
                    >
                        {item.icon}
                        <span className="font-medium text-sm">{item.label}</span>
                    </Link>
                ))}

                {/* Tamil / English Language Switcher Option below Settings */}
                <button
                    onClick={toggleLanguage}
                    className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-lg text-green-100 hover:bg-green-700/60 transition-all group text-left"
                    title="Change Language / மொழியை மாற்றவும்"
                >
                    <div className="flex items-center gap-3">
                        <Languages size={20} className="text-green-300 group-hover:rotate-12 transition-transform" />
                        <span className="font-medium text-sm">
                            {i18n.language === 'en' ? 'தமிழ் (Tamil)' : 'English (ஆங்கிலம்)'}
                        </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-green-950/60 border border-green-500/40 text-green-300 px-2 py-0.5 rounded-full">
                        {i18n.language === 'en' ? 'TA' : 'EN'}
                    </span>
                </button>

                {/* Logout Option below Language Switcher */}
                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-red-200 hover:bg-red-950/50 hover:text-white w-full transition-all group text-left"
                >
                    <LogOut size={20} className="text-red-300 group-hover:scale-110 transition-transform" />
                    <span className="font-medium text-sm">{t('logout')}</span>
                </button>
            </nav>

            <div className="p-3 border-t border-green-700/60 text-[11px] text-green-300/80 text-center font-medium">
                Agronix Smart Farming © 2026
            </div>
        </div>
    );
};

export default Sidebar;
