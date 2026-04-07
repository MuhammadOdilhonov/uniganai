import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Cpu, Check, Loader2, Download, FileText, MoreHorizontal, Trash2, AlertTriangle, FileDown, X, Key, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiGeneration } from '../api/apiGeneration';
import { useApp } from '../utils/AppContext';
import { apiCurriculum } from '../api/apiCurriculum';
import apiService from '../api/apiService';

export default function PlanDetailPage() {
    const navigate = useNavigate();
    const { state, updateState } = useApp();
    const { directionId } = useParams();
    const [direction, setDirection] = useState(null);
    const [faculty, setFaculty] = useState(null);
    const [plan, setPlan] = useState(null);
    const [subjectsBySemester, setSubjectsBySemester] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSemester, setCurrentSemester] = useState(1);
    const [subjectForm, setSubjectForm] = useState({
        name: '',
        code: '',
        type: 'Majburiy',
        totalCredits: 4,
        lecture: 0,
        practice: 0,
        seminar: 0,
        lab: 0,
        enterprise: 0,
        language: 'uz', // Changed from languages array to single string
        prompt: ''
    });

    const handleNumberChange = (field, value) => {
        if (value === '') {
            setSubjectForm(prev => ({ ...prev, [field]: '' }));
            return;
        }
        const num = parseFloat(value);
        if (!isNaN(num) && num >= 0) {
            setSubjectForm(prev => ({ ...prev, [field]: num }));
        }
    };

    const setLanguage = (lang) => {
        setSubjectForm(prev => ({ ...prev, language: lang }));
    };

    const [isGenerating, setIsGenerating] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);
    const [isBatchGenerating, setIsBatchGenerating] = useState(false);
    const [batchStatus, setBatchStatus] = useState({ text: '0/0', total: 0, generated: 0 });
    const [collectedSubjects, setCollectedSubjects] = useState([]);
    const [currentBatchId, setCurrentBatchId] = useState(null);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [bulkStatusData, setBulkStatusData] = useState(null);


    // Delete Modal State
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        type: null, // 'subject' or 'direction'
        id: null,
        name: ''
    });

    // Export Modal State
    const [exportModal, setExportModal] = useState({
        isOpen: false,
        subjectId: null,
        subjectName: ''
    });

    useEffect(() => {
        const handleClick = () => setActiveMenu(null);
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const detailRes = await apiCurriculum.getDirectionDetails(directionId);
            setDirection(detailRes.direction);
            setFaculty(detailRes.direction.faculty);

            let planRes;
            try {
                planRes = await apiCurriculum.getCurriculumPlan(directionId);
            } catch (err) {
                if (err.response?.status === 404 || !err.response) {
                    planRes = await apiCurriculum.createCurriculumPlan(directionId, "2024-2025");
                } else {
                    throw err;
                }
            }
            setPlan(planRes.plan);
            // New API structure: subjects_by_semester is an object where each key is semester number
            // and value is { semester_year: "2026-2027", subjects: [...] }
            setSubjectsBySemester(planRes.subjects_by_semester || {});
        } catch (error) {
            console.error('Error fetching plan data:', error);
        } finally {
            setIsLoading(false);
        }
    }, [directionId]);

    useEffect(() => {
        fetchData();
        loadCollectionStatus();
        loadBatchId();
    }, [fetchData]);

    // Load batch_id from localStorage
    const loadBatchId = () => {
        const savedBatchId = localStorage.getItem(`batch_id_${directionId}`);
        if (savedBatchId) {
            setCurrentBatchId(savedBatchId);
        }
    };

    // Save batch_id to localStorage
    const saveBatchId = (batchId) => {
        localStorage.setItem(`batch_id_${directionId}`, batchId);
        setCurrentBatchId(batchId);
    };

    // Clear batch_id from localStorage
    const clearBatchId = () => {
        localStorage.removeItem(`batch_id_${directionId}`);
        setCurrentBatchId(null);
    };

    // Load collection status
    const loadCollectionStatus = async () => {
        try {
            const status = await apiGeneration.getCollectionStatus(directionId);
            const totalCollected = status.collected_subjects || 0;
            setBatchStatus({
                text: `${totalCollected}`,
                total: totalCollected,
                generated: 0
            });

            // Extract all subject IDs from collection
            const allSubjects = [];
            Object.values(status.subjects_by_semester || {}).forEach(semData => {
                if (semData.subjects) {
                    allSubjects.push(...semData.subjects);
                }
            });
            setCollectedSubjects(allSubjects);
        } catch (error) {
            console.warn('Collection status load failed:', error);
        }
    };

    const getIndependentStudy = () => {
        // totalCredits is in credits, inputs are in hours
        const { totalCredits, lecture, practice, seminar, lab, enterprise } = subjectForm;
        const totalHours = (parseFloat(totalCredits) || 0) * 30;
        const usedHours = (parseFloat(lecture) || 0) + (parseFloat(practice) || 0) + (parseFloat(seminar) || 0) + (parseFloat(lab) || 0) + (parseFloat(enterprise) || 0);
        return (totalHours - usedHours).toFixed(1);
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            const payload = {
                semester: currentSemester,
                subject_name: subjectForm.name,
                subject_code: subjectForm.code,
                subject_type: subjectForm.type.toLowerCase(),
                credits: subjectForm.totalCredits,
                generation_language: subjectForm.language,
                lecture_hours: subjectForm.lecture || 0,
                practical_hours: subjectForm.practice || 0,
                seminar_hours: subjectForm.seminar || 0,
                lab_hours: subjectForm.lab || 0,
                independent_study_hours: parseFloat(getIndependentStudy()) || 0,
                additional_requirements: subjectForm.prompt || "Oliy talim yo'lanishida qilib ber aralashib ketmasin."
            };

            const response = await apiGeneration.generateSubject(directionId, payload);

            navigate('/results', {
                state: {
                    subjectId: response.subject_id,
                    directionId: directionId,
                    semester: currentSemester
                }
            });

        } catch (error) {
            console.error('Generation failed:', error);
            alert(error.error || 'Xatolik yuz berdi');
        } finally {
            setIsGenerating(false);
        }
    };

    // Yig'ish (Add to Collection)
    const handleAddToCollection = async () => {
        if (!subjectForm.name) return;
        setIsGenerating(true);
        try {
            const subjectData = {
                semester: currentSemester,
                name: subjectForm.name,
                credits: subjectForm.totalCredits,
                lecture_hours: subjectForm.lecture || 0,
                practical_hours: subjectForm.practice || 0,
                lab_hours: subjectForm.lab || 0,
                seminar_hours: subjectForm.seminar || 0,
                subject_code: subjectForm.code,
                generation_language: subjectForm.language,
                additional_requirements: subjectForm.prompt || "Oliy talim yo'lanishida qilib ber"
            };

            await apiGeneration.bulkCollect(directionId, [subjectData]);
            await loadCollectionStatus();
            handleCloseModal();
            alert('Fan muvaffaqiyatli yig\'ildi!');
        } catch (error) {
            console.error('Collection failed:', error);
            alert(error.error || error.message || 'Yig\'ishda xatolik yuz berdi');
        } finally {
            setIsGenerating(false);
        }
    };

    // Ommaviy Generatsiya boshlash
    const handleBatchGenerate = async () => {
        if (collectedSubjects.length === 0) {
            alert('Yig\'ilgan fanlar yo\'q!');
            return;
        }

        setIsBatchGenerating(true);
        try {
            const subjectIds = collectedSubjects.map(s => s.id);
            const response = await apiGeneration.bulkGenerate(directionId, subjectIds);

            // Save batch_id
            saveBatchId(response.batch_id);

            // Start polling
            setShowStatusModal(true);
            pollBatchStatus(response.batch_id);
        } catch (error) {
            console.error('Batch generation failed:', error);
            alert(error.error || error.message || 'Generatsiya boshlashda xatolik');
            setIsBatchGenerating(false);
        }
    };

    // Poll batch status
    const pollBatchStatus = async (batchId) => {
        try {
            const status = await apiGeneration.getBulkStatus(directionId, batchId);
            setBulkStatusData(status);

            // Check if completed
            if (status.status === 'completed' || status.completed >= status.total) {
                setIsBatchGenerating(false);
                clearBatchId();
                await fetchData();
                await loadCollectionStatus();
            } else {
                // Continue polling with random interval
                const randomDelay = (Math.floor(Math.random() * 3) + 3) * 1000; // 3-5 seconds
                setTimeout(() => pollBatchStatus(batchId), randomDelay);
            }
        } catch (error) {
            console.error('Status polling failed:', error);
            setIsBatchGenerating(false);
        }
    };

    // Resume polling if batch_id exists on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (currentBatchId && !isBatchGenerating) {
            setIsBatchGenerating(true);
            setShowStatusModal(true);
            pollBatchStatus(currentBatchId);
        }
    }, [currentBatchId]);

    // Mark subject as seen when navigating to results
    const handleSubjectClick = async (subject, semesterNum) => {
        if (subject.is_generated) {
            try {
                await apiGeneration.markSubjectAsSeen(subject.id, true);
            } catch (error) {
                console.warn('Mark as seen failed:', error);
            }
            navigate('/results', {
                state: {
                    subjectId: subject.id,
                    directionId: directionId,
                    semester: semesterNum
                }
            });
        }
    };


    const handleDownload = async (subId, type) => {
        try {
            const endpoint = type === 'word'
                ? `/subjects/${subId}/export/word/`
                : `/subjects/${subId}/export/pdf/`;

            const response = await apiService.get(endpoint, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `subject_${subId}.${type === 'word' ? 'docx' : 'pdf'}`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            setExportModal({ isOpen: false, subjectId: null, subjectName: '' });
        } catch (error) {
            console.error('Download failed', error);
            alert("Yuklab olishda xatolik bo'ldi");
        }
    };

    const handleDeleteConfirm = async () => {
        const { type, id } = deleteModal;
        try {
            if (type === 'subject') {
                await apiCurriculum.deleteSubject(id);
                // Refresh data
                await fetchData();
            } else if (type === 'direction') {
                await apiCurriculum.deleteDirection(id);
                navigate('/faculties'); // Go back to list or faculties
            }
            setDeleteModal({ ...deleteModal, isOpen: false });
        } catch (error) {
            console.error('Delete failed', error);
            alert("O'chirishda xatolik bo'ldi: " + (error.message || ""));
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSubjectForm({
            name: '',
            code: '',
            type: 'Majburiy',
            totalCredits: 4,
            lecture: 0,
            practice: 0,
            seminar: 0,
            lab: 0,
            enterprise: 0,
            language: 'uz',
            prompt: ''
        });
    };

    if (isLoading) return (
        <div className="curriculum-page container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
            <Loader2 className="spin" size={48} color="var(--primary-color)" />
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Ma'lumotlar yuklanmoqda...</p>
        </div>
    );

    const independentStudy = getIndependentStudy();
    const isCreditsValid = independentStudy >= 0;

    return (
        <div className="curriculum-page container plan-detail">
            {/* Header Actions */}
            <div className="header-actions">
                <button
                    className="add-btn"
                    style={{ background: 'transparent', color: 'var(--text-primary)', boxShadow: 'none', padding: 0 }}
                    onClick={() => navigate(`/faculties/${direction?.faculty?.id || 1}/directions`)}
                >
                    <ArrowLeft size={24} /> Orqaga
                </button>
                <div className="export-btn-group">
                    <button
                        className="export-btn batch-trigger"
                        onClick={handleBatchGenerate}
                        disabled={isBatchGenerating || collectedSubjects.length === 0}
                        title="BARCHA semestrlar uchun generatsiyani boshlash"
                    >
                        {isBatchGenerating ? <Loader2 className="spin" size={18} /> : <Zap size={18} />}
                        <span className="btn-text">
                            {isBatchGenerating ? 'Tayyorlanmoqda...' : 'Ommaviy Generatsiya'}
                        </span>
                        <span className="batch-count-badge">
                            {batchStatus.text}
                        </span>
                    </button>
                    {isBatchGenerating && (
                        <button
                            className="export-btn status-btn"
                            onClick={() => setShowStatusModal(true)}
                            style={{ background: '#007AFF', color: 'white', borderColor: '#007AFF' }}
                        >
                            <Loader2 className="spin" size={18} /> Status Ko'rish
                        </button>
                    )}
                    <button className="export-btn excel">
                        <Download size={18} /> .excel
                    </button>
                    <button
                        className="export-btn docx"
                        onClick={() => setDeleteModal({ isOpen: true, type: 'direction', id: directionId, name: direction?.name })}
                        style={{ color: '#FF3B30', borderColor: '#FF3B30' }}
                    >
                        <Trash2 size={18} /> Yo'nalishni o'chirish
                    </button>
                </div>
            </div>

            <motion.div
                className="info-card-premium"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <table>
                    <tbody>
                        <tr>
                            <td className="label">Fakultet</td>
                            <td className="value">{direction?.faculty?.name || faculty?.name}</td>
                        </tr>
                        <tr>
                            <td className="label">Mutaxassislik</td>
                            <td className="value" style={{ fontWeight: 800, color: 'var(--primary-color)' }}>{direction?.name}</td>
                        </tr>
                        <tr>
                            <td className="label">Ta'im turi</td>
                            <td className="value">{direction?.education_level}</td>
                        </tr>
                        <tr>
                            <td className="label">Ta'lim shakli</td>
                            <td className="value">{direction?.study_mode}</td>
                        </tr>
                        <tr>
                            <td className="label">Baholash tizimi</td>
                            <td className="value">{direction?.grading_system}</td>
                        </tr>
                        <tr>
                            <td className="label">Guruhlar</td>
                            <td className="value">{direction?.group_number}</td>
                        </tr>
                    </tbody>
                </table>
            </motion.div>

            {/* Semesters Loop */}
            {Array.from({ length: direction?.total_semesters || 8 }).map((_, idx) => {
                const semesterNum = idx + 1;
                // New API structure: subjectsBySemester[semesterNum] is an object with { semester_year, subjects }
                const semesterData = subjectsBySemester[semesterNum] || {};
                const semSubjects = semesterData.subjects || [];
                const semesterYear = semesterData.semester_year || '';

                return (
                    <motion.div
                        key={semesterNum}
                        className="semester-section"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        {semesterYear && (
                            <span className='semester-year'>
                                {semesterYear}
                            </span>
                        )}
                        <div className="semester-header">
                            <div className="semester-table-wrapper">
                                <div className="semester-row-title">
                                    {semesterNum}-semestr

                                </div>
                                <table className="subjects-data-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: '50px' }}>#</th>
                                            <th className="text-left">Fanlar nomi</th>
                                            <th>Kod</th>
                                            <th>Til</th>
                                            <th>Fan turi</th>
                                            <th>Umumiy yuklama</th>
                                            <th>Kredit</th>
                                            <th>Auditoriya mashg'ulot</th>
                                            <th>Mustaqil ish</th>
                                            <th style={{ width: '50px' }}></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {semSubjects.map((subject, sIdx) => (
                                            <tr
                                                key={subject.id}
                                                onClick={() => handleSubjectClick(subject, semesterNum)}
                                                className={subject.is_generated ? 'generated-row' : ''}
                                            >
                                                <td>{sIdx + 1}</td>
                                                <td className="text-left" style={{ fontWeight: 600 }}>
                                                    {subject.name}
                                                    {subject.is_generated && <span className="ai-badge">AI</span>}
                                                </td>
                                                <td title={subject.subject_code || ''} style={{ cursor: 'help', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                                    {subject.subject_code ? (subject.subject_code.length > 5 ? subject.subject_code.substring(0, 3) + '..' : subject.subject_code) : '-'}
                                                </td>
                                                <td style={{ textTransform: 'uppercase', fontSize: '0.85rem' }}>{subject.generation_language || '-'}</td>
                                                <td style={{ textTransform: 'capitalize' }}>{subject.type || subject.subject_type}</td>
                                                <td>{subject.total_hours || subject.load || 0}</td>
                                                <td style={{ fontWeight: 700 }}>{subject.credits}</td>
                                                <td>
                                                    {/* Auditoriya: Lecture + Practice + Seminar + Lab + Enterprise OR Total - Independent */}
                                                    {(subject.lecture_hours || 0) + (subject.practical_hours || 0) + (subject.seminar_hours || 0) + (subject.lab_hours || 0)}
                                                </td>
                                                <td>
                                                    {subject.independent_hours || ((subject.total_hours || 0) - ((subject.lecture_hours || 0) + (subject.practical_hours || 0) + (subject.seminar_hours || 0) + (subject.lab_hours || 0)))}
                                                </td>
                                                <td>
                                                    <div className="action-menu-container">
                                                        <div
                                                            className="menu-trigger"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setActiveMenu(activeMenu === subject.id ? null : subject.id);
                                                            }}
                                                        >
                                                            <MoreHorizontal size={18} />
                                                        </div>
                                                        <AnimatePresence>
                                                            {activeMenu === subject.id && (
                                                                <motion.div
                                                                    className="dropdown-menu"
                                                                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <div className="menu-item" onClick={() => setExportModal({ isOpen: true, subjectId: subject.id, subjectName: subject.name })}>
                                                                        <FileDown size={16} /> Yuklab olish
                                                                    </div>
                                                                    <div className="menu-item" onClick={() => navigate('/results', { state: { subjectId: subject.id, directionId, semester: semesterNum } })}>
                                                                        <Cpu size={16} /> Tahrirlash (AI)
                                                                    </div>
                                                                    <div className="menu-item delete" onClick={() => setDeleteModal({ isOpen: true, type: 'subject', id: subject.id, name: subject.name })}>
                                                                        <Trash2 size={16} /> O'chirish
                                                                    </div>
                                                                </motion.div>
                                                            )}
                                                        </AnimatePresence>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {semSubjects.length === 0 && (
                                            <tr>
                                                <td colSpan="10" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-tertiary)' }}>
                                                    Hali fanlar qo'shilmagan
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="add-subject-wrapper">
                                <button
                                    className="add-subject-btn-round"
                                    onClick={() => {
                                        setCurrentSemester(semesterNum);
                                        setIsModalOpen(true);
                                    }}
                                >
                                    <Plus size={24} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                );
            })}

            {/* MODALS */}
            <AnimatePresence>
                {/* 1. Add Subject Modal */}
                {isModalOpen && (
                    <div className="modal-overlay" onClick={handleCloseModal}>
                        <motion.div
                            className="modal-content"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-header-box">
                                <h3>Fan Qo'shish ({currentSemester}-semestr)</h3>
                                <button className="close-btn" onClick={handleCloseModal}><X size={20} /></button>
                            </div>

                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Fan Nomi</label>
                                    <input
                                        type="text"
                                        value={subjectForm.name}
                                        onChange={e => setSubjectForm({ ...subjectForm, name: e.target.value })}
                                        placeholder="Masalan: Fizika"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Fan Kodi</label>
                                    <input
                                        type="text"
                                        value={subjectForm.code}
                                        onChange={e => setSubjectForm({ ...subjectForm, code: e.target.value })}
                                        placeholder="Masalan: PHYS101"
                                    />
                                </div>
                            </div>

                            <div className="grid-2">
                                <div className="form-group">
                                    <label>Fan Turi</label>
                                    <select
                                        value={subjectForm.type}
                                        onChange={e => setSubjectForm({ ...subjectForm, type: e.target.value })}
                                    >
                                        <option value="Majburiy">Majburiy</option>
                                        <option value="Tanlov">Tanlov</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Umumiy Kredit (1 = 30 soat)</label>
                                    <input
                                        type="number"
                                        value={subjectForm.totalCredits}
                                        onChange={e => handleNumberChange('totalCredits', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="credit-breakdown-wrapper">
                                <div className="section-label">
                                    <span>Kredit Taqsimoti</span>
                                    <div className="status">
                                        Qolgan: <span style={{ color: isCreditsValid ? '#32D74B' : 'red', fontWeight: 700 }}>{independentStudy} soat ({(parseFloat(independentStudy || 0) / 30).toFixed(1)} kredit)</span> Mustaqil ta'lim
                                    </div>
                                </div>
                                <div className="credit-breakdown-grid">
                                    {['lecture', 'practice', 'seminar', 'lab', 'enterprise'].map((field) => {
                                        const labels = { lecture: "Ma'ruza", practice: "Amaliy", seminar: "Seminar", lab: "Laboratoriya", enterprise: "Amaliy Korxona" };
                                        return (
                                            <div className="field" key={field}>
                                                <label>{labels[field]} (soat)</label>
                                                <input
                                                    type="number"
                                                    step="2"
                                                    value={subjectForm[field]}
                                                    onChange={e => handleNumberChange(field, e.target.value)}
                                                />
                                                <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '4px' }}>
                                                    {((parseFloat(subjectForm[field]) || 0) / 30).toFixed(1)} kredit
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ marginBottom: '10px', display: 'block' }}>Generatsiya Tili</label>
                                <div className="language-selector">
                                    {['uz', 'ru', 'en', 'kk'].map(lang => (
                                        <button
                                            key={lang}
                                            className={`lang-btn ${subjectForm.language === lang ? 'active' : ''}`}
                                            onClick={() => setLanguage(lang)}
                                        >
                                            {lang === 'uz' ? "O'zbek 🇺🇿" : lang === 'ru' ? "Rus 🇷🇺" : lang === 'kk' ? "Qozoq kk" : "Ingliz en"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>AI Prompt (Ixtiyoriy)</label>
                                <textarea
                                    rows="3"
                                    placeholder="AI ga qo'shimcha ko'rsatmalar..."
                                    value={subjectForm.prompt}
                                    onChange={e => setSubjectForm({ ...subjectForm, prompt: e.target.value })}
                                />
                            </div>

                            <div className="modal-actions">
                                <button className="cancel" onClick={handleCloseModal}>Bekor qilish</button>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        className="confirm batch-add-btn"
                                        onClick={handleAddToCollection}
                                        disabled={!isCreditsValid || !subjectForm.name || isGenerating}
                                        title="Navbatga qo'shish"
                                    >
                                        {isGenerating ? <Loader2 className="spin" size={18} /> : <Key size={18} />}
                                        <span>Yig'ish ({batchStatus.text})</span>
                                    </button>

                                    <button
                                        className="confirm"
                                        onClick={handleGenerate}
                                        disabled={!isCreditsValid || !subjectForm.name || isGenerating}
                                        style={{ flex: 1 }}
                                    >
                                        {isGenerating ? <Loader2 className="spin" size={18} /> : <Cpu size={18} />}
                                        {isGenerating ? 'Generatsiya...' : 'AI Generatsiya Boshlash'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* 2. Delete Confirmation Modal */}
                {deleteModal.isOpen && (
                    <div className="modal-overlay" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>
                        <motion.div
                            className="modal-content modal-premium"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-icon-circle danger">
                                <AlertTriangle size={40} />
                            </div>
                            <h2>O'chirishni tasdiqlaysizmi?</h2>
                            <p>
                                Rostan ham <strong>"{deleteModal.name}"</strong> ni o'chirmoqchimisiz?
                                Bu amalni qaytarib bo'lmaydi.
                            </p>
                            <div className="modal-actions-premium">
                                <button className="btn-cancel" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>Bekor qilish</button>
                                <button className="btn-danger" onClick={handleDeleteConfirm}>Ha, o'chirilsin</button>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* 3. Export Modal */}
                {exportModal.isOpen && (
                    <div className="modal-overlay" onClick={() => setExportModal({ ...exportModal, isOpen: false })}>
                        <motion.div
                            className="modal-content modal-premium"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-icon-circle export">
                                <FileDown size={40} />
                            </div>
                            <h2>Hujjatni yuklab olish</h2>
                            <p style={{ marginBottom: '1.5rem' }}><strong>"{exportModal.subjectName}"</strong> fani uchun yuklab olish formatini tanlang:</p>

                            <div className="export-options-grid">
                                <div className="export-option-card pdf" onClick={() => handleDownload(exportModal.subjectId, 'pdf')}>
                                    <div className="icon-wrap">
                                        <FileText size={32} />
                                    </div>
                                    <div className="info">
                                        <span>PDF Format</span>
                                        <small>Rasmiy hujjat ko'rinishi</small>
                                    </div>
                                    <div className="download-badge">
                                        <Download size={14} /> Yuklab olish
                                    </div>
                                </div>
                                <div className="export-option-card word" onClick={() => handleDownload(exportModal.subjectId, 'word')}>
                                    <div className="icon-wrap">
                                        <FileText size={32} />
                                    </div>
                                    <div className="info">
                                        <span>Word Format</span>
                                        <small>Tahrirlash imkoniyati</small>
                                    </div>
                                    <div className="download-badge">
                                        <Download size={14} /> Yuklab olish
                                    </div>
                                </div>
                            </div>

                            <button className="btn-cancel" style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', borderRadius: '14px', fontWeight: 700 }} onClick={() => setExportModal({ ...exportModal, isOpen: false })}>
                                Bekor qilish
                            </button>
                        </motion.div>
                    </div>
                )}

                {/* 4. Bulk Generation Status Modal */}
                {showStatusModal && bulkStatusData && (
                    <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
                        <motion.div
                            className="modal-content modal-premium"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            style={{ maxWidth: '700px', maxHeight: '80vh', overflow: 'auto' }}
                        >
                            <div className="modal-header-box" style={{ marginBottom: '1.5rem' }}>
                                <h2 style={{ margin: 0 }}>Ommaviy Generatsiya Statusi</h2>
                                <button className="close-btn" onClick={() => setShowStatusModal(false)}><X size={20} /></button>
                            </div>

                            {/* Progress Bar */}
                            <div style={{ marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: 600 }}>Jarayon: {bulkStatusData.progress_percent}%</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>
                                        {bulkStatusData.completed}/{bulkStatusData.total} Tayyor
                                    </span>
                                </div>
                                <div style={{
                                    width: '100%',
                                    height: '12px',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: '6px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${bulkStatusData.progress_percent}%`,
                                        height: '100%',
                                        background: 'linear-gradient(90deg, #007AFF, #00C7FF)',
                                        transition: 'width 0.3s ease',
                                        borderRadius: '6px'
                                    }}></div>
                                </div>
                            </div>

                            {/* Status Summary */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: '1rem',
                                marginBottom: '2rem'
                            }}>
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(52, 199, 89, 0.1)',
                                    borderRadius: '12px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#34C759' }}>
                                        {bulkStatusData.completed}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                        Tayyor
                                    </div>
                                </div>
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(0, 122, 255, 0.1)',
                                    borderRadius: '12px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#007AFF' }}>
                                        {bulkStatusData.generating}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                        Jarayonda
                                    </div>
                                </div>
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(255, 159, 10, 0.1)',
                                    borderRadius: '12px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#FF9F0A' }}>
                                        {bulkStatusData.pending}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                        Kutilmoqda
                                    </div>
                                </div>
                                <div style={{
                                    padding: '1rem',
                                    background: 'rgba(255, 59, 48, 0.1)',
                                    borderRadius: '12px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#FF3B30' }}>
                                        {bulkStatusData.failed}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                        Xatolik
                                    </div>
                                </div>
                            </div>

                            {/* Subjects List */}
                            <div>
                                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Fanlar ro'yxati</h3>
                                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                    {bulkStatusData.subjects?.map((subject, idx) => (
                                        <div
                                            key={subject.id}
                                            style={{
                                                padding: '1rem',
                                                background: 'var(--bg-secondary)',
                                                borderRadius: '12px',
                                                marginBottom: '0.75rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between'
                                            }}
                                        >
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                                                    {subject.name}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                    {subject.semester}-semestr
                                                </div>
                                            </div>
                                            <div>
                                                {subject.status === 'completed' && (
                                                    <div style={{
                                                        padding: '0.5rem 1rem',
                                                        background: 'rgba(52, 199, 89, 0.1)',
                                                        color: '#34C759',
                                                        borderRadius: '8px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 600,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem'
                                                    }}>
                                                        <Check size={16} /> Tayyor
                                                    </div>
                                                )}
                                                {subject.status === 'generating' && (
                                                    <div style={{
                                                        padding: '0.5rem 1rem',
                                                        background: 'rgba(0, 122, 255, 0.1)',
                                                        color: '#007AFF',
                                                        borderRadius: '8px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 600,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem'
                                                    }}>
                                                        <Loader2 className="spin" size={16} /> Jarayonda
                                                    </div>
                                                )}
                                                {subject.status === 'pending' && (
                                                    <div style={{
                                                        padding: '0.5rem 1rem',
                                                        background: 'rgba(255, 159, 10, 0.1)',
                                                        color: '#FF9F0A',
                                                        borderRadius: '8px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 600
                                                    }}>
                                                        Kutilmoqda
                                                    </div>
                                                )}
                                                {subject.status === 'failed' && (
                                                    <div style={{
                                                        padding: '0.5rem 1rem',
                                                        background: 'rgba(255, 59, 48, 0.1)',
                                                        color: '#FF3B30',
                                                        borderRadius: '8px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: 600
                                                    }}>
                                                        Xatolik
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                className="btn-cancel"
                                style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', borderRadius: '14px', fontWeight: 700 }}
                                onClick={() => setShowStatusModal(false)}
                            >
                                Yopish
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

