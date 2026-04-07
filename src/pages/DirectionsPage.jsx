import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, ArrowLeft, MoreHorizontal, BookOpen, Search, Download, FileText, MoreVertical, Loader2, Calendar, Layout, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiCurriculum } from '../api/apiCurriculum';
import { useApp } from '../utils/AppContext';

export default function DirectionsPage() {
    const navigate = useNavigate();
    const { facultyId } = useParams();
    const { state } = useApp();
    const [directions, setDirections] = useState([]);
    const [facultyName, setFacultyName] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [exportModalOpen, setExportModalOpen] = useState(false);
    const [selectedDirection, setSelectedDirection] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        group: '',
        startYear: new Date().getFullYear(),
        endYear: new Date().getFullYear() + 4,
        semesterCount: 8,
        educationForm: 'Kunduzgi',
        gradingSystem: 'Kredit baholash tizimi'
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [activeMenu, setActiveMenu] = useState(null);

    // Filter States
    const [filters, setFilters] = useState({
        direction: '',
        year: '',
        group: ''
    });

    useEffect(() => {
        const handleClick = () => setActiveMenu(null);
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const loadDirections = useCallback(async (filterParams = {}) => {
        setIsLoading(true);
        try {
            const data = await apiCurriculum.getDirections(facultyId, filterParams);
            setDirections(data.directions || []);
        } catch (err) {
            console.error('Error loading directions:', err);
        } finally {
            setIsLoading(false);
        }
    }, [facultyId]);

    // Handle search suggestions from API (global search - no faculty filter)
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchTerm.trim() && showDropdown) {
                try {
                    const data = await apiCurriculum.getDirections(facultyId, { direction: searchTerm }, false);
                    setSuggestions(data.directions || []);
                } catch (err) {
                    console.error('Search error:', err);
                }
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, facultyId, showDropdown]);

    useEffect(() => {
        const yearsNeeded = Math.ceil(formData.semesterCount / 2);
        setFormData(prev => ({
            ...prev,
            endYear: prev.startYear + yearsNeeded
        }));
    }, [formData.startYear, formData.semesterCount]);

    useEffect(() => {
        const fetchFaculty = async () => {
            try {
                const data = await apiCurriculum.getFaculties();
                const faculty = data.faculties?.find(f => f.id.toString() === facultyId.toString());
                if (faculty) setFacultyName(faculty.name);
            } catch (err) {
                console.error(err);
            }
        };
        fetchFaculty();
        loadDirections();
    }, [facultyId, loadDirections]);

    // Handle filter changes - call API when filters change
    useEffect(() => {
        const timer = setTimeout(() => {
            loadDirections(filters);
        }, 300); // Debounce for 300ms

        return () => clearTimeout(timer);
    }, [filters, loadDirections]);

    const handleSave = async () => {
        if (!formData.name && !searchTerm) return alert("Yo'nalish nomini kiriting");

        try {
            const payload = {
                faculty_id: facultyId,
                education_level_id: state.selectedLevel?.id || 1, // Fallback to 1 if not set
                name: formData.name || searchTerm,
                code: formData.code || '60000000',
                group_number: formData.group,
                study_mode: formData.educationForm,
                grading_system: formData.gradingSystem,
                start_year: formData.startYear,
                end_year: formData.endYear,
                total_semesters: formData.semesterCount
            };

            await apiCurriculum.createDirection(payload);
            loadDirections();
            setIsModalOpen(false);
            setFormData({
                name: '',
                code: '',
                group: '',
                startYear: new Date().getFullYear(),
                endYear: new Date().getFullYear() + 4,
                semesterCount: 8,
                educationForm: 'Kunduzgi',
                gradingSystem: 'Kredit baholash tizimi'
            });
            setSearchTerm('');
        } catch (err) {
            console.error('Error saving direction:', err);
            alert('Yo\'nalishni saqlashda xatolik yuz berdi');
        }
    };

    const handleExport = async (type) => {
        if (!selectedDirection) return;

        try {
            // Show loading state if needed, or toast
            let blob;
            if (type === 'word') {
                blob = await apiCurriculum.exportDirectionWord(selectedDirection.id);
            } else {
                blob = await apiCurriculum.exportDirectionPdf(selectedDirection.id);
            }

            // Create download link
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${selectedDirection.code}_${selectedDirection.name}_curriculum.${type === 'word' ? 'docx' : 'pdf'}`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            setExportModalOpen(false);
        } catch (err) {
            console.error('Export error:', err);
            alert("Yuklashda xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
        }
    };

    const openExportModal = (direction) => {
        setSelectedDirection(direction);
        setExportModalOpen(true);
        setActiveMenu(null);
    };

    // Get unique year ranges from directions for filter dropdown (e.g., "2026-2030")
    const availableYears = [...new Set(
        directions.map(dir => dir.years).filter(Boolean)
    )].sort();

    return (
        <div className="curriculum-page container">
            <div className="header-actions">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button className="add-btn" style={{ padding: '0.5rem', background: 'transparent', color: 'var(--text-primary)', boxShadow: 'none' }} onClick={() => navigate('/faculties')}>
                        <ArrowLeft size={24} />
                    </button>
                    <motion.div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>{facultyName}</p>
                        <h1>Yo'nalishlar</h1>
                    </motion.div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="export-btn-group">
                        <button className="export-btn excel">
                            <Download size={18} /> .excel
                        </button>
                        <button className="export-btn docx">
                            <FileText size={18} /> .docx
                        </button>
                    </div>
                    <button className="add-btn" onClick={() => setIsModalOpen(true)}>
                        <Plus size={20} />
                        Qo'shish
                    </button>
                </div>
            </div>

            {/* Filter Section */}
            <motion.div
                className="filter-section"
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
            >
                <div className="filter-container">
                    <div className="filter-item">
                        <label>
                            <Search size={16} />
                            Yo'nalish
                        </label>
                        <input
                            type="text"
                            placeholder="Yo'nalish nomi yoki kodi..."
                            value={filters.direction}
                            onChange={(e) => setFilters({ ...filters, direction: e.target.value })}
                        />
                    </div>

                    <div className="filter-item">
                        <label>
                            <Calendar size={16} />
                            Yil
                        </label>
                        <select
                            value={filters.year}
                            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        >
                            <option value="">Barcha yillar</option>
                            {availableYears.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-item">
                        <label>
                            <Layout size={16} />
                            Guruh
                        </label>
                        <input
                            type="text"
                            placeholder="Guruh raqami..."
                            value={filters.group}
                            onChange={(e) => setFilters({ ...filters, group: e.target.value })}
                        />
                    </div>

                    {(filters.direction || filters.year || filters.group) && (
                        <button
                            className="clear-filters-btn"
                            onClick={() => setFilters({ direction: '', year: '', group: '' })}
                        >
                            Tozalash
                        </button>
                    )}
                </div>
            </motion.div>

            <motion.div
                className="data-table-container"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
            >
                {isLoading ? (
                    <div style={{ padding: '4rem', textAlign: 'center' }}>
                        <Loader2 className="spin" size={40} color="var(--primary-color)" />
                        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
                    </div>
                ) : directions.length === 0 ? (
                    <div className="empty-state">
                        <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>{(filters.direction || filters.year || filters.group) ? "Filter bo'yicha natija topilmadi." : "Hali yo'nalishlar mavjud emas."}</p>
                        <p style={{ fontSize: '0.9rem' }}>
                            {(filters.direction || filters.year || filters.group)
                                ? "Boshqa filter parametrlarini sinab ko'ring."
                                : "Yangi o'quv rejasini shakllantirish uchun yo'nalish qo'shing."
                            }
                        </p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Yo'nalish Nomi</th>
                                <th>Guruh</th>
                                <th>Yillar</th>
                                <th>Semestrlar</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {directions.map((dir, index) => (
                                <tr key={dir.id} onClick={() => navigate(`/directions/${dir.id}/plan`)}>
                                    <td>{index + 1}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 600 }}>{dir.name}</span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{dir.code} • {dir.education_level}</span>
                                        </div>
                                    </td>
                                    <td>{dir.group_number || '-'}</td>
                                    <td style={{ whiteSpace: 'nowrap' }}>{dir.years}</td>
                                    <td>{dir.total_semesters} ta</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="action-menu-container">
                                            <div
                                                className="menu-trigger"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenu(activeMenu === dir.id ? null : dir.id);
                                                }}
                                            >
                                                <MoreHorizontal size={18} />
                                            </div>
                                            <AnimatePresence>
                                                {activeMenu === dir.id && (
                                                    <motion.div
                                                        className="dropdown-menu"
                                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                    >
                                                        <div className="menu-item excel" onClick={(e) => {
                                                            e.stopPropagation();
                                                            openExportModal(dir);
                                                        }}>
                                                            <Download size={16} /> Export (Word/PDF)
                                                        </div>
                                                        {/* 
                                                        <div className="menu-item docx" onClick={(e) => e.stopPropagation()}>
                                                            <FileText size={16} /> .docx yuklash
                                                        </div> 
                                                        */}
                                                        <div className="menu-item" onClick={(e) => e.stopPropagation()}>
                                                            <Search size={16} /> Tahrirlash
                                                        </div>
                                                        <div className="menu-item delete" onClick={(e) => e.stopPropagation()}>
                                                            <Plus size={16} style={{ transform: 'rotate(45deg)' }} /> O'chirish
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </motion.div>

            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <motion.div
                        className="modal-content"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                        onClick={e => e.stopPropagation()}
                    >
                        <h3>Yo'nalish Qo'shish</h3>

                        <div className="form-group" style={{ position: 'relative' }}>
                            <label>Yo'nalish Nomi yoki Kodi</label>
                            <input
                                type="text"
                                placeholder="Qidirish..."
                                value={searchTerm}
                                onChange={e => {
                                    setSearchTerm(e.target.value);
                                    setShowDropdown(true);
                                }}
                                onFocus={() => setShowDropdown(true)}
                                autoFocus
                            />
                            {showDropdown && searchTerm && (
                                <div className="search-dropdown">
                                    {suggestions.map((s) => (
                                        <div
                                            key={s.id}
                                            className="dropdown-item"
                                            onClick={() => {
                                                setSearchTerm(`${s.code} - ${s.name}`);
                                                setFormData({ ...formData, name: s.name, code: s.code });
                                                setShowDropdown(false);
                                            }}
                                        >
                                            <Info size={14} />
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: 600 }}>{s.code}</span>
                                                <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{s.name}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {suggestions.length === 0 && searchTerm.length > 2 && (
                                        <div className="dropdown-item disabled">Natija topilmadi. O'zingiz kiritishingiz mumkin.</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label>Guruh Raqami (Ixtiyoriy)</label>
                                <input
                                    type="text"
                                    placeholder="Masalan: 40-24 KI"
                                    value={formData.group}
                                    onChange={e => setFormData({ ...formData, group: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Semestrlar soni</label>
                                <select
                                    value={formData.semesterCount}
                                    onChange={e => setFormData({ ...formData, semesterCount: parseInt(e.target.value) })}
                                >
                                    {Array.from({ length: 9 }, (_, i) => i + 6).map(n => (
                                        <option key={n} value={n}>{n} ta semestr</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label>Ta'lim shakli</label>
                                <select
                                    value={formData.educationForm}
                                    onChange={e => setFormData({ ...formData, educationForm: e.target.value })}
                                >
                                    <option value="Kunduzgi">Kunduzgi</option>
                                    <option disabled value="Kechki">Kechki</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Baholash tizimi</label>
                                <select
                                    value={formData.gradingSystem}
                                    onChange={e => setFormData({ ...formData, gradingSystem: e.target.value })}
                                >
                                    <option value="Kredit baholash tizimi">Kredit baholash tizimi</option>
                                    <option value="An'anaviy">An'anaviy</option>
                                    <option value="Reyting">Reyting</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label>Boshlanish Yili</label>
                                <select
                                    value={formData.startYear}
                                    onChange={e => setFormData({ ...formData, startYear: parseInt(e.target.value) })}
                                >
                                    {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map(y => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Tugash Yili</label>
                                <select
                                    value={formData.endYear}
                                    disabled
                                    className="disabled-input"
                                >
                                    <option value={formData.endYear}>{formData.endYear}</option>
                                </select>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="cancel" onClick={() => setIsModalOpen(false)}>Bekor qilish</button>
                            <button className="confirm" onClick={handleSave}>Saqlash</button>
                        </div>
                    </motion.div>
                </div>
            )}


            {/* Export Modal */}
            <AnimatePresence>
                {exportModalOpen && selectedDirection && (
                    <div className="modal-overlay" onClick={() => setExportModalOpen(false)}>
                        <motion.div
                            className="modal-content modal-premium"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-icon-circle export">
                                <Download size={32} />
                            </div>
                            <h2>Yuklab Olish</h2>
                            <p>
                                <strong>{selectedDirection.name}</strong> yo'nalishi uchun o'quv rejasini qaysi formatda yuklab olmoqchisiz?
                            </p>

                            <div className="export-options-grid">
                                <div className="export-option-card word" onClick={() => handleExport('word')}>
                                    <div className="icon-wrap">
                                        <FileText size={32} />
                                    </div>
                                    <div className="info">
                                        <span>Word (.docx)</span>
                                        <small>Tahrirlash mumkin</small>
                                    </div>
                                    <div className="download-badge">
                                        <Download size={14} /> Yuklash
                                    </div>
                                </div>
                                <div className="export-option-card pdf" onClick={() => handleExport('pdf')}>
                                    <div className="icon-wrap" style={{ backgroundColor: '#E03126', color: 'white' }}>
                                        <FileText size={32} />
                                    </div>
                                    <div className="info">
                                        <span>PDF Document</span>
                                        <small>Chop etish uchun</small>
                                    </div>
                                    <div className="download-badge">
                                        <Download size={14} /> Yuklash
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem' }}>
                                <button onClick={() => setExportModalOpen(false)} style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--text-tertiary)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.9rem'
                                }}>
                                    Bekor qilish
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );
}
