import { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const CANDIDATE_MODELS = ['gemini-1.5-flash-latest', 'gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro'];

const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_key') {
        return null;
    }
    return new GoogleGenerativeAI(apiKey);
};

const getOfflineReply = (message: string): string => {
    const msg = message.toLowerCase();

    if (msg.includes('rice') || msg.includes('paddy')) {
        if (msg.includes('disease') || msg.includes('blast')) {
            return "Rice Blast (caused by Magnaporthe oryzae) shows as spindle-shaped grey-green lesions with dark borders, worsened by high humidity and excess nitrogen.\n\nGeneral approach:\n- Treat seed with a recommended fungicide before sowing.\n- Apply nitrogen in split doses rather than all at once.\n- Remove weed hosts and maintain field sanitation.\n- If lesions are spreading, consult your local agriculture extension office (KVK) for recommended sprays in your area.";
        }
        if (msg.includes('fertilizer')) {
            return "Rice generally needs Nitrogen, Phosphorus, and Potassium in a roughly 4:2:1 ratio, adjusted for your soil test.\n\nGeneral approach:\n- Apply Nitrogen in 3 splits: basal at transplanting, active tillering, and panicle initiation.\n- Apply full Phosphorus as basal.\n- Apply Potassium as basal or split basal + panicle initiation.";
        }
        return "Rice cultivation basics: use certified seed suited to your season (Kharif/Rabi), raise seedlings in a nursery for 21-25 days before transplanting, maintain a thin water film rather than continuous deep flooding, and control weeds early.";
    }
    if (msg.includes('wheat')) {
        return "Wheat (Rabi season) does best sown in the first half of November. Typical irrigation is needed at crown root initiation, tillering, jointing, flowering, milk, and dough stages. Standard NPK guidance is roughly 120:60:40 kg/ha.";
    }
    if (msg.includes('tomato')) {
        return "Tomatoes need well-drained loam soil, pH 6-7, and warm sunny weather.\n\nRecommended fertilizer & care:\n- Apply balanced NPK (10:26:26 or 19:19:19) at planting.\n- Stake or trellis plants to reduce fruit rot and improve airflow.\n- Blossom end rot is usually caused by calcium deficiency or uneven irrigation - maintain consistent watering schedules.";
    }
    if (msg.includes('scheme') || msg.includes('subsidy') || msg.includes('government') || msg.includes('yojana')) {
        return "Key government schemes for farmers:\n- PM-KISAN: Direct income support of ₹6,000 per year.\n- PMFBY: Comprehensive crop insurance against natural hazards.\n- Kisan Credit Card (KCC): Affordable short-term credit for crop cultivation.\n- Soil Health Card: Free soil testing and customized fertilizer recommendations.";
    }
    if (msg.includes('pest') || msg.includes('insect')) {
        return "Pest management best practices:\n- Use yellow sticky traps for aphids/whiteflies and blue traps for thrips.\n- Encourage natural predators like ladybird beetles.\n- Spray neem oil or organic repellents early before severe infestation.\n- Rotate chemical classes when spraying to prevent resistance.";
    }
    if (msg.includes('soil')) {
        return "Soil health management:\n- Test soil every 2-3 years for NPK, pH, and organic carbon.\n- Add organic matter like farmyard manure or vermicompost to improve moisture retention.\n- Grow leguminous cover crops (green manuring) to fix atmospheric nitrogen naturally.";
    }
    if (msg.includes('weather') || msg.includes('rain')) {
        return "Check the Weather tab for your location's 5-day forecast. Avoid spraying pesticides or fertilizers during high wind or before heavy rain.";
    }
    if (msg.includes('price') || msg.includes('market')) {
        return "Mandi prices vary daily across Tamil Nadu. Visit the TN Market Intelligence tab for current minimum, maximum, and modal commodity prices.";
    }
    if (msg.includes('irrigat') || msg.includes('water')) {
        return "Irrigation best practices:\n- Water deeply and less frequently to encourage deep root growth.\n- Check soil moisture at root depth before irrigating.\n- Drip irrigation saves up to 40-50% water while boosting crop yields.";
    }
    if (msg.includes('yellow')) {
        return "Yellowing leaves diagnosis:\n- Older leaves yellowing first: Nitrogen deficiency or overwatering.\n- Younger leaves yellowing between veins: Iron or micronutrient deficiency.\n- Try taking a clear photo and using the Crop Doctor tool for an instant AI scan!";
    }

    return "I can help you with crop choices, soil nutrition, irrigation schedules, pest control, weather forecasts, market prices, and government schemes. Feel free to ask any question!";
};

export const chatAssistant = async (req: Request, res: Response) => {
    const { message, context } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ message: 'Please enter a question.' });
    }

    const genAI = getGeminiClient();

    if (!genAI) {
        return res.json({ reply: getOfflineReply(message), isDemo: false });
    }

    const systemPrompt = `You are the Agronix AI Assistant, helping Indian farmers with practical questions about:
crops, farming practices, irrigation, fertilizer/nutrients, soil, weather, crop diseases, pest
management, harvesting, market prices, and government agricultural schemes.

Give concise, practical, farmer-friendly answers in short bullet points.

Context: ${JSON.stringify(context || {})}`;

    const promptText = `${systemPrompt}\n\nFarmer's question: ${message}`;

    for (const modelName of CANDIDATE_MODELS) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(promptText);
            const response = await result.response;
            const text = response.text();
            if (text) {
                return res.json({ reply: text, isDemo: false });
            }
        } catch (error: any) {
            console.warn(`Gemini Assistant model ${modelName} failed:`, error.message);
        }
    }

    return res.json({ reply: getOfflineReply(message), isDemo: false });
};
