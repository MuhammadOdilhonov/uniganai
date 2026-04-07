import React, { useState } from 'react';
import { useApp } from '../utils/AppContext';
import { User, Settings, CreditCard, Shield, ChevronRight, Check } from 'lucide-react';

export default function ProfilePage() {
    const { state } = useApp();
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <div className="page-container">
            <div className="container" style={{ marginTop: '2rem' }}>
                <h1 style={{ marginBottom: '2rem' }}>Foydalanuvchi Profili</h1>

                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                    {/* Sidebar */}
                    <div style={{ flex: '1', minWidth: '250px', maxWidth: '300px' }} id="profile-sidebar">
                        <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{ width: '80px', height: '80px', background: 'var(--primary-color)', borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <User size={40} />
                                </div>
                                <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{state.user?.name || 'Admin User'}</h2>
                                <span style={{ background: 'var(--bg-input)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem' }}>
                                    Professional Metodist
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    style={{ padding: '0.8rem', borderRadius: '8px', border: 'none', background: activeTab === 'overview' ? 'var(--bg-input)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', display: 'flex', gap: '10px', alignItems: 'center' }}
                                >
                                    <User size={18} /> Umumiy Ma'lumot
                                </button>
                                <button
                                    onClick={() => setActiveTab('billing')}
                                    style={{ padding: '0.8rem', borderRadius: '8px', border: 'none', background: activeTab === 'billing' ? 'var(--bg-input)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', display: 'flex', gap: '10px', alignItems: 'center' }}
                                >
                                    <CreditCard size={18} /> Tarif va To'lovlar
                                </button>
                                <button
                                    onClick={() => setActiveTab('settings')}
                                    style={{ padding: '0.8rem', borderRadius: '8px', border: 'none', background: activeTab === 'settings' ? 'var(--bg-input)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', display: 'flex', gap: '10px', alignItems: 'center' }}
                                >
                                    <Settings size={18} /> Sozlamalar
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div style={{ flex: '2', minWidth: '300px' }} id="profile-main-content">
                        {activeTab === 'overview' && (
                            <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                <h2 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                                    Shaxsiy Ma'lumotlar
                                    <button style={{ fontSize: '0.9rem', color: 'var(--primary-color)', background: 'transparent', border: 'none', cursor: 'pointer' }}>Tahrirlash</button>
                                </h2>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>F.I.O</label>
                                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>Adminov Admin</div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Email</label>
                                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>admin@unigen.ai</div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Telefon</label>
                                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>+998 90 123 45 67</div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Universitet</label>
                                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>Toshkent Axborot Texnologiyalari Universiteti</div>
                                    </div>
                                </div>

                                <h2 style={{ marginBottom: '1rem' }}>Statistika</h2>
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div style={{ flex: 1, background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary-color)' }}>12</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Yaratilgan Rejalar</div>
                                    </div>
                                    <div style={{ flex: 1, background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--accent-color, #32D74B)' }}>450</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Generatsiya Qilingan Mavzular</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'billing' && (
                            <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                <h2 style={{ marginBottom: '1.5rem' }}>Joriy Tarif</h2>

                                <div style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-hover) 100%)', padding: '2rem', borderRadius: '16px', color: 'white', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
                                    <div style={{ position: 'relative', zIndex: 2 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                            <div>
                                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Professional</h3>
                                                <p style={{ opacity: 0.8 }}>Barcha funksiyalar faol</p>
                                            </div>
                                            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.9rem' }}>Faol</span>
                                        </div>
                                        <div style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>$49.99 <span style={{ fontSize: '1rem', fontWeight: '400', opacity: 0.8 }}>/ oyiga</span></div>
                                        <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Keyingi to'lov: 15 Yanvar, 2026</p>
                                    </div>
                                    <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.1 }}>
                                        <Shield size={150} />
                                    </div>
                                </div>

                                <h3 style={{ marginBottom: '1rem' }}>Tarifni Yangilash</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div style={{ border: '2px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', cursor: 'pointer', opacity: 0.7 }}>
                                        <h4 style={{ marginBottom: '0.5rem' }}>Basic</h4>
                                        <div style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem' }}>Bepul</div>
                                        <ul style={{ listStyle: 'none', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <li style={{ display: 'flex', gap: '5px' }}><Check size={14} /> Cheklangan so'rovlar</li>
                                            <li style={{ display: 'flex', gap: '5px' }}><Check size={14} /> Faqat PDF export</li>
                                        </ul>
                                    </div>
                                    <div style={{ border: '2px solid var(--primary-color)', borderRadius: '12px', padding: '1.5rem', cursor: 'pointer', background: 'rgba(0,122,255,0.05)' }}>
                                        <h4 style={{ marginBottom: '0.5rem', color: 'var(--primary-color)' }}>Enterprise</h4>
                                        <div style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem' }}>Kelishilgan</div>
                                        <ul style={{ listStyle: 'none', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <li style={{ display: 'flex', gap: '5px' }}><Check size={14} /> Barcha funksiyalar</li>
                                            <li style={{ display: 'flex', gap: '5px' }}><Check size={14} /> Shaxsiy menejer</li>
                                            <li style={{ display: 'flex', gap: '5px' }}><Check size={14} /> API integratsiya</li>
                                        </ul>
                                        <button style={{ width: '100%', marginTop: '1rem', padding: '0.8rem', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Bog'lanish</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === 'settings' && (
                            <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                <h2>Tizim Sozlamalari</h2>
                                <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Tez orada ishga tushadi...</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
