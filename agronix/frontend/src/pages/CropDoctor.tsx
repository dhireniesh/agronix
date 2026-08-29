import { useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { API_BASE } from '../config';

const CropDoctor = () => {
    const { t } = useTranslation();
    const [image, setImage] = useState<string | null>(null);
    const [diagnosis, setDiagnosis] = useState<any>(null);
    const [diagnoseError, setDiagnoseError] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const handleImageUpload = (e: any) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
            setDiagnoseError('Please upload a JPG, PNG, or WEBP image.');
            return;
        }
        if (file.size > 8 * 1024 * 1024) {
            setDiagnoseError('Image is too large. Please upload a photo under 8MB.');
            return;
        }

        setDiagnoseError('');
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleDiagnose = async () => {
        if (!image) return;
        setLoading(true);
        setDiagnosis(null);
        setDiagnoseError('');
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const headers: Record<string, string> = {};
            if (token) headers.Authorization = `Bearer ${token}`;

            const { data } = await axios.post(`${API_BASE}/api/crop-doctor/diagnose`,
                { image },
                { headers }
            );
            setDiagnosis(data);
        } catch (error: any) {
            console.error(error);
            setDiagnoseError(error.response?.data?.message || error.message || 'Failed to get diagnosis. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">🩺 {t('crop_doctor', 'Crop Doctor')}</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover-card">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700">Upload Image</h2>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-green-50 transition-colors">
                            {image ? (
                                <div className="space-y-4">
                                    <img src={image} alt="Crop" className="max-h-64 mx-auto rounded-lg shadow-md" />
                                    <button onClick={() => setImage(null)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove Image</button>
                                </div>
                            ) : (
                                <label className="cursor-pointer space-y-4 block">
                                    <Upload className="mx-auto text-green-500 w-12 h-12" />
                                    <p className="text-gray-500">Click to upload or drag and drop<br /><span className="text-xs text-gray-400">JPG, PNG supported</span></p>
                                    <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            )}
                        </div>
                        <button
                            onClick={handleDiagnose}
                            disabled={!image || loading}
                            className="w-full mt-6 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? 'Analyzing...' : 'Diagnose Disease'}
                        </button>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover-card">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
                            Diagnosis Result
                        </h2>
                        {diagnoseError && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-4 text-sm">
                                {diagnoseError}
                            </div>
                        )}
                        {diagnosis && (
                            <div className="space-y-4">
                                {diagnosis.confidence < 0.5 ? (
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-gray-700">
                                        {diagnosis.diagnosis}
                                    </div>
                                ) : (
                                    <>
                                        <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex justify-between items-start gap-3">
                                            <div>
                                                <h3 className="font-bold text-red-700 text-lg mb-1">{diagnosis.crop}</h3>
                                                <p className="text-xl font-extrabold text-red-800">{diagnosis.diagnosis}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="text-xs text-gray-500 block">Confidence</span>
                                                <span className="font-bold text-gray-800">{Math.round((diagnosis.confidence || 0) * 100)}%</span>
                                                <span className={`block text-xs font-bold mt-1 px-2 py-0.5 rounded-full ${diagnosis.severity === 'High' ? 'bg-red-200 text-red-800' : diagnosis.severity === 'Moderate' ? 'bg-orange-200 text-orange-800' : 'bg-yellow-200 text-yellow-800'}`}>
                                                    {diagnosis.severity}
                                                </span>
                                            </div>
                                        </div>

                                        {diagnosis.symptoms?.length > 0 && (
                                            <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                                <h3 className="font-bold text-orange-700 mb-2">Symptoms</h3>
                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                    {diagnosis.symptoms.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                        )}

                                        {diagnosis.possibleCauses?.length > 0 && (
                                            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                                                <h3 className="font-bold text-purple-700 mb-2">Possible Causes</h3>
                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                    {diagnosis.possibleCauses.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                        )}

                                        {diagnosis.treatment?.length > 0 && (
                                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                                <h3 className="font-bold text-blue-700 mb-2">Treatment</h3>
                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                    {diagnosis.treatment.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                        )}

                                        {diagnosis.prevention?.length > 0 && (
                                            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                                                <h3 className="font-bold text-green-700 mb-2">Prevention</h3>
                                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                                    {diagnosis.prevention.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default CropDoctor;
