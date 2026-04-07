import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, ArrowRight, BrainCircuit, HelpCircle } from 'lucide-react';
import { useApp } from '../utils/AppContext';
import { apiLogin } from '../api/apiLogin';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login, state, runTour } = useApp();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await apiLogin.login(formData.email, formData.password);

            // Extract tokens and user data
            const { access_token, refresh_token, user } = data;

            // Call context login
            login(user, access_token, refresh_token);

            setLoading(false);

            // Role-based navigation
            if (user.role === 'super_admin') {
                navigate('/super-admin');
            } else {
                navigate('/mode');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'Login yoki parol noto\'g\'ri');
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="left-panel">
                <div className="brand-content">
                    <div className="logo-icon-large">
                        <BrainCircuit />
                    </div>
                    <h1>
                        UniGen <span>AI</span>
                    </h1>
                    <p>Oliy ta'lim muassasalari uchun o'quv jarayonlarini <br /> sun'iy intellekt yordamida avtomatlashtirish tizimi.</p>
                </div>
            </div>

            <div className="right-panel">
                <header>
                    <span>Tizim haqida</span>
                    <button id="help-trigger" className="help-trigger-btn" onClick={() => runTour('/login')} style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', fontWeight: 600 }}>
                        <HelpCircle size={18} /> Yordam
                    </button>
                    <a href="#">Aloqa</a>
                </header>

                <div className="login-container">
                    <div className="login-card">
                        <h2>Xush Kelibsiz!</h2>
                        <span className="subtitle">Tizimga kirish uchun ma'lumotlarni kiriting</span>

                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label>Foydalanuvchi ID</label>
                                <div className="input-wrapper">
                                    <input
                                        type="text"
                                        placeholder="admin_tatu"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                    <div className="icon"><User size={20} /></div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Parol</label>
                                <div className="input-wrapper">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                    <div className="icon" onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer' }}>
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </div>
                                </div>
                                <a href="#" className="forgot-link">Parolni unutdingizmi?</a>
                            </div>

                            {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

                            <button type="submit" className="submit-btn" disabled={loading}>
                                {loading ? 'Tekshirilmoqda...' : 'Tizimga Kirish'}
                            </button>
                        </form>

                        <div className="support-text">
                            Muammo bormi? <a href="#">Texnik yordam</a>
                        </div>
                    </div>
                </div>

                <footer>
                    © 2025 UniGen AI Systems. Barcha huquqlar himoyalangan.
                </footer>
            </div>
        </div>
    );
}