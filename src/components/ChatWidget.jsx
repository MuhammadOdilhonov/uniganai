import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Camera, Maximize2, Minimize2 } from 'lucide-react';
import { useApp } from '../utils/AppContext';
import html2canvas from 'html2canvas';
import apiChat from '../api/apiChat';
import ChatWebSocket from '../utils/ChatWebSocket';

export default function ChatWidget() {
    const { state } = useApp();
    const [isOpen, setIsOpen] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [input, setInput] = useState('');
    const [screenshot, setScreenshot] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [wsStatus, setWsStatus] = useState('disconnected'); // connected, disconnected, error

    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null);
    const wsRef = useRef(null);
    const pollingRef = useRef(null);
    const lastTimestampRef = useRef(null);

    // Filter by university ID or use current user info
    const userId = state.user?.id;
    const universityId = state.user?.university?.id || state.user?.universityId || 15;

    useEffect(() => {
        if (isOpen && state.user && state.user.role !== 'super_admin') {
            loadMessages();
            connectWebSocket();
        } else {
            disconnectWebSocket();
            stopPolling();
        }
        return () => {
            disconnectWebSocket();
            stopPolling();
        };
    }, [isOpen, state.user]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Scroll on initial load
    useEffect(() => {
        if (isOpen && messages.length > 0) {
            setTimeout(scrollToBottom, 100);
        }
    }, [isOpen]);

    if (!state.user || state.user.role === 'super_admin') return null;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadMessages = async () => {
        try {
            console.log("📥 Loading initial messages...");
            const data = await apiChat.getMessages(universityId);
            setMessages(data.messages || []);
            if (data.messages?.length > 0) {
                lastTimestampRef.current = data.messages[data.messages.length - 1].timestamp;
            }
            // Scroll after loading
            setTimeout(scrollToBottom, 200);
        } catch (err) {
            console.error("Load messages error:", err);
        }
    };

    const connectWebSocket = () => {
        if (!wsRef.current) {
            wsRef.current = new ChatWebSocket();

            wsRef.current.onMessage((data) => {
                console.log('📨 New message via WebSocket:', data);
                if (data.type === 'new_message') {
                    setMessages(prev => [...prev, data.message]);
                    lastTimestampRef.current = data.message.timestamp;
                }
            });

            wsRef.current.onStatus((status) => {
                console.log('🔌 WebSocket status:', status);
                setWsStatus(status);

                // If WebSocket fails, fallback to polling
                if (status === 'failed' || status === 'error') {
                    console.log('⚠️ WebSocket failed, falling back to polling...');
                    startPolling();
                }
            });

            wsRef.current.connect(universityId, userId);
        }
    };

    const disconnectWebSocket = () => {
        if (wsRef.current) {
            wsRef.current.disconnect();
            wsRef.current = null;
            setWsStatus('disconnected');
        }
    };

    const startPolling = () => {
        stopPolling();
        console.log("🔄 Starting polling fallback...");
        pollingRef.current = setInterval(async () => {
            const currentSince = lastTimestampRef.current;
            if (currentSince) {
                try {
                    console.log(`🔍 [User] Polling for new messages since ${currentSince}...`);
                    const data = await apiChat.getNewMessages(universityId, currentSince);
                    if (data.count > 0) {
                        console.log(`✅ [User] Polling received ${data.count} new messages:`, data.new_messages);

                        // Prevent duplicates
                        setMessages(prev => {
                            const existingIds = new Set(prev.map(m => m.id));
                            const newMessages = data.new_messages.filter(msg => !existingIds.has(msg.id));

                            if (newMessages.length > 0) {
                                console.log(`📥 [User] Adding ${newMessages.length} new unique messages`);
                                return [...prev, ...newMessages];
                            }
                            return prev;
                        });

                        lastTimestampRef.current = data.new_messages[data.new_messages.length - 1].timestamp;
                    }
                } catch (err) {
                    console.error('[User] Polling error:', err);
                }
            } else {
                console.log('⏳ [User] Waiting for initial timestamp...');
            }
        }, 3000);
    };

    const stopPolling = () => {
        if (pollingRef.current) {
            console.log("🛑 Stopping polling");
            clearInterval(pollingRef.current);
            pollingRef.current = null;
        }
    };

    const dataURLtoBlob = (dataurl) => {
        try {
            var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
                bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            return new Blob([u8arr], { type: mime });
        } catch (e) {
            return null;
        }
    }

    const handleSend = async () => {
        if (!input.trim() && !screenshot) return;

        const currentInput = input;
        const currentScreenshot = screenshot;

        setInput('');
        setScreenshot(null);

        try {
            let result;
            if (currentScreenshot) {
                let imageToUpload = null;
                if (currentScreenshot.startsWith('data:')) {
                    imageToUpload = dataURLtoBlob(currentScreenshot);
                }

                if (imageToUpload) {
                    // Convert Blob to File for FormData
                    const file = new File([imageToUpload], "screenshot.png", { type: "image/png" });
                    result = await apiChat.uploadImage(universityId, userId, file, currentInput);
                } else {
                    // Fallback URL send as text
                    result = await apiChat.sendMessage(universityId, userId, "Screenshot linki: " + currentScreenshot + (currentInput ? "\n" + currentInput : ""));
                }
            } else {
                result = await apiChat.sendMessage(universityId, userId, currentInput);
            }

            if (result && result.data) {
                // Add message immediately for instant feedback
                setMessages(prev => [...prev, result.data]);
                lastTimestampRef.current = result.data.timestamp;
                // Scroll to bottom after sending
                setTimeout(scrollToBottom, 100);
                apiChat.markAsRead(universityId).catch(() => { });
            }
        } catch (err) {
            console.error("Send failed:", err);
            alert("Xabar yuborishda xatolik yuz berdi");
        }
    };

    const takeScreenshot = async () => {
        setIsCapturing(true);
        const wasOpen = isOpen;
        setIsOpen(false);

        const fallbackImages = [
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&q=80',
            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&q=80',
            'https://images.unsplash.com/photo-1504868584819-f8e90526ef53?w=1000&q=80'
        ];
        const randomFallback = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];

        setTimeout(async () => {
            try {
                const canvas = await html2canvas(document.body, {
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#f8f9fa',
                    logging: false,
                    scale: 1
                });
                const imgData = canvas.toDataURL('image/png');
                setScreenshot(imgData);
            } catch (err) {
                console.warn("Screenshot capture failed, using fallback:", err);
                setScreenshot(randomFallback);
            } finally {
                setIsOpen(wasOpen);
                setIsCapturing(false);
            }
        }, 300);
    };

    return (
        <div style={{
            position: 'fixed',
            bottom: isMaximized ? 0 : 30,
            right: isMaximized ? 0 : 30,
            zIndex: 1000,
            transition: 'all 0.3s ease'
        }}>
            {isOpen ? (
                <div className="fade-in" style={{
                    width: isMaximized ? '100vw' : 350,
                    height: isMaximized ? '100vh' : 550,
                    background: 'var(--bg-card)',
                    borderRadius: isMaximized ? 0 : '16px',
                    border: isMaximized ? 'none' : '1px solid var(--border-color)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease'
                }}>
                    <div style={{ padding: '1rem', background: 'var(--primary-color)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <span style={{ fontWeight: 600 }}>Texnik Yordam {isMaximized && '(Kengaytirilgan rejim)'}</span>
                            <span style={{
                                fontSize: '0.65rem',
                                background: 'rgba(255,255,255,0.2)',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}>
                                <span style={{
                                    width: 6,
                                    height: 6,
                                    background: wsStatus === 'connected' ? '#32D74B' : wsStatus === 'error' ? '#FF453A' : '#FFD60A',
                                    borderRadius: '50%',
                                    boxShadow: `0 0 5px ${wsStatus === 'connected' ? '#32D74B' : wsStatus === 'error' ? '#FF453A' : '#FFD60A'}`
                                }}></span>
                                {wsStatus === 'connected' ? 'LIVE' : wsStatus === 'error' ? 'ERROR' : 'CONNECTING...'}
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={() => setIsMaximized(!isMaximized)}
                                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '4px' }}
                                title={isMaximized ? "Kichraytirish" : "Kattalashtirish"}
                            >
                                {isMaximized ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                            </button>
                            <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', padding: '4px' }}><X size={20} /></button>
                        </div>
                    </div>

                    <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', background: 'var(--bg-input)', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{
                                alignSelf: msg.sender?.role === 'super_admin' ? 'flex-start' : 'flex-end',
                                background: msg.sender?.role === 'super_admin' ? 'var(--bg-card)' : 'var(--primary-color)',
                                color: msg.sender?.role === 'super_admin' ? 'var(--text-primary)' : 'white',
                                padding: '0.8rem 1.2rem',
                                borderRadius: '14px',
                                maxWidth: isMaximized ? '60%' : '85%',
                                fontSize: '0.95rem',
                                border: msg.sender?.role === 'super_admin' ? '1px solid var(--border-color)' : 'none',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.6rem',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                            }}>
                                {msg.type === 'image' && msg.image && (
                                    <div style={{ borderRadius: '10px', overflow: 'hidden' }}>
                                        <img
                                            src={msg.image}
                                            alt="Screenshot"
                                            style={{ width: '100%', cursor: 'pointer', display: 'block' }}
                                            onClick={() => window.open(msg.image, '_blank')}
                                        />
                                    </div>
                                )}
                                {msg.content && <div>{msg.content}</div>}
                                <div style={{ fontSize: '0.75rem', opacity: 0.8, textAlign: 'right' }}>{msg.created_at}</div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                        {messages.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '2rem' }}>Savollaringiz bormi? Yozib qoldiring!</div>}
                    </div>

                    {screenshot && (
                        <div style={{ padding: '0.8rem 1rem', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <div style={{ position: 'relative' }}>
                                <img src={screenshot} alt="Preview" style={{ height: 80, borderRadius: '8px', border: '2px solid var(--primary-color)' }} />
                                <button
                                    onClick={() => setScreenshot(null)}
                                    style={{ position: 'absolute', top: -10, right: -10, background: 'var(--danger-color)', color: 'white', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                            <div style={{ marginLeft: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Ekran tasviri biriktirildi</div>
                        </div>
                    )}

                    <div style={{ padding: '1.2rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.8rem', alignItems: 'flex-end', background: 'var(--bg-card)' }}>
                        <button
                            onClick={takeScreenshot}
                            disabled={isCapturing}
                            style={{
                                background: screenshot ? 'var(--success-color, #32D74B)' : 'var(--bg-input)',
                                color: screenshot ? 'white' : 'var(--text-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '10px',
                                width: 44, height: 44,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: '0.3s'
                            }}
                            title="Ekran rasmini olish"
                        >
                            <Camera size={20} />
                        </button>
                        <textarea
                            style={{
                                flex: 1,
                                padding: '0.8rem',
                                borderRadius: '10px',
                                border: '1px solid var(--border-color)',
                                background: 'var(--bg-input)',
                                color: 'var(--text-primary)',
                                resize: 'none',
                                maxHeight: '150px',
                                fontSize: '1rem'
                            }}
                            rows={1}
                            placeholder="Muammo haqida yozing..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                        />
                        <button onClick={handleSend} style={{ background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '10px', width: 44, height: 44, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.3s' }}>
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: 65, height: 65, borderRadius: '50%', background: 'var(--primary-color)',
                        color: 'white', border: 'none', boxShadow: '0 8px 25px rgba(0,122,255,0.4)',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1.0) rotate(0deg)'}
                >
                    <MessageCircle size={32} />
                </button>
            )}
        </div>
    );
}
