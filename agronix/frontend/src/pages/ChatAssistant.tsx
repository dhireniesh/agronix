import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Send, Bot, User, Trash2 } from 'lucide-react';
import { API_BASE } from '../config';

const SUGGESTED_QUESTIONS = [
    'What fertilizer is suitable for tomato?',
    'How often should I irrigate my crop?',
    'Why are my leaves turning yellow?',
    'How can I improve soil moisture?',
    "What's the best season for this crop?",
    'What government schemes can help small farmers?'
];

const INITIAL_MESSAGE = { role: 'assistant', content: 'Hello! I am your Agronix AI assistant. Ask me anything about your crops, soil, irrigation, pests, weather, market prices, or government schemes.' };

const ChatAssistant = () => {
    const [messages, setMessages] = useState<any[]>([INITIAL_MESSAGE]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<any>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (text: string) => {
        if (!text.trim()) return;

        const userMessage = { role: 'user', content: text };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
            const headers: Record<string, string> = {};
            if (token) headers.Authorization = `Bearer ${token}`;

            const { data } = await axios.post(`${API_BASE}/api/ai/chat`, {
                message: text,
                context: {}
            }, { headers });

            setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
        } catch (error: any) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: error.response?.data?.message || 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: any) => {
        e.preventDefault();
        await sendMessage(input);
    };

    const handleClear = () => {
        setMessages([INITIAL_MESSAGE]);
    };

    return (
        <Layout>
            <div className="flex flex-col h-[calc(100vh-100px)] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-green-600 text-white p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Bot size={24} />
                        <h1 className="text-xl font-bold">AI Assistant</h1>
                    </div>
                    <button onClick={handleClear} title="Clear chat" className="text-green-100 hover:text-white transition-colors p-1">
                        <Trash2 size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex items-start gap-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`p-2 rounded-full ${msg.role === 'user' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className={`p-3 rounded-2xl ${msg.role === 'user' ? 'bg-green-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none shadow-sm'}`}>
                                    <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start animate-pulse">
                            <div className="bg-gray-100 text-gray-500 px-4 py-3 rounded-2xl rounded-tl-none text-sm font-medium flex items-center gap-2">
                                <Bot size={14} /> thinking...
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {messages.length === 1 && (
                    <div className="px-4 pb-2 bg-gray-50 flex flex-wrap gap-2">
                        {SUGGESTED_QUESTIONS.map((q) => (
                            <button
                                key={q}
                                onClick={() => sendMessage(q)}
                                disabled={loading}
                                className="text-xs bg-white border border-green-200 text-green-700 px-3 py-1.5 rounded-full hover:bg-green-50 transition-colors disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                )}

                <div className="p-4 bg-white border-t border-gray-100">
                    <form onSubmit={handleSend} className="flex gap-2">
                        <input
                            className="flex-1 px-4 py-2 border rounded-full focus:ring-2 focus:ring-green-500 outline-none bg-gray-50"
                            placeholder="Type a message..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                            <Send size={20} />
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default ChatAssistant;
