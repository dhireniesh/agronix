import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { User, Bell, Shield, LogOut, Loader2, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Settings = () => {
    const { t } = useTranslation();
    const { user, logout, updateProfile } = useAuth();

    const [name, setName] = useState(user?.name || '');
    const [location, setLocation] = useState(user?.location || '');
    const [emailAlerts, setEmailAlerts] = useState(user?.notifications?.email ?? true);
    const [smsAlerts, setSmsAlerts] = useState(user?.notifications?.sms ?? false);

    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const handleSave = async (e: any) => {
        e.preventDefault();
        setSaving(true);
        setStatus(null);

        const result = await updateProfile({
            name,
            location,
            notifications: { email: emailAlerts, sms: smsAlerts }
        });

        setSaving(false);
        setStatus(
            result.success
                ? { type: 'success', message: 'Settings saved successfully.' }
                : { type: 'error', message: result.error }
        );
    };

    return (
        <Layout>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">⚙️ {t('settings')}</h1>

            <div className="max-w-2xl space-y-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-700 mb-6 flex items-center gap-2"><User size={20} /> {t('profile')}</h2>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-2 border rounded-lg bg-gray-50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <input defaultValue={user?.email} disabled className="w-full px-4 py-2 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" className="w-full px-4 py-2 border rounded-lg bg-gray-50" />
                        </div>

                        <div className="pt-2 border-t border-gray-100">
                            <h3 className="text-sm font-bold text-gray-600 mb-4 flex items-center gap-2"><Bell size={16} /> {t('notifications')}</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium text-gray-800">Email Alerts</h4>
                                        <p className="text-sm text-gray-500">Receive analysis reports via email</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={emailAlerts}
                                        onChange={(e) => setEmailAlerts(e.target.checked)}
                                        className="w-5 h-5 accent-green-600"
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium text-gray-800">SMS Alerts</h4>
                                        <p className="text-sm text-gray-500">Urgent alerts for critical conditions</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={smsAlerts}
                                        onChange={(e) => setSmsAlerts(e.target.checked)}
                                        className="w-5 h-5 accent-green-600"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 disabled:opacity-60 flex items-center gap-2"
                            >
                                {saving && <Loader2 size={16} className="animate-spin" />}
                                {t('save')}
                            </button>
                            {status && (
                                <span className={`text-sm flex items-center gap-1 ${status.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                                    {status.type === 'success' && <Check size={16} />}
                                    {status.message}
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                <div className="bg-red-50 p-6 rounded-2xl border border-red-100">
                    <h2 className="text-xl font-bold text-red-700 mb-4 flex items-center gap-2"><Shield size={20} /> Account Actions</h2>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-red-600 font-bold bg-white px-4 py-2 rounded-lg border border-red-200 hover:bg-red-50"
                    >
                        <LogOut size={18} /> {t('logout')}
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default Settings;
