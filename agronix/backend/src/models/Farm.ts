import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    location: { type: String, required: true },
    channelId: { type: String, required: true },
    readKey: { type: String, required: true },
    emailAlerts: { type: String }, // Optional alternative email
    phoneAlerts: { type: String }, // Optional phone
    lastAlertSent: { type: Date }
}, { timestamps: true });

const Farm = mongoose.model('Farm', farmSchema);
export default Farm;
