import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../utils/AppContext';
import {
    BrainCircuit, User, LogOut, Sun, Moon,
    LayoutDashboard, Settings, HelpCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
    const { state, theme, toggleTheme, logout, runTour } = useApp();
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        if (window.confirm('Haqiqatan ham chiqmoqchimisiz?')) {
            logout();
            navigate('/');
        }
    };

    return (
        <nav className="navbar-main">
            <div className="nav-container">
                <div className="nav-left">
                    <div className="brand" onClick={() => navigate('/mode')}>
                        <BrainCircuit color="var(--primary-color)" size={32} />
                        <span>UniGen<span className="ai-hl">AI</span></span>
                    </div>

                </div>

                <div className="nav-right">
                    <button id="theme-toggle" className="icon-btn theme-toggle" onClick={toggleTheme} title="Mavzuni o'zgartirish">
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    <button className="icon-btn help-trigger" onClick={() => runTour(location.pathname)} title="Sahifa bo'yicha yordam">
                        <HelpCircle size={20} />
                    </button>

                    <div className="user-profile-dropdown">
                        <div className="user-info" onClick={() => navigate('/profile')}>
                            <div className="avatar">
                                <User size={20} />
                            </div>
                            <span className="username">{state.user?.name || 'Admin'}</span>
                        </div>

                        <div className="dropdown-menu">
                            <button onClick={() => navigate('/profile')}>
                                <User size={16} /> Profil
                            </button>
                            <button onClick={() => navigate('/settings')}>
                                <Settings size={16} /> Sozlamalar
                            </button>
                            <button onClick={() => navigate('/help')}>
                                <HelpCircle size={16} /> Yordam
                            </button>
                            <div className="divider"></div>
                            <button className="logout-btn" onClick={handleLogout}>
                                <LogOut size={16} /> Chiqish
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
