import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ModeSelectionPage from './pages/ModeSelectionPage';
import SubjectSelectionPage from './pages/SubjectSelectionPage';
import SemesterSelectionPage from './pages/SemesterSelectionPage';
import GeneratorPage from './pages/GeneratorPage';
import ResultsPage from './pages/ResultsPage';
import ProfilePage from './pages/ProfilePage';
import LandingPage from './pages/LandingPage';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import ChatWidget from './components/ChatWidget';
import { AppProvider, useApp } from './utils/AppContext';

import Navbar from './components/Navbar';
import FacultiesPage from './pages/FacultiesPage';
import DirectionsPage from './pages/DirectionsPage';
import PlanDetailPage from './pages/PlanDetailPage';


// Protected Route for Regular Users
const ProtectedRoute = ({ children }) => {
    const { state } = useApp();
    if (!state.user) {
        return <Navigate to="/login" replace />;
    }
    if (state.user.role === 'super_admin') {
        return <Navigate to="/super-admin" replace />;
    }
    return (
        <div className="app-layout">
            <Navbar />
            <main className="content-area">
                {children}
            </main>
            <ChatWidget />
        </div>
    );
};

// Protected Route for Super Admin
const AdminRoute = ({ children }) => {
    const { state } = useApp();
    if (!state.user || state.user.role !== 'super_admin') {
        return <Navigate to="/login" replace />;
    }
    return children;
};

// Initial Route Logic
const InitialRoute = () => {
    const { state } = useApp();
    if (state.user) {
        if (state.user.role === 'super_admin') return <Navigate to="/super-admin" replace />;
        return <Navigate to="/mode" replace />;
    }
    return <LandingPage />;
};

function App() {
    return (
        <AppProvider>
            <Routes>
                <Route path="/" element={<InitialRoute />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Super Admin Routes */}
                <Route path="/super-admin/*" element={<AdminRoute><SuperAdminDashboard /></AdminRoute>} />

                {/* Protected User Routes */}
                <Route path="/mode" element={<ProtectedRoute><ModeSelectionPage /></ProtectedRoute>} />
                <Route path="/faculties" element={<ProtectedRoute><FacultiesPage /></ProtectedRoute>} />
                <Route path="/faculties/:facultyId/directions" element={<ProtectedRoute><DirectionsPage /></ProtectedRoute>} />
                <Route path="/directions/:directionId/plan" element={<ProtectedRoute><PlanDetailPage /></ProtectedRoute>} />
                <Route path="/subjects" element={<ProtectedRoute><SubjectSelectionPage /></ProtectedRoute>} />
                <Route path="/semesters" element={<ProtectedRoute><SemesterSelectionPage /></ProtectedRoute>} />
                <Route path="/generate" element={<ProtectedRoute><GeneratorPage /></ProtectedRoute>} />
                <Route path="/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AppProvider>
    );
}

export default App;
