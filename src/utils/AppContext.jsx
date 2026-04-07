import React, { createContext, useContext, useState, useEffect } from 'react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { tourSteps } from './tourSteps';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [state, setState] = useState({
        user: JSON.parse(localStorage.getItem('user')) || null, // { name, role: 'admin' | 'super_admin', universityId }
        educationMode: null,
        selectedSubject: null,
        selectedSemester: null,
        lessonConfig: {
            lecture: 40,
            practical: 20,
            lab: 0
        },
        generatedPlan: null,
        customSubjects: [],

        // Fake Database for Super Admin
        universities: [
            {
                id: 'tatu',
                name: 'Toshkent Axborot Texnologiyalari Universiteti',
                username: 'admin_rtu',
                password: '1234',
                logo: 'https://upload.wikimedia.org/wikipedia/uz/thumb/2/2e/Toshkent_axborot_texnologiyalari_universiteti_logotipi.png/200px-Toshkent_axborot_texnologiyalari_universiteti_logotipi.png',
                allowedModes: ['daytime', 'evening'],
                stats: { createdPlans: 45, satisfaction: 4.8 }
            },
            {
                id: 'renessans',
                name: "Renessans Ta'lim Universiteti",
                username: 'admin_renessans',
                password: '1234',
                logo: 'https://www.renessans-edu.uz/front/foto/logo.svg', // Fallback or direct
                allowedModes: ['daytime'],
                stats: { createdPlans: 12, satisfaction: 4.5 }
            },
            {
                id: 'profi',
                name: 'ProFi University',
                username: 'admin_profi',
                password: '1234',
                logo: 'https://profiuniversity.uz/frontend/assets/images/logo-dark.svg',
                allowedModes: ['daytime', 'part_time'],
                stats: { createdPlans: 30, satisfaction: 4.9 }
            },
            {
                id: 'jahon',
                name: "O'zbekiston Davlat Jahon Tillari Universiteti",
                username: 'admin_jahon',
                password: '1234',
                logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/UzSWLU_Logo.png/600px-UzSWLU_Logo.png',
                allowedModes: ['daytime', 'evening'],
                stats: { createdPlans: 67, satisfaction: 4.7 }
            },
            {
                id: 'emu',
                name: 'Economics and Management University',
                username: 'admin_emu',
                password: '1234',
                logo: 'https://emuni.uz/wp-content/uploads/2022/05/emu-logo-1.png',
                allowedModes: ['daytime'],
                stats: { createdPlans: 8, satisfaction: 4.2 }
            },
            {
                id: 'tashmi',
                name: 'Toshkent Tibbiyot Akademiyati',
                username: 'admin_tashmi',
                password: '1234',
                logo: 'https://tma.uz/wp-content/uploads/2018/06/Logo-TMI.png',
                allowedModes: ['daytime', 'evening', 'part_time'],
                stats: { createdPlans: 120, satisfaction: 4.9 }
            },
        ],
        chats: [
            { id: 1, userId: 'admin_tatu', userName: 'TATU Admin', messages: [{ sender: 'user', text: 'Salom, tizimda muammo bor.', time: '10:00' }, { sender: 'admin', text: 'Salom, qanday muammo?', time: '10:05' }] },
            { id: 2, userId: 'admin_renessans', userName: 'Renessans Admin', messages: [{ sender: 'user', text: 'Tarifni qanday yangilayman?', time: '11:00' }] }
        ],
        partners: [
            { id: 1, name: 'TATU', logo: 'https://upload.wikimedia.org/wikipedia/uz/thumb/2/2e/Toshkent_axborot_texnologiyalari_universiteti_logotipi.png/200px-Toshkent_axborot_texnologiyalari_universiteti_logotipi.png' },
            { id: 2, name: 'Renessans', logo: 'https://rtsu.uz/assets/images/logo/logo.png' },
            { id: 3, name: 'Tashmi', logo: 'https://tma.uz/wp-content/uploads/2018/06/Logo-TMI.png' }
        ]
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const login = (userData, accessToken, refreshToken) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        setState(prev => ({ ...prev, user: userData }));
    };

    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setState(prev => ({ ...prev, user: null }));
    };

    const updateState = (key, value) => {
        setState(prev => ({ ...prev, [key]: value }));
    };

    const runTour = (routeKey) => {
        const steps = tourSteps[routeKey];
        if (!steps) return;

        const driverObj = driver({
            showProgress: true,
            steps: steps,
            nextBtnText: 'Keyingi',
            prevBtnText: 'Oldingi',
            doneBtnText: 'Tushundim',
            progressText: '{{current}} dan {{total}}',
        });

        driverObj.drive();
    };

    const addCustomSubject = (subject) => {
        setState(prev => ({
            ...prev,
            customSubjects: [...prev.customSubjects, subject]
        }));
    };

    const addUniversity = (uni) => {
        setState(prev => ({
            ...prev,
            universities: [...prev.universities, uni]
        }));
    };

    const addPartner = (partner) => {
        setState(prev => ({
            ...prev,
            partners: [...prev.partners, partner]
        }));
    };

    const sendMessage = (chatId, text, sender, image = null) => {
        setState(prev => {
            const newChats = prev.chats.map(chat => {
                if (chat.id === chatId) {
                    return {
                        ...chat,
                        messages: [...chat.messages, {
                            sender,
                            text,
                            image,
                            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }]
                    };
                }
                return chat;
            });
            return { ...prev, chats: newChats };
        });
    };

    return (
        <AppContext.Provider value={{
            state,
            updateState,
            theme,
            toggleTheme,
            login,
            logout,
            addCustomSubject,
            addUniversity,
            addPartner,
            sendMessage,
            runTour
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);

