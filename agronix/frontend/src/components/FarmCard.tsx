import { Droplets, Thermometer, Sun, Wind, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SensorBadge = ({ icon, value, unit, label, color }: any) => (
    <div className={`bg-${color}-50 p-3 rounded-xl flex items-center gap-3 border border-${color}-100`}>
        <div className={`p-2 bg-white rounded-lg text-${color}-600 shadow-sm`}>{icon}</div>
        <div>
            <p className="text-xs text-gray-500 font-medium uppercase">{label}</p>
            <p className="font-bold text-gray-800">{value} <span className="text-xs text-gray-400 font-normal">{unit}</span></p>
        </div>
    </div>
);

const FarmCard = ({ farm }: any) => {
    // Mock data if no live feed yet
    const data = {
        moisture: 45,
        temp: 28,
        humidity: 65,
        light: 850
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover-card">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{farm.name}</h3>
                    <p className="text-sm text-gray-500">{farm.location}</p>
                </div>
                <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
                    Connected
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
                <SensorBadge icon={<Droplets size={16} />} value={data.moisture} unit="%" label="Moisture" color="blue" />
                <SensorBadge icon={<Thermometer size={16} />} value={data.temp} unit="°C" label="Temp" color="red" />
                <SensorBadge icon={<Wind size={16} />} value={data.humidity} unit="%" label="Humidity" color="teal" />
                <SensorBadge icon={<Sun size={16} />} value={data.light} unit="lx" label="Light" color="orange" />
            </div>

            <Link
                to={`/farm/${farm._id}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-green-50 hover:text-green-700 transition-colors font-medium text-sm"
            >
                View Analytics <ArrowRight size={16} />
            </Link>
        </div>
    );
};

export default FarmCard;
