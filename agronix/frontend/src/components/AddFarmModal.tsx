import { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
import { API_BASE } from '../config';

const AddFarmModal = ({ isOpen, onClose, onFarmAdded }: any) => {
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        channelId: '',
        readKey: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;

            if (!token) {
                setError('Authentication error: No login token found. Please logout and login again.');
                setLoading(false);
                return;
            }

            await axios.post(`${API_BASE}/api/farms`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onFarmAdded();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to add farm');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Add New Farm</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X size={24} />
                    </button>
                </div>

                {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Farm Name</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none"
                            placeholder="My Tomato Field"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none"
                            placeholder="City, State"
                            value={formData.location}
                            onChange={e => setFormData({ ...formData, location: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Channel ID</label>
                            <input
                                required
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none"
                                placeholder="123456"
                                value={formData.channelId}
                                onChange={e => setFormData({ ...formData, channelId: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Read API Key</label>
                            <input
                                required
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-green-500 outline-none"
                                placeholder="ABC123XYZ"
                                value={formData.readKey}
                                onChange={e => setFormData({ ...formData, readKey: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                            {loading ? 'Verifying...' : 'Add Farm'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddFarmModal;
