import React, { useState, useEffect } from 'react';
import { useApp } from '../utils/AppContext';
import {
    LayoutDashboard, Users, MessageSquare, LogOut, Search, PlusCircle,
    Trash2, ExternalLink, Send, ArrowLeft, Sun, Moon, Handshake,
    Mail, Globe, HelpCircle, Camera, Image as ImageIcon
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { useNavigate, useParams, Routes, Route, Navigate } from 'react-router-dom';
import { apiUniversity } from '../api/apiUniversity';
import { apiPartners } from '../api/apiPartners';
import apiChat from '../api/apiChat';
import { useRef } from 'react';
import ChatWebSocket from '../utils/ChatWebSocket';

export default function SuperAdminDashboard() {
    const { state, logout, addUniversity, theme, toggleTheme, runTour } = useApp();
    const [universities, setUniversities] = useState([]);
    const [partners, setPartners] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const { '*': splat } = useParams();
    const activeTab = splat.split('/')[0] || 'overview';

    // Chat States
    const [chatRooms, setChatRooms] = useState([]);
    const [activeChatMessages, setActiveChatMessages] = useState([]);
    const [activeRoomId, setActiveRoomId] = useState(null);
    const [messageInput, setMessageInput] = useState('');
    const [wsStatus, setWsStatus] = useState('disconnected');
    const wsRef = useRef(null);
    const chatEndRef = useRef(null);
    const pollingRef = useRef(null);
    const lastTimestampRef = useRef(null);
    const selectedUniId = splat.startsWith('universities/') ? splat.split('/')[1] : null;
    const selectedPartnerId = splat.startsWith('partners/') ? splat.split('/')[1] : null;
    const currentDetailId = selectedUniId || selectedPartnerId;

    const [selectedUni, setSelectedUni] = useState(null);
    const [details, setDetails] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showPartnerModal, setShowPartnerModal] = useState(false);

    // Add University Form
    const [newUniForm, setNewUniForm] = useState({
        name: '',
        email: '',
        username: '',
        password: '',
        logo: null, // This will store the file object
        logoPreview: '', // This will store the base64 or objectURL for preview
        allowedModes: []
    });
    // Add Partner Form
    const [newPartnerForm, setNewPartnerForm] = useState({
        name: '',
        logo: null,
        logoPreview: ''
    });

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const fetchUniversities = async () => {
        setIsLoading(true);
        try {
            const data = await apiUniversity.getUniversitiesDetailed();
            setUniversities(data);
        } catch (err) {
            console.error('Failed to fetch universities:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchPartners = async () => {
        try {
            const data = await apiPartners.getPartners();
            setPartners(data.partners || []);
        } catch (err) {
            console.error('Failed to fetch partners:', err);
        }
    };

    useEffect(() => {
        fetchUniversities();
        fetchPartners();
    }, []);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!currentDetailId) {
                setDetails(null);
                setSelectedUni(null);
                return;
            }
            setIsLoading(true);
            try {
                const data = await apiPartners.getPartnerDetails(currentDetailId);
                setDetails(data);
                setSelectedUni(data.university);
            } catch (err) {
                console.error('Failed to fetch details:', err);
                // Fallback to basic info if details fetch fails
                const basic = universities.find(u => String(u.id) === currentDetailId) ||
                    partners.find(p => String(p.id) === currentDetailId);
                if (basic) setSelectedUni(basic);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDetails();
    }, [currentDetailId, universities, partners]);

    // Fetch Chat Rooms
    useEffect(() => {
        if (activeTab === 'chat') {
            fetchRooms();
        } else {
            disconnectWebSocket();
        }
        return () => disconnectWebSocket();
    }, [activeTab]);

    useEffect(() => {
        if (activeRoomId && state.user) {
            loadChatMessages(activeRoomId);
            connectWebSocket(activeRoomId);
        } else {
            disconnectWebSocket();
        }
    }, [activeRoomId]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeChatMessages]);

    // Scroll on room change
    useEffect(() => {
        if (activeRoomId && activeChatMessages.length > 0) {
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
    }, [activeRoomId]);

    const fetchRooms = async () => {
        try {
            const data = await apiChat.getRooms();
            setChatRooms(data.rooms || []);
        } catch (err) {
            console.error('Fetch rooms error:', err);
        }
    };

    const loadChatMessages = async (uniId) => {
        try {
            const data = await apiChat.getMessages(uniId);
            setActiveChatMessages(data.messages || []);
            if (data.messages?.length > 0) {
                lastTimestampRef.current = data.messages[data.messages.length - 1].timestamp;
            }
            // Scroll after loading
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 200);
        } catch (err) {
            console.error('Load chat messages error:', err);
        }
    };

    const connectWebSocket = (uniId) => {
        disconnectWebSocket();
        if (!wsRef.current) {
            wsRef.current = new ChatWebSocket();

            wsRef.current.onMessage((data) => {
                console.log('📨 Admin received WebSocket message:', data);
                if (data.type === 'new_message') {
                    setActiveChatMessages(prev => [...prev, data.message]);
                    lastTimestampRef.current = data.message.timestamp;
                }
            });

            wsRef.current.onStatus((status) => {
                console.log('🔌 Admin WebSocket status:', status);
                setWsStatus(status);

                // If WebSocket fails, fallback to polling
                if (status === 'failed' || status === 'error') {
                    console.log('⚠️ Admin WebSocket failed, falling back to polling...');
                    startPolling(uniId);
                }
            });

            wsRef.current.connect(uniId, state.user.id);
        }
    };

    const disconnectWebSocket = () => {
        if (wsRef.current) {
            wsRef.current.disconnect();
            wsRef.current = null;
            setWsStatus('disconnected');
        }
        stopPolling();
    };

    const startPolling = (uniId) => {
        stopPolling();
        console.log(`🔄 Starting admin polling fallback for ${uniId}...`);
        pollingRef.current = setInterval(async () => {
            const currentSince = lastTimestampRef.current;
            if (currentSince) {
                try {
                    console.log(`🔍 [Admin] Polling for new messages since ${currentSince}...`);
                    const data = await apiChat.getNewMessages(uniId, currentSince);
                    if (data.count > 0) {
                        console.log(`✅ [Admin] Polling received ${data.count} new messages:`, data.new_messages);

                        // Prevent duplicates - only add messages with new IDs
                        setActiveChatMessages(prev => {
                            const existingIds = new Set(prev.map(m => m.id));
                            const newMessages = data.new_messages.filter(msg => !existingIds.has(msg.id));

                            if (newMessages.length > 0) {
                                console.log(`📥 [Admin] Adding ${newMessages.length} new unique messages`);
                                return [...prev, ...newMessages];
                            }
                            return prev;
                        });

                        lastTimestampRef.current = data.new_messages[data.new_messages.length - 1].timestamp;
                    }
                } catch (err) {
                    console.error('[Admin] Polling error:', err);
                }
            } else {
                console.log('⏳ [Admin] Waiting for initial timestamp...');
            }
        }, 3000);
    };

    const stopPolling = () => {
        if (pollingRef.current) {
            console.log("🛑 Stopping admin polling");
            clearInterval(pollingRef.current);
            pollingRef.current = null;
        }
    };

    const handleAddUni = async () => {
        if (!newUniForm.name || !newUniForm.email || !newUniForm.username) return;

        try {
            // Prepare data for API
            const apiData = {
                university_name: newUniForm.name,
                logo: newUniForm.logo, // Actual File object
                email: newUniForm.email,
                allowed_modes: newUniForm.allowedModes
            };

            const response = await apiUniversity.createUniversity(apiData);

            // Refresh list from API
            fetchUniversities();

            setShowAddModal(false);
            setNewUniForm({
                name: '', email: '', username: '', password: '',
                logo: null, logoPreview: '', allowedModes: []
            });
        } catch (err) {
            console.error('Failed to create university via API:', err);
            alert('Universitet yaratishda xato yuz berdi: ' + (err.message || err));
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewUniForm(prev => ({
                    ...prev,
                    logo: file,
                    logoPreview: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePartnerFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewPartnerForm(prev => ({
                    ...prev,
                    logo: file,
                    logoPreview: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddPartner = async () => {
        if (!newPartnerForm.name || !newPartnerForm.logo) return;
        try {
            const response = await apiPartners.createPartner({
                name: newPartnerForm.name,
                logo: newPartnerForm.logo
            });

            // Refresh partners list
            fetchPartners();

            setShowPartnerModal(false);
            setNewPartnerForm({ name: '', logo: null, logoPreview: '' });
            alert(response.message || 'Hamkor muvaffaqiyatli qo\'shildi');
        } catch (err) {
            console.error('Failed to create partner:', err);
            alert('Hamkor qo\'shishda xato yuz berdi');
        }
    };

    const handleDeletePartner = async (id) => {
        if (!window.confirm('Haqiqatan ham ushbu hamkorni o\'chirmoqchimisiz?')) return;
        try {
            await apiPartners.deletePartner(id);
            fetchPartners();
        } catch (err) {
            console.error('Failed to delete partner:', err);
            alert('O\'chirishda xato yuz berdi');
        }
    };

    const handleSendMessage = async () => {
        if (!messageInput.trim() || !activeRoomId) return;

        const currentMsg = messageInput;
        setMessageInput('');

        // Optimistic update - add message immediately
        const optimisticMessage = {
            id: Date.now(), // temporary ID
            content: currentMsg,
            sender: {
                id: state.user.id,
                role: 'super_admin',
                email: state.user.email
            },
            type: 'text',
            image: null,
            created_at: new Date().toLocaleString('uz-UZ'),
            timestamp: new Date().toISOString()
        };

        setActiveChatMessages(prev => [...prev, optimisticMessage]);
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

        try {
            const result = await apiChat.sendMessage(activeRoomId, state.user.id, currentMsg);
            if (result && result.data) {
                // Replace optimistic message with real one
                setActiveChatMessages(prev => {
                    const filtered = prev.filter(msg => msg.id !== optimisticMessage.id);
                    return [...filtered, {
                        ...result.data,
                        sender: {
                            ...result.data.sender,
                            role: 'super_admin' // Ensure role is set
                        }
                    }];
                });
                lastTimestampRef.current = result.data.timestamp;
                apiChat.markAsRead(activeRoomId).catch(() => { });
            }
        } catch (err) {
            console.error('Send message error:', err);
            // Remove optimistic message on error
            setActiveChatMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
            alert('Xabar yuborishda xato!');
        }
    };

    // Analytics Data (Mock)
    const usageData = [
        { name: 'Mon', active: 120 },
        { name: 'Tue', active: 132 },
        { name: 'Wed', active: 101 },
        { name: 'Thu', active: 134 },
        { name: 'Fri', active: 190 },
        { name: 'Sat', active: 230 },
        { name: 'Sun', active: 210 },
    ];

    const toggleMode = (mode) => {
        setNewUniForm(prev => {
            const modes = prev.allowedModes.includes(mode)
                ? prev.allowedModes.filter(m => m !== mode)
                : [...prev.allowedModes, mode];
            return { ...prev, allowedModes: modes };
        });
    };

    return (
        <div className="admin-layout">
            <aside className="sidebar">
                <div className="logo">
                    <span style={{ color: 'var(--primary-color)' }}>UniGen</span> Admin
                </div>
                <nav>
                    <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => navigate('/super-admin/overview')}>
                        <LayoutDashboard size={20} /> Umumiy Analitika
                    </button>
                    <button className={activeTab === 'universities' ? 'active' : ''} onClick={() => navigate('/super-admin/universities')}>
                        <Users size={20} /> Universitetlar
                    </button>
                    <button className={activeTab === 'partners' ? 'active' : ''} onClick={() => navigate('/super-admin/partners')}>
                        <Handshake size={20} /> Hamkorlar
                    </button>
                    <button className={activeTab === 'chat' ? 'active' : ''} onClick={() => navigate('/super-admin/chat')}>
                        <MessageSquare size={20} /> Yordam Chati
                    </button>
                    <div style={{ flex: 1 }}></div>
                    {/* Theme Toggle in Admin Panel */}
                    <button onClick={toggleTheme} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        {theme === 'light' ? 'Tungi Rejim' : 'Kunduzgi Rejim'}
                    </button>
                    <button className="help-trigger" onClick={() => runTour('/super-admin')} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <HelpCircle size={20} /> Yordam Markazi
                    </button>
                    <button onClick={handleLogout} style={{ color: 'var(--danger-color)' }}>
                        <LogOut size={20} /> Chiqish
                    </button>
                </nav>
            </aside>

            <main className="main-content">
                {activeTab === 'overview' && (
                    <div className="fade-in">
                        <header>
                            <h1>Boshqaruv Paneli</h1>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <span style={{ padding: '0.5rem 1rem', background: 'var(--bg-input)', borderRadius: '8px' }}>
                                    Bugun: 20 Dekabr, 2025
                                </span>
                            </div>
                        </header>

                        <div className="analytics-grid">
                            <div className="card">
                                <span className="label">Jami Universitetlar</span>
                                <span className="value">{universities.length}</span>
                            </div>
                            <div className="card">
                                <span className="label">Hamkorlar</span>
                                <span className="value">{partners.length}</span>
                            </div>
                            <div className="card">
                                <span className="label">Kunlik Faol Foydalanuvchilar</span>
                                <span className="value">1,240</span>
                            </div>
                            <div className="card">
                                <span className="label">Generatsiya Qilingan Rejalar</span>
                                <span className="value">45,320</span>
                            </div>
                            <div className="card">
                                <span className="label">O'rtacha Qoniqish</span>
                                <span className="value">4.8/5</span>
                            </div>
                        </div>

                        <div className="card" style={{ height: 400, marginBottom: '2rem' }}>
                            <h3 style={{ marginBottom: '1rem' }}>Foydalanish Statistikasi</h3>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={usageData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                    <YAxis stroke="var(--text-secondary)" />
                                    <Tooltip contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }} />
                                    <Line type="monotone" dataKey="active" stroke="var(--primary-color)" strokeWidth={3} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === 'universities' && !selectedUni && (
                    <div className="fade-in">
                        <header>
                            <h1>Universitetlar Ro'yxati</h1>
                            <button className="primary-btn" onClick={() => setShowAddModal(true)} style={{ background: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <PlusCircle size={18} /> Qo'shish
                            </button>
                        </header>

                        <div className="data-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Logo</th>
                                        <th>Universitet Nomi</th>
                                        <th>Email</th>
                                        <th>Login</th>
                                        <th>Ta'lim Shakli</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {universities.map(uni => (
                                        <tr key={uni.id} onClick={() => navigate(`/super-admin/universities/${uni.id}`)}>
                                            <td>
                                                <div className="uni-table-logo">
                                                    {uni.logo ? (
                                                        <img src={uni.logo} alt={uni.name} />
                                                    ) : (
                                                        <div className="logo-placeholder">{uni.name.charAt(0)}</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ fontWeight: 600 }}>{uni.name}</td>
                                            <td>{uni.email || 'Noma\'lum'}</td>
                                            <td>{uni.login || uni.username}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '5px' }}>
                                                    {(uni.allowed_modes || uni.allowedModes || []).map(m => (
                                                        <span key={m} className="mode-badge">
                                                            {m}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-indicator ${uni.status === 'Faol' ? 'active' : ''}`}>
                                                    {uni.status || 'Faol'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'partners' && (
                    <div className="fade-in">
                        <header>
                            <h1>Hamkor Universitetlar</h1>
                            <button className="primary-btn" onClick={() => setShowPartnerModal(true)} style={{ background: 'var(--primary-color)', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <PlusCircle size={18} /> Qo'shish
                            </button>
                        </header>

                        <div className="analytics-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                            {partners.map(partner => (
                                <div className="card" key={partner.id} onClick={() => navigate(`/super-admin/partners/${partner.id}`)} style={{ alignItems: 'center', textAlign: 'center', position: 'relative', cursor: 'pointer' }}>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeletePartner(partner.id); }}
                                        style={{ position: 'absolute', top: '10px', right: '10px', color: 'var(--danger-color)', background: 'none', border: 'none', cursor: 'pointer', zIndex: 10 }}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <div style={{ width: 80, height: 80, marginBottom: '1rem' }}>
                                        <img src={partner.logo} alt={partner.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                    </div>
                                    <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{partner.name}</h3>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Hamkor</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {selectedUni && (
                    <div className="fade-in university-details-view">
                        <div className="details-nav">
                            <button className="back-btn" onClick={() => navigate(`/super-admin/${activeTab}`)}>
                                <ArrowLeft size={18} /> Orqaga qaytish
                            </button>
                        </div>

                        <div className="uni-hero-card card">
                            <div className="hero-content">
                                <div className="uni-main-logo">
                                    {selectedUni.logo ? (
                                        <img src={selectedUni.logo} alt={selectedUni.name} />
                                    ) : (
                                        <div className="logo-placeholder-large">{selectedUni.name.charAt(0)}</div>
                                    )}
                                </div>
                                <div className="hero-text">
                                    <div className="title-row">
                                        <h1>{selectedUni.name}</h1>
                                        <span className="status-badge-luxe active">Faol Muassasa</span>
                                    </div>
                                    <div className="meta-info">
                                        <div className="meta-item"><Mail size={16} /> {selectedUni.email || 'support@univ.uz'}</div>
                                        <div className="meta-item"><Globe size={16} /> {selectedUni.website || `${selectedUni.id}.univ.uz`}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="analytics-grid">
                            <div className="card stat-luxe">
                                <span className="label">Jami Fanlar</span>
                                <span className="value">{details?.statistics?.total_subjects || 0}</span>
                                <div className="trendup">Faol fanlar</div>
                            </div>
                            <div className="card stat-luxe">
                                <span className="label">Adminlar Soni</span>
                                <span className="value">{details?.statistics?.total_admins || 0}</span>
                                <div className="stars">Faol mas'ullar</div>
                            </div>
                            <div className="card stat-luxe">
                                <span className="label">Xizmat muddati</span>
                                <span className="value">{selectedUni.created_at || '2024-01-01'}</span>
                                <div className="trendup">Ro'yxatdan o'tgan</div>
                            </div>
                        </div>

                        <div className="details-grid-luxe">
                            <div className="card">
                                <h3>Xizmat Ko'rsatkichlari</h3>
                                <div className="info-list-luxe">
                                    {details?.services && Object.entries(details.services).map(([key, service]) => (
                                        <div className="info-row" key={key}>
                                            <span className="info-label">{service.label}</span>
                                            <span className="info-value" style={key === 'keyingi_to_lov' ? { color: 'var(--primary-color)', fontWeight: 700 } : {}}>
                                                {service.value} {service.unit}
                                            </span>
                                        </div>
                                    ))}
                                    <div className="info-row">
                                        <span className="info-label">Avtomatik yangilanish</span>
                                        <span className="info-value status-pill active">Yoqilgan</span>
                                    </div>
                                </div>

                                <h3 style={{ marginTop: '2.5rem' }}>Resurs Limitlari</h3>
                                <div className="usage-limits-luxe">
                                    {details?.limits && Object.entries(details.limits).map(([key, limit]) => (
                                        <div className="limit-item" key={key}>
                                            <div className="limit-header">
                                                <span>{limit.label}</span>
                                                <span>{limit.used} / {limit.total} {limit.unit || ''}</span>
                                            </div>
                                            <div className="progress-bar-bg">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{
                                                        width: `${limit.percentage}%`,
                                                        background: key === 'kodni_tiklash' ? '#32D74B' : 'var(--primary-color)'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="card">
                                <h3>Texnik Ma'lumotlar</h3>
                                <div className="info-list-luxe">
                                    {details?.tech_info?.texnik_ma_lumotlar?.items?.map((item, idx) => (
                                        <div className="info-row" key={idx}>
                                            <span className="info-label">{item.label}</span>
                                            <span className={`info-value ${item.status === 'active' ? 'status-pill active' : ''}`}>
                                                {item.value}
                                            </span>
                                        </div>
                                    ))}
                                    {!details?.tech_info && (
                                        <>
                                            <div className="info-row">
                                                <span className="info-label">Tizim Login</span>
                                                <span className="info-value">{selectedUni.login || selectedUni.username}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">Parol</span>
                                                <span className="info-value">•••••••• <button className="show-pwd">Ko'rish</button></span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {details?.statistics && (
                                    <>
                                        <h3 style={{ marginTop: '2.5rem' }}>Statistik Ko'rsatkichlar</h3>
                                        <div className="info-list-luxe">
                                            <div className="info-row">
                                                <span className="info-label">Jami Adminlar</span>
                                                <span className="info-value">{details.statistics.total_admins}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">Jami Fanlar</span>
                                                <span className="info-value">{details.statistics.total_subjects}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">Konfiguratsiyalar</span>
                                                <span className="info-value">{details.statistics.total_configs}</span>
                                            </div>
                                            <div className="info-row">
                                                <span className="info-label">Mavzular</span>
                                                <span className="info-value">{details.statistics.total_topics}</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="card">
                                <h3>Faollik Grafigi</h3>
                                <div style={{ height: 250, marginTop: '1rem' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={details?.activity_chart?.labels?.map((label, i) => ({
                                            name: label,
                                            val: details.activity_chart.data[i]
                                        })) || [
                                                { name: 'Du', val: 45 }, { name: 'Se', val: 78 }, { name: 'Cho', val: 56 },
                                                { name: 'Pay', val: 90 }, { name: 'Ju', val: 66 }, { name: 'Sha', val: 23 }
                                            ]}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                            <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                                            <YAxis stroke="var(--text-secondary)" fontSize={12} />
                                            <Tooltip
                                                contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                                                itemStyle={{ color: 'var(--primary-color)' }}
                                            />
                                            <Bar dataKey="val" fill="var(--primary-color)" radius={[6, 6, 0, 0]} barSize={20} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {details?.admins?.length > 0 && (
                            <div className="card" style={{ marginTop: '1.5rem' }}>
                                <h3>Mas'ul Adminlar</h3>
                                <div className="data-table" style={{ marginTop: '1rem' }}>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Email</th>
                                                <th>Login</th>
                                                <th>Yaratilgan sana</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {details.admins.map((admin, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ fontWeight: 600 }}>{admin.email}</td>
                                                    <td><span className="mode-badge">{admin.username || '—'}</span></td>
                                                    <td>{admin.created_at}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {details?.subjects_by_mode && (
                            <div className="subjects-modes-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                                {Object.entries(details.subjects_by_mode).map(([mode, subjects]) => (
                                    <div className="card" key={mode}>
                                        <h3>{mode} yo'nalishi fanlari</h3>
                                        <div className="info-list-luxe" style={{ marginTop: '1rem' }}>
                                            {subjects.map((sub, idx) => (
                                                <div className="info-row" key={idx} style={{ padding: '0.8rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub.name}</span>
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{sub.category}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                                        {sub.semesters.map(s => (
                                                            <span key={s} style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--bg-input)', borderRadius: '4px' }}>{s}-sem</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="fade-in chat-container">
                        <div className="chat-list">
                            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>Suhbatlar</div>
                            {chatRooms.map(room => (
                                <div key={room.id} className={`chat-item ${activeRoomId === room.university?.id ? 'active' : ''}`} onClick={() => setActiveRoomId(room.university?.id)}>
                                    <div className="chat-avatar">
                                        {room.university?.logo ? <img src={room.university.logo} alt="" /> : <ImageIcon size={20} />}
                                    </div>
                                    <div className="chat-info">
                                        <div className="name">{room.university?.name}</div>
                                        <div className="preview">{room.last_message}</div>
                                    </div>
                                    {room.unread_count > 0 && <span className="unread-badge">{room.unread_count}</span>}
                                </div>
                            ))}
                            {chatRooms.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', opacity: 0.5 }}>Chatlar topilmadi</div>}
                        </div>
                        <div className="chat-window">
                            {activeRoomId ? (
                                <>
                                    <div className="chat-header">
                                        <div className="header-info" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <strong>{chatRooms.find(r => r.university?.id === activeRoomId)?.university?.name}</strong>
                                            <span style={{
                                                fontSize: '0.65rem',
                                                background: 'var(--primary-color)',
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                opacity: 0.9
                                            }}>
                                                <span style={{ width: 6, height: 6, background: '#32D74B', borderRadius: '50%', boxShadow: '0 0 5px #32D74B' }}></span>
                                                LIVE UPDATES
                                            </span>
                                        </div>
                                    </div>
                                    <div className="messages" style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', background: 'var(--bg-input)' }}>
                                        {activeChatMessages.map((msg, idx) => (
                                            <div key={idx} className={`message ${msg.sender?.role === 'super_admin' ? 'admin' : 'user'}`} style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '5px',
                                                alignSelf: msg.sender?.role === 'super_admin' ? 'flex-end' : 'flex-start',
                                                background: msg.sender?.role === 'super_admin' ? 'var(--primary-color)' : 'var(--bg-card)',
                                                color: msg.sender?.role === 'super_admin' ? 'white' : 'var(--text-primary)',
                                                padding: '0.8rem 1rem',
                                                borderRadius: '12px',
                                                maxWidth: '70%',
                                                marginBottom: '1rem',
                                                boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                                border: msg.sender?.role === 'super_admin' ? 'none' : '1px solid var(--border-color)'
                                            }}>
                                                {msg.type === 'image' && msg.image && (
                                                    <img
                                                        src={msg.image}
                                                        alt="Screenshot"
                                                        style={{ maxWidth: '100%', borderRadius: '8px', cursor: 'pointer', marginBottom: '5px' }}
                                                        onClick={() => window.open(msg.image, '_blank')}
                                                    />
                                                )}
                                                {msg.content && <div style={{ wordBreak: 'break-word' }}>{msg.content}</div>}
                                                <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '4px', textAlign: 'right' }}>{msg.created_at}</div>
                                            </div>
                                        ))}
                                        <div ref={chatEndRef} />
                                    </div>
                                    <div className="input-area" style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.8rem', background: 'var(--bg-card)' }}>
                                        <input
                                            type="text"
                                            placeholder="Xabar yozing..."
                                            value={messageInput}
                                            style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)' }}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                        />
                                        <button onClick={handleSendMessage} style={{ background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '10px', width: 44, height: 44, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Send size={20} /></button>
                                    </div>
                                </>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                                    Suhbatni tanlang
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Add University Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Yangi Universitet Qo'shish</h3>
                        <div className="form-group">
                            <label>Logo</label>
                            <div className="file-upload-luxe">
                                <input
                                    type="file"
                                    id="uni-logo-upload"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    hidden
                                />
                                <label htmlFor="uni-logo-upload" className="upload-trigger">
                                    {newUniForm.logoPreview ? (
                                        <img src={newUniForm.logoPreview} alt="Preview" className="logo-preview" />
                                    ) : (
                                        <div className="upload-placeholder">
                                            <PlusCircle size={24} />
                                            <span>Rasm yuklash</span>
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Universitet Nomi</label>
                            <input type="text" value={newUniForm.name} onChange={e => setNewUniForm({ ...newUniForm, name: e.target.value })} placeholder="Masalan: TATU" />
                        </div>
                        <div className="form-group">
                            <label>Email Manzili</label>
                            <input type="email" value={newUniForm.email} onChange={e => setNewUniForm({ ...newUniForm, email: e.target.value })} placeholder="admin@univ.uz" />
                        </div>
                        <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label>Login (Username)</label>
                                <input type="text" value={newUniForm.username} onChange={e => setNewUniForm({ ...newUniForm, username: e.target.value })} />
                            </div>
                            <div>
                                <label>Parol</label>
                                <input type="password" value={newUniForm.password} onChange={e => setNewUniForm({ ...newUniForm, password: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Ruxsat Etilgan Modlar</label>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '0.5rem' }}>
                                {['Kunduzgi', 'Kechki', 'Sirtqi'].map(mode => (
                                    <button
                                        key={mode}
                                        onClick={() => toggleMode(mode)}
                                        style={{
                                            padding: '0.6rem 1rem',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '12px',
                                            background: newUniForm.allowedModes.includes(mode) ? 'var(--primary-color)' : 'var(--bg-card)',
                                            color: newUniForm.allowedModes.includes(mode) ? 'white' : 'var(--text-primary)',
                                            cursor: 'pointer',
                                            transition: '0.3s',
                                            fontWeight: 500
                                        }}
                                    >
                                        {mode}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="cancel" onClick={() => setShowAddModal(false)}>Bekor qilish</button>
                            <button className="confirm" onClick={handleAddUni}>Qo'shish</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Partner Modal */}
            {showPartnerModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Yangi Hamkor Qo'shish</h3>
                        <div className="form-group">
                            <label>Hamkor Nomi</label>
                            <input type="text" value={newPartnerForm.name} onChange={e => setNewPartnerForm({ ...newPartnerForm, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Hamkor Logotipi</label>
                            <div className="file-upload-luxe">
                                <input
                                    type="file"
                                    id="partner-logo-upload"
                                    accept="image/*"
                                    onChange={handlePartnerFileChange}
                                    hidden
                                />
                                <label htmlFor="partner-logo-upload" className="upload-trigger">
                                    {newPartnerForm.logoPreview ? (
                                        <img src={newPartnerForm.logoPreview} alt="Preview" className="logo-preview" />
                                    ) : (
                                        <div className="upload-placeholder">
                                            <PlusCircle size={24} />
                                            <span>Rasm yuklash</span>
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="cancel" onClick={() => setShowPartnerModal(false)}>Bekor qilish</button>
                            <button className="confirm" onClick={handleAddPartner}>Qo'shish</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
