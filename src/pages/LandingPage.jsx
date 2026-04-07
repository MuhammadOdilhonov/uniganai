import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, ArrowRight, Zap, CheckCircle, Globe, Sparkles, Layers, Cpu, Instagram, Twitter, Linkedin, Github, PlayCircle, Sun, Moon, BarChart, Calendar, FileText, User, Bell, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../utils/AppContext';

export default function LandingPage() {
    const { state, theme, toggleTheme, runTour } = useApp();
    const navigate = useNavigate();

    const fadeInUp = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 }
    };

    return (
        <div className="landing-page">
            {/* Top Navigation */}
            <nav className="nav-standard">
                <div className="nav-container">
                    <div className="brand" onClick={() => navigate('/')}>
                        <BrainCircuit color="var(--primary-color)" size={34} />
                        <span>UniGen<span className="ai-hl">AI</span></span>
                    </div>
                    <div className="nav-links">
                        <a href="#features">Xususiyatlar</a>
                        <a href="#stats">Statistika</a>
                        <a href="#partners">Hamkorlar</a>
                    </div>
                    <div className="nav-actions">
                        <button id="theme-toggle" className="theme-toggle" onClick={toggleTheme} title="Kun/Tun rejimi">
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                        <button className="theme-toggle help-trigger" onClick={() => runTour('/')} title="Yordam markazi">
                            <HelpCircle size={20} />
                        </button>
                        <button className="btn-login" onClick={() => navigate('/login')}>Kirish</button>
                        <button className="btn-start" onClick={() => navigate('/register')}>Boshlash</button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="hero-pro">
                <div className="hero-bg-glow"></div>
                <div className="container">
                    <motion.div
                        className="hero-text"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="hero-badge">
                            <Sparkles size={14} /> <span>Yangi V3.0 Pro Platformasi</span>
                        </div>
                        <h1>Ta'lim Tizimini <br /> <span className="gradient-text">AI Intellekt</span> Boshqaradi</h1>
                        <p>
                            Metodistlar va dekanatlar uchun eng quvvatli avtomatlashtirilgan tizim.
                            Dars rejalari, fanlar katalogi va sifat nazorati bir joyda.
                        </p>
                        <div className="hero-btns">
                            <button className="btn-primary" onClick={() => navigate('/login')}>
                                Boshlash <ArrowRight size={20} />
                            </button>
                            <button className="btn-secondary">
                                <PlayCircle size={20} /> Videoni Ko'rish
                            </button>
                        </div>
                    </motion.div>

                    <motion.div
                        className="hero-visual-luxe"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 1.2, ease: "circOut" }}
                    >
                        <div className="main-display">
                            <PremiumDashboardUI />
                        </div>
                        <div className="floating-ui-layer l1">
                            <MiniEducationType />
                        </div>
                        <div className="floating-ui-layer l2">
                            <MiniPlan />
                        </div>
                    </motion.div>
                </div>
            </header>

            {/* Features Section (Normal Vertical Scroll) */}
            <section id="features" className="features-showcase-pro">
                <div className="container">
                    <div className="section-head text-center">
                        <span className="sub">Xususiyatlar</span>
                        <h2>Hammasi Avtomatlashtirilgan</h2>
                        <p>Tizimimiz oliy ta'lim muassasalari uchun 3 ta asosiy bosqichni to'liq qamrab oladi.</p>
                    </div>

                    <div className="feature-panels">
                        {FEATURE_DATA.map((f, i) => (
                            <motion.div
                                key={i}
                                className={`feature-panel ${i % 2 === 1 ? 'reverse' : ''}`}
                                {...fadeInUp}
                            >
                                <div className="panel-text">
                                    <div className="step-tag">{f.tag}</div>
                                    <h3>{f.title}</h3>
                                    <p>{f.desc}</p>
                                    <ul className="feature-list">
                                        <li><CheckCircle size={16} /> To'liq avtomatizatsiya</li>
                                        <li><CheckCircle size={16} /> Davlat standartlariga moslik</li>
                                        <li><CheckCircle size={16} /> AI asosidagi tahlil</li>
                                    </ul>
                                </div>
                                <div className="panel-visual">
                                    <div className="visual-wrapper">
                                        {f.visual}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Media Spotlight Section */}
            <section className="media-spotlight">
                <div className="container">
                    <div className="media-grid">
                        <motion.div className="media-info" {...fadeInUp}>
                            <span className="badge-luxe">Premium Media</span>
                            <h2>Vizual Tahlil va <br /><span className="gradient-text">AI Dinamikasi</span></h2>
                            <p>Bizning interfeysimiz nafaqat funktsional, balki vizual jihatdan ham mukammaldir. Har bir ma'lumot qatlamli va tushunarli tarzda taqdim etiladi.</p>

                            <div className="media-features">
                                <div className="m-feat">
                                    <div className="m-icon"><Sparkles size={18} /></div>
                                    <div className="m-text"><h4>Glassmorphism 2.0</h4><p>Shaffof va chuqur qatlamli dizayn.</p></div>
                                </div>
                                <div className="m-feat">
                                    <div className="m-icon"><Zap size={18} /></div>
                                    <div className="m-text"><h4>Real-time Motion</h4><p>Har bir qadam jonli harakatlar bilan.</p></div>
                                </div>
                            </div>
                        </motion.div>

                        <div className="media-visual-container">
                            <div className="abstract-glow"></div>
                            <motion.div
                                className="media-card-main"
                                whileHover={{ scale: 1.02 }}
                                transition={{ type: "spring", stiffness: 300 }}
                            >
                                <AIAnalysisUI />
                                <div className="scanning-line"></div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section id="stats" className="stats-pro">
                <div className="container">
                    <div className="stats-grid-modern">
                        {[
                            { val: '180+', label: 'Universitetlar', icon: Globe },
                            { val: '12k+', label: 'O\'quv Rejalari', icon: Layers },
                            { val: '99.9%', label: 'AI Aniqlik', icon: Cpu },
                            { val: '24/7', label: 'Texnik Yordam', icon: Zap },
                        ].map((s, i) => (
                            <motion.div className="stat-card-modern" key={i} {...fadeInUp}>
                                <div className="icon-ring"><s.icon size={24} /></div>
                                <h3>{s.val}</h3>
                                <p>{s.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Partners Section */}
            <section id="partners" className="partners-pro">
                <div className="container">
                    <div className="section-head text-center">
                        <h2>Hamkor Oliy Ta'lim Muassasalari</h2>
                    </div>
                    <div className="partner-marquee-pro">
                        <div className="marquee-track">
                            {[...state.universities, ...state.universities].map((uni, i) => (
                                <div className="partner-logo-pro" key={i}>
                                    <div className="logo-box">
                                        <img src={uni.logo} alt={uni.name} />
                                    </div>
                                    <span>{uni.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer-modern-pro">
                <div className="container">
                    <div className="footer-top-pro">
                        <div className="footer-brand-pro">
                            <div className="logo">
                                <BrainCircuit size={40} color="var(--primary-color)" />
                                <span>UniGen AI</span>
                            </div>
                            <p>Oliy ta'lim metodologiyasini sun'iy intellekt orqali yangi bosqichga olib chiqamiz.</p>
                            <div className="social-row">
                                <a href="#"><Instagram size={20} /></a>
                                <a href="#"><Twitter size={20} /></a>
                                <a href="#"><Linkedin size={20} /></a>
                                <a href="#"><Github size={20} /></a>
                            </div>
                        </div>
                        <div className="footer-links-col">
                            <h4>Platforma</h4>
                            <a href="#">Xususiyatlar</a>
                            <a href="#">Narxlar</a>
                            <a href="#">Xavfsizlik</a>
                        </div>
                        <div className="footer-links-col">
                            <h4>Yordam</h4>
                            <a href="#">Qo'llanma</a>
                            <a href="#">FAQ</a>
                            <a href="#">Bog'lanish</a>
                        </div>
                        <div className="footer-newsletter-pro">
                            <h4>Yangiliklar</h4>
                            <p>Tizimdagi so'nggi yangilanishlarni kuzatib boring.</p>
                            <div className="email-input-pro">
                                <input type="email" placeholder="Emailingiz" />
                                <button><ArrowRight size={18} /></button>
                            </div>
                        </div>
                    </div>
                    <div className="footer-bottom-pro">
                        <p>© 2025 UniGen System. O'zbekistonda ishlab chiqilgan.</p>
                        <div className="legal-links">
                            <a href="#">Maxfiylik</a>
                            <a href="#">Shartlar</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

const FEATURE_DATA = [
    {
        tag: "QADAM 1",
        title: "Ta'lim Shaklini Tanlang",
        desc: "Bakalavr, Magistratura, Sirtqi va Maxsus ta'lim yo'nalishlari uchun alohida modellar mavjud. AI har bir shaklning o'ziga xos talablarini inobatga oladi.",
        visual: <MiniEducationType />
    },
    {
        tag: "QADAM 2",
        title: "Fanlar va Kategoriyalar",
        desc: "Gumanitar, Texnik, Tibbiyot va boshqa sohalar bo'yicha fanlar bazasi. AI avtomatik tarzda kategoriyalarni tahlil qiladi va moslashtiradi.",
        visual: <MiniSubjectSelection />
    },
    {
        tag: "TAYYOR",
        title: "Instant Generatsiya",
        desc: "Birgina bosish orqali to'liq o'quv rejasiga ega bo'ling. Tizim hujjatni kerakli formatda eksport qilish imkonini beradi.",
        visual: <MiniPlan />
    }
];

// --- Premium Internal UI Components (Replacing Images) ---

function PremiumDashboardUI() {
    return (
        <div className="p-dashboard">
            <div className="p-sidebar">
                <div className="p-logo-box"><div className="dot"></div></div>
                {[BarChart, Calendar, FileText, User].map((Icon, i) => (
                    <div key={i} className={`p-item ${i === 2 ? 'active' : ''}`}><Icon size={18} /></div>
                ))}
            </div>
            <div className="p-main">
                <div className="p-top">
                    <div className="p-search-pill"><span>AI Qidiruv...</span></div>
                    <div className="p-user-row"><Bell size={18} /><div className="p-avatar"></div></div>
                </div>
                <div className="p-body">
                    <div className="p-welcome">
                        <h3>Asosiy Panel</h3>
                        <p>Bugun: {new Date().toLocaleDateString('uz-UZ')}</p>
                    </div>
                    <div className="p-card-row">
                        <div className="p-card-luxe blue">
                            <div className="p-label">Analitika</div>
                            <div className="p-val">94.8%</div>
                            <div className="p-mini-chart">
                                {[30, 60, 45, 80, 50, 90].map((h, i) => <div key={i} style={{ height: h + '%' }}></div>)}
                            </div>
                        </div>
                        <div className="p-card-luxe secondary">
                            <MiniPlanPreview />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function AIAnalysisUI() {
    return (
        <div className="p-analysis">
            <div className="analysis-header">
                <div className="a-title">AI Dynamic Analysis</div>
                <div className="status-badge"><Zap size={10} /> Active</div>
            </div>
            <div className="analysis-grid">
                <div className="a-side">
                    <div className="a-stat"><span>Sifat Nazorati</span><strong>A+ Grade</strong></div>
                    <div className="a-stat"><span>Xatolik ehtimoli</span><strong>0.002%</strong></div>
                </div>
                <div className="a-main-view">
                    <div className="scan-wave"></div>
                    <div className="data-points">
                        {[...Array(6)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="point"
                                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                            />
                        ))}
                    </div>
                    <div className="progress-radial">
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(0,122,255,0.1)" strokeWidth="5" />
                            <motion.circle
                                cx="50" cy="50" r="45" fill="none" stroke="#007AFF" strokeWidth="5"
                                strokeDasharray="283" initial={{ strokeDashoffset: 283 }} animate={{ strokeDashoffset: 70 }}
                                transition={{ duration: 2, ease: "easeOut" }}
                            />
                        </svg>
                        <div className="percent">75%</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MiniPlanPreview() {
    return (
        <div className="p-plan-mini">
            <div className="row h"><span>Syllabus V3</span> <Sparkles size={12} /></div>
            {[1, 2, 3].map(i => <div key={i} className="row row-s"></div>)}
            <div className="row footer"></div>
        </div>
    );
}

// --- Mini UI Componentlar ---

function MiniEducationType() {
    return (
        <div className="mini-card-ui">
            <div className="card-top"><div className="dots"><span></span><span></span><span></span></div></div>
            <div className="card-body">
                <h4>Ta'lim Shakli</h4>
                <div className="grid-selection">
                    {['Bakalavr', 'Magistratura', 'Sirtqi', 'Maxsus'].map((t, i) => (
                        <div key={i} className={`item ${i === 0 ? 'active' : ''}`}>{t}</div>
                    ))}
                </div>
                <div className="ai-badge-sm"><Sparkles size={10} /> AI tavsiya qilgan parametrlar</div>
            </div>
        </div>
    );
}

function MiniSubjectSelection() {
    return (
        <div className="mini-card-ui dark">
            <div className="card-top"><div className="dots"><span></span><span></span><span></span></div></div>
            <div className="card-body">
                <h4>Kategoriyalar</h4>
                <div className="pills">
                    {['Texnik', 'Gumanitar', 'Iqtisodiy'].map((t, i) => (
                        <div key={i} className={`pill ${i === 0 ? 'active' : ''}`}>{t}</div>
                    ))}
                </div>
                <div className="analysis-progress">
                    <div className="text">Analiz: 89%</div>
                    <div className="bar"><div className="fill" style={{ width: '89%' }}></div></div>
                </div>
            </div>
        </div>
    );
}

function MiniPlan() {
    return (
        <div className="mini-card-ui success">
            <div className="card-top"><div className="dots"><span></span><span></span><span></span></div></div>
            <div className="card-body">
                <div className="success-header">
                    <CheckCircle size={20} color="#32D74B" />
                    <span>Tayyor</span>
                </div>
                <div className="skeleton-rows">
                    {[1, 2, 3].map(i => <div key={i} className="row"></div>)}
                </div>
                <button className="btn-mini">Eksport</button>
            </div>
        </div>
    );
}
