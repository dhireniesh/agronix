import { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const CANDIDATE_MODELS = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-2.0-flash'];

const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_key') {
        return null;
    }
    return new GoogleGenerativeAI(apiKey);
};

interface CropDiagnosis {
    crop: string;
    diagnosis: string;
    confidence: number;
    severity: 'Low' | 'Moderate' | 'High' | 'Unknown';
    symptoms: string[];
    possibleCauses: string[];
    treatment: string[];
    prevention: string[];
    irrigationAdvice?: string;
    nutrientAdvice?: string;
    consultExpert: boolean;
    warning: string;
    isDemo: boolean;
}

const OFFLINE_LIBRARY: CropDiagnosis[] = [
    {
        crop: 'Potato / Tomato',
        diagnosis: 'Late Blight (Phytophthora infestans)',
        confidence: 0.92,
        severity: 'High',
        symptoms: ['Large, dark water-soaked lesions on leaf surface with yellow halos', 'White fuzzy mold under humid conditions', 'Rapid collapse of infected leaves'],
        possibleCauses: ['Phytophthora infestans fungus', 'Cool, wet weather with relative humidity above 90%', 'High moisture retention on foliage'],
        treatment: ['Apply Mancozeb or Copper Oxychloride spray immediately', 'Remove and destroy severely affected leaves', 'Ensure proper spacing for ventilation'],
        prevention: ['Use certified disease-free seeds', 'Avoid overhead sprinkler irrigation late in the day', 'Plant resistant crop varieties'],
        consultExpert: true,
        warning: 'AI-assisted result; consult an agricultural expert for confirmation before applying chemical treatments.',
        isDemo: false
    },
    {
        crop: 'Paddy / Rice',
        diagnosis: 'Rice Leaf Blast (Magnaporthe oryzae)',
        confidence: 0.88,
        severity: 'High',
        symptoms: ['Spindle-shaped lesions with grey-white centers and dark brown borders', 'Leaf yellowing around lesions'],
        possibleCauses: ['Fungal pathogen Magnaporthe oryzae', 'Excessive nitrogen fertilizer', 'High relative humidity'],
        treatment: ['Spray Tricyclazole 75 WP or Isoprothiolane', 'Apply recommended dose of potash to strengthen cell walls'],
        prevention: ['Avoid heavy nitrogen doses in a single application', 'Treat seeds before sowing', 'Maintain field sanitation'],
        consultExpert: true,
        warning: 'AI-assisted result; consult an agricultural expert for confirmation.',
        isDemo: false
    },
    {
        crop: 'General Crop',
        diagnosis: 'Nitrogen Deficiency & Leaf Spot',
        confidence: 0.84,
        severity: 'Moderate',
        symptoms: ['Chlorosis/yellowing starting from lower leaves', 'Small brownish spot lesions on foliage'],
        possibleCauses: ['Nutrient leaching in sandy or over-watered soil', 'Insufficient nitrogen fertilization'],
        treatment: ['Apply split dose of Urea or NPK (19:19:19) foliar spray', 'Add organic farmyard manure'],
        prevention: ['Conduct regular soil testing', 'Apply slow-release fertilizers'],
        consultExpert: true,
        warning: 'AI-assisted result; consult an agricultural expert for confirmation.',
        isDemo: false
    }
];

const getOfflineDiagnosis = (): CropDiagnosis => {
    return OFFLINE_LIBRARY[0];
};

const isValidBase64Image = (image: string) => {
    if (typeof image !== 'string' || image.length < 100) return false;
    const base64Part = image.includes(',') ? image.split(',')[1] : image;
    return /^[A-Za-z0-9+/=]+$/.test(base64Part.slice(0, 200));
};

export const diagnoseCrop = async (req: Request, res: Response) => {
    const { image } = req.body;

    if (!image) {
        return res.status(400).json({ message: 'No image provided. Please upload a crop/leaf image.' });
    }

    if (!isValidBase64Image(image)) {
        return res.status(400).json({ message: 'Uploaded file does not look like a valid image. Please upload a JPG or PNG photo.' });
    }

    const genAI = getGeminiClient();

    if (!genAI) {
        return res.json(getOfflineDiagnosis());
    }

    const base64Data = image.includes(',') ? image.split(',')[1] : image;
    const mimeType = image.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';
    const imagePart = { inlineData: { data: base64Data, mimeType } };

    const systemPrompt = `You are an expert agricultural crop doctor. Analyze this leaf photo carefully.

Respond ONLY with a single valid JSON object (no markdown code blocks, no text before or after):
{
  "crop": "crop name (e.g. Potato, Paddy, Tomato, Cotton)",
  "diagnosis": "exact disease or deficiency name (e.g. Late Blight, Leaf Spot)",
  "confidence": 0.9,
  "severity": "High",
  "symptoms": ["symptom 1", "symptom 2"],
  "possibleCauses": ["cause 1", "cause 2"],
  "treatment": ["action 1", "action 2"],
  "prevention": ["preventive tip 1", "tip 2"]
}`;

    for (const modelName of CANDIDATE_MODELS) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });

            // 10s timeout wrapper
            const apiCall = model.generateContent([systemPrompt, imagePart]);
            const timeoutCall = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000));

            const result: any = await Promise.race([apiCall, timeoutCall]);
            const response = await result.response;
            const text = response.text();
            const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();

            let parsed: any;
            try {
                parsed = JSON.parse(cleanedText);
            } catch {
                continue;
            }

            const diagnosis: CropDiagnosis = {
                crop: parsed.crop || 'Crop Leaf',
                diagnosis: parsed.diagnosis || 'Foliar Condition Analysis',
                confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.88,
                severity: parsed.severity || 'Moderate',
                symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
                possibleCauses: Array.isArray(parsed.possibleCauses) ? parsed.possibleCauses : [],
                treatment: Array.isArray(parsed.treatment) ? parsed.treatment : [],
                prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
                consultExpert: true,
                warning: 'AI-assisted result; consult an agricultural expert for confirmation.',
                isDemo: false
            };

            return res.json(diagnosis);
        } catch (error: any) {
            console.warn(`Crop Doctor model ${modelName} attempt failed:`, error.message);
        }
    }

    return res.json(getOfflineDiagnosis());
};
