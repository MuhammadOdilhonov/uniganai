import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../utils/AppContext';
import { apiGeneration } from '../api/apiGeneration';
import { apiSubject } from '../api/apiSubject';
import { ArrowLeft, Settings, Play, X, HelpCircle, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GeneratorPage() {
    const { state, updateState } = useApp();
    const navigate = useNavigate();
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [config, setConfig] = useState({
        lecture: 40,
        practical: 20,
        lab: 0,
        additional_requirements: ''
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [existingConfig, setExistingConfig] = useState(null);

    useEffect(() => {
        if (!state.selectedSubject?.id || !state.selectedSemester) {
            navigate('/semesters');
            return;
        }

        // Use passed config if available from PlanDetailPage
        if (state.lessonConfig) {
            setConfig({
                lecture: state.lessonConfig.lecture || 40,
                practical: state.lessonConfig.practical || 20,
                lab: state.lessonConfig.lab || 0,
                additional_requirements: state.lessonConfig.additional_requirements || ''
            });
        }

        fetchExistingConfig();
    }, []);

    const fetchExistingConfig = async () => {
        try {
            const data = await apiGeneration.getConfig(state.selectedSubject.id, state.selectedSemester);
            if (data.config) {
                setExistingConfig(data.config);
                setConfig({
                    lecture: data.config.lecture_hours,
                    practical: data.config.practical_hours,
                    lab: data.config.lab_hours,
                    additional_requirements: data.config.additional_requirements || ''
                });
            }
        } catch (err) {
            console.log('No existing config found');
        }
    };

    const handleStartFlow = () => {
        setShowConfigModal(true);
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setIsGenerating(true);
        try {
            let subjectId = state.selectedSubject.id;

            // If it's a temporary subject from PlanDetailPage, create it in DB first
            if (subjectId.toString().startsWith('temp_')) {
                const subjectData = {
                    name: state.selectedSubject.name,
                    category: state.selectedSubject.category || 'Umumiy',
                    study_mode: state.selectedSubject.study_mode || 'Kunduzgi',
                    semesters: [state.selectedSemester]
                };
                const createdSubject = await apiSubject.createSubject(subjectData);
                subjectId = createdSubject.id;

                // Update state with real ID
                updateState('selectedSubject', createdSubject);
            }

            const payload = {
                subject_id: subjectId,
                semester: state.selectedSemester,
                lecture_hours: config.lecture,
                practical_hours: config.practical,
                lab_hours: config.lab,
                additional_requirements: config.additional_requirements
            };

            const configResponse = await apiGeneration.createConfig(payload);
            const configId = configResponse.config.id;

            await apiGeneration.generateTopics(configId);

            updateState('activeConfig', configResponse.config);

            setTimeout(() => {
                navigate('/results');
            }, 500);

        } catch (err) {
            console.error('Generation failed:', err);
            alert('Generatsiya jarayonida xato yuz berdi');
            setIsGenerating(false);
        }
    };

    const totalHours = config.lecture + config.practical + config.lab;
    const totalTopics = Math.floor(totalHours / 2);

    return (
        <div className="generator-page-new">
            <div className="container">
                <div className="header-top-nav">
                    <button className="back-link" onClick={() => navigate('/semesters')}>
                        <ArrowLeft size={18} /> Ortga
                    </button>
                </div>

                <motion.div
                    className="generator-content-area"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {!existingConfig ? (
                        <div className="subject-detail-card info-card">
                            <div className="icon-main">
                                <Settings size={32} />
                            </div>
                            <h1>{state.selectedSubject?.name}</h1>
                            <div className="pills-row">
                                <span className="pill">{state.educationMode}</span>
                                <span className="pill">{state.selectedSemester}-Semestr</span>
                            </div>
                            <p className="description">
                                Ushbu fan uchun hali o'quv rejasi shakllantirilmagan. Parametrlarni belgilash orqali AI yordamida mavzularni yarating.
                            </p>
                            <button id="generate-btn" className="btn-create-process action-btn" onClick={handleStartFlow}>
                                <Play size={20} fill="currentColor" /> Dars Jarayonlarini Yaratish
                            </button>
                        </div>
                    ) : (
                        <div className="config-dashboard-card">
                            <div className="card-header">
                                <div className="subject-info">
                                    <div className="category-badge">{existingConfig.subject?.category || 'Umumiy'}</div>
                                    <h2>{existingConfig.subject?.name}</h2>
                                    <p>{existingConfig.subject?.study_mode} • {existingConfig.semester}-Semestr</p>
                                </div>
                                <button className="edit-params-btn" onClick={handleStartFlow} title="Parametrlarni o'zgartirish">
                                    <Settings size={18} /> Parametrlarni tahrirlash
                                </button>
                            </div>

                            <div className="stats-grid">
                                <div className="stat-item">
                                    <div className="stat-label">Ma'ruza</div>
                                    <div className="stat-value">{existingConfig.lecture_hours} <span>soat</span></div>
                                    <div className="stat-sub">{Math.floor(existingConfig.lecture_hours / 2)} mavzu</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-label">Amaliy</div>
                                    <div className="stat-value">{existingConfig.practical_hours} <span>soat</span></div>
                                    <div className="stat-sub">{Math.floor(existingConfig.practical_hours / 2)} mavzu</div>
                                </div>
                                <div className="stat-item">
                                    <div className="stat-label">Laboratoriya</div>
                                    <div className="stat-value">{existingConfig.lab_hours} <span>soat</span></div>
                                    <div className="stat-sub">{Math.floor(existingConfig.lab_hours / 2)} mavzu</div>
                                </div>
                                <div className="stat-item highlight" id="total-hours">
                                    <div className="stat-label">Jami Soatlar</div>
                                    <div className="stat-value">{existingConfig.total_hours}</div>
                                    <div className="stat-sub">{Math.floor(existingConfig.total_hours / 2)} jami mavzu</div>
                                </div>
                            </div>

                            {existingConfig.additional_requirements && (
                                <div className="requirements-preview">
                                    <strong>Qo'shimcha talablar:</strong>
                                    <p>{existingConfig.additional_requirements}</p>
                                </div>
                            )}

                            <div className="card-footer">
                                <div className="status-badge" data-generated={existingConfig.is_generated}>
                                    {existingConfig.is_generated ? (
                                        <><CheckCircle2 size={16} /> Mavzular generatsiya qilingan</>
                                    ) : (
                                        <><HelpCircle size={16} /> Mavzular hali yaratilmagan</>
                                    )}
                                </div>
                                <button id="generate-btn" className="btn-main-action action-btn" onClick={handleGenerate}>
                                    {existingConfig.is_generated ? (
                                        <><Sparkles size={20} /> Mavzularni Ko'rish / Qayta Generatsiya</>
                                    ) : (
                                        <><Sparkles size={20} /> AI Generatsiyani Boshlash</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Hours Distribution Modal */}
            <AnimatePresence>
                {showConfigModal && (
                    <div className="modal-overlay-new" onClick={() => !isGenerating && setShowConfigModal(false)}>
                        <motion.div
                            className="modal-content-config"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h2>Soatlar Taqsimoti</h2>
                                <div className="header-icons">
                                    <HelpCircle size={18} className="info-icon" />
                                    <button className="close-btn" onClick={() => setShowConfigModal(false)} disabled={isGenerating}>
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <p className="modal-subtext">
                                Mavzular soni soatlar asosida (1 mavzu = 2 soat) avtomatik hisoblanadi.
                            </p>

                            <form id="generator-config" onSubmit={handleGenerate}>
                                <div className="form-group-row">
                                    <div className="label-area">
                                        <label>Ma'ruza (soat)</label>
                                        <span className="mavzu-count">{Math.floor(config.lecture / 2)} mavzu</span>
                                    </div>
                                    <input
                                        type="number"
                                        value={config.lecture}
                                        onChange={e => setConfig({ ...config, lecture: parseInt(e.target.value) || 0 })}
                                    />
                                </div>

                                <div className="form-group-row">
                                    <div className="label-area">
                                        <label>Amaliy (soat)</label>
                                        <span className="mavzu-count">{Math.floor(config.practical / 2)} mavzu</span>
                                    </div>
                                    <input
                                        type="number"
                                        value={config.practical}
                                        onChange={e => setConfig({ ...config, practical: parseInt(e.target.value) || 0 })}
                                    />
                                </div>

                                <div className="form-group-row">
                                    <div className="label-area">
                                        <label>Laboratoriya (soat)</label>
                                        <span className="mavzu-count">{Math.floor(config.lab / 2)} mavzu</span>
                                    </div>
                                    <input
                                        type="number"
                                        value={config.lab}
                                        onChange={e => setConfig({ ...config, lab: parseInt(e.target.value) || 0 })}
                                    />
                                </div>

                                <div className="summary-info">
                                    <div>Jami soatlar: {totalHours}</div>
                                    <div>Mavzular soni: {totalTopics} (1 mavzu = 2 soat)</div>
                                </div>

                                <div className="form-group input-group">
                                    <label>Qo'shimcha Talablar (Ixtiyoriy)</label>
                                    <textarea
                                        placeholder="Misol: Mavzular amaliy mashg'ulotlarga ko'proq yo'naltirilsin..."
                                        value={config.additional_requirements}
                                        onChange={e => setConfig({ ...config, additional_requirements: e.target.value })}
                                    />
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn-cancel" onClick={() => setShowConfigModal(false)} disabled={isGenerating}>
                                        Bekor Qilish
                                    </button>
                                    <button type="submit" className="btn-generate" disabled={isGenerating}>
                                        {isGenerating ? (
                                            <><Loader2 className="spin" size={18} /> Generatsiya qilinmoqda...</>
                                        ) : (
                                            <><Sparkles size={18} /> Generatsiya Boshlash</>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
