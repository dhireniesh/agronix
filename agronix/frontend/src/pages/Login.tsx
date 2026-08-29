import { useState } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState('');
    const [message] = useState(location.state?.message || '');

    const submitHandler = async (e: any) => {
        e.preventDefault();
        const result = await login(email, password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.error);
        }
    };

    return (
        <AnimatedBackground type="login">
            <div className="glass-panel p-10 rounded-2xl shadow-2xl w-full max-w-md transform transition-all hover:scale-[1.01]">
                <div className="text-center mb-8">
                    <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
                        <span className="text-3xl">🚜</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-green-900 tracking-tight">Welcome Back</h1>
                    <p className="text-green-700/80 font-medium">Sign in to your Agronix Dashboard</p>
                </div>

                {message && <div className="bg-green-50/90 border border-green-200 text-green-700 p-4 mb-6 rounded-xl text-sm font-medium animate-pulse">{message}</div>}
                {error && <div className="bg-red-50/90 border border-red-200 text-red-700 p-4 mb-6 rounded-xl text-sm font-medium animate-pulse">{error}</div>}

                <form onSubmit={submitHandler} className="space-y-6">
                    <div>
                        <label className="block text-gray-700 text-xs font-bold uppercase tracking-wider mb-2 ml-1">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all shadow-sm"
                            placeholder="farmer@agronix.com"
                            required
                        />
                    </div>
                    <div>
                        <div className="flex justify-between items-center mb-2 ml-1">
                            <label className="block text-gray-700 text-xs font-bold uppercase tracking-wider">Password</label>
                            <span className="text-[11px] text-gray-500 font-medium">Min 8 chars (letter, number & symbol)</span>
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-white/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all shadow-sm"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-3.5 px-4 rounded-xl hover:shadow-lg hover:from-green-700 hover:to-emerald-700 transform transition-all active:scale-95 flex justify-center items-center gap-2"
                    >
                        Sign In
                    </button>
                </form>

                <div className="mt-8 text-center pt-6 border-t border-gray-200/50">
                    <p className="text-gray-600 font-medium text-sm">
                        Don't have an account? <Link to="/signup" className="text-green-700 font-bold hover:underline decoration-2 underline-offset-2">Create Account</Link>
                    </p>
                </div>
            </div>
        </AnimatedBackground>
    );
};

export default Login;
