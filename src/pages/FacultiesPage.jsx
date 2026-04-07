import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, GraduationCap, Search, MoreHorizontal, Loader2, Hash, AlignLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiCurriculum } from '../api/apiCurriculum';

export default function FacultiesPage() {
    const navigate = useNavigate();
    const [faculties, setFaculties] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [facultyForm, setFacultyForm] = useState({
        name: '',
        code: '',
        description: ''
    });

    useEffect(() => {
        const handleClick = () => setActiveMenu(null);
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const loadFaculties = async () => {
        setIsLoading(true);
        try {
            const data = await apiCurriculum.getFaculties(15);
            setFaculties(data.faculties || []);
        } catch (err) {
            console.error('Error loading faculties:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadFaculties();
    }, []);

    const facultySuggestions = [
        "Axborot texnologiyalari",
        "Matematika va iqtisodiyot",
        "Tabiiy fanlar",
        "Gumanitar fanlar",
        "Xorijiy tillar",
        "Muhandislik va texnologiya",
        "Arxitektura va qurilish",
        "Tibbiyot va sog'liqni saqlash"
    ];

    const filteredSuggestions = facultySuggestions.filter(f =>
        f.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddFaculty = async () => {
        const nameToSave = facultyForm.name || searchTerm;
        if (!nameToSave.trim()) return alert("Fakultet nomini kiriting");

        try {
            const payload = {
                name: nameToSave,
                code: facultyForm.code || nameToSave.substring(0, 3).toUpperCase(),
                description: facultyForm.description || nameToSave + " fakulteti"
            };
            await apiCurriculum.createFaculty(payload);
            loadFaculties();
            setIsModalOpen(false);
            setFacultyForm({ name: '', code: '', description: '' });
            setSearchTerm('');
        } catch (err) {
            console.error('Error creating faculty:', err);
            alert('Fakultet yaratishda xatolik yuz berdi');
        }
    };

    const handleDeleteFaculty = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Rostdan ham ushbu fakultetni o'chirmoqchimisiz?")) return;
        try {
            await apiCurriculum.deleteFaculty(id);
            setFaculties(faculties.filter(f => f.id !== id));
        } catch (err) {
            console.error('Delete error:', err);
            alert('O\'chirishda xatolik yuz berdi');
        }
    };

    return (
        <div className="curriculum-page container">
            <div className="header-actions">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                >
                    <h1>Fakultetlar</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Oliy ta'lim muassasasi fakultetlari</p>
                </motion.div>
                <button className="add-btn" onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Qo'shish
                </button>
            </div>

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
                ) : faculties.length === 0 ? (
                    <div className="empty-state">
                        <GraduationCap size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>Hali fakultetlar mavjud emas.</p>
                        <p style={{ fontSize: '0.9rem' }}>"Qo'shish" tugmasi orqali yangi fakultet qo'shing.</p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th style={{ width: '50px' }}>#</th>
                                <th>Fakultet Nomi</th>
                                <th>Kod</th>
                                <th>Yo'nalishlar</th>
                                <th>Yaratilgan sana</th>
                                <th style={{ width: '80px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {faculties.map((faculty, index) => (
                                <tr key={faculty.id} onClick={() => navigate(`/faculties/${faculty.id}/directions`)}>
                                    <td>{index + 1}</td>
                                    <td style={{ fontWeight: 500 }}>{faculty.name}</td>
                                    <td><span className="badge" style={{ background: 'var(--bg-secondary)', padding: '4px 8px', borderRadius: '4px' }}>{faculty.code}</span></td>
                                    <td>{faculty.directions_count || 0} ta</td>
                                    <td>{faculty.created_at || '-'}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="action-menu-container">
                                            <div
                                                className="menu-trigger"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenu(activeMenu === faculty.id ? null : faculty.id);
                                                }}
                                            >
                                                <MoreHorizontal size={18} />
                                            </div>
                                            <AnimatePresence>
                                                {activeMenu === faculty.id && (
                                                    <motion.div
                                                        className="dropdown-menu"
                                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                    >
                                                        <div className="menu-item" onClick={(e) => e.stopPropagation()}>
                                                            <Search size={16} /> Tahrirlash
                                                        </div>
                                                        <div className="menu-item delete" onClick={(e) => handleDeleteFaculty(faculty.id, e)}>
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

            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                        <motion.div
                            className="modal-content"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                            onClick={e => e.stopPropagation()}
                            style={{ maxWidth: '500px' }}
                        >
                            <h3>Yangi Fakultet Qo'shish</h3>

                            <div className="form-group" style={{ position: 'relative' }}>
                                <label>Fakultet Nomi</label>
                                <div className="input-with-icon">
                                    <input
                                        type="text"
                                        placeholder="Qidiring yoki yozing..."
                                        value={searchTerm}
                                        onChange={e => {
                                            setSearchTerm(e.target.value);
                                            setShowDropdown(true);
                                        }}
                                        onFocus={() => setShowDropdown(true)}
                                        autoFocus
                                    />
                                </div>
                                {showDropdown && searchTerm && (
                                    <div className="search-dropdown">
                                        {filteredSuggestions.map((f, i) => (
                                            <div
                                                key={i}
                                                className="dropdown-item"
                                                onClick={() => {
                                                    setSearchTerm(f);
                                                    setFacultyForm({ ...facultyForm, name: f });
                                                    setShowDropdown(false);
                                                }}
                                            >
                                                <Search size={14} />
                                                <span>{f}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Fakultet Kodi (Qisqartmasi)</label>
                                <div style={{ position: 'relative' }}>
                                    <Hash size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                                    <input
                                        style={{ paddingLeft: '35px' }}
                                        type="text"
                                        placeholder="Masalan: MAT"
                                        value={facultyForm.code}
                                        onChange={e => setFacultyForm({ ...facultyForm, code: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Tavsif (Ixtiyoriy)</label>
                                <div style={{ position: 'relative' }}>
                                    <AlignLeft size={16} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-tertiary)' }} />
                                    <textarea
                                        style={{ paddingLeft: '35px', width: '100%', minHeight: '80px', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)', padding: '12px 12px 12px 35px' }}
                                        placeholder="Fakultet haqida qisqacha ma'lumot..."
                                        value={facultyForm.description}
                                        onChange={e => setFacultyForm({ ...facultyForm, description: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button className="cancel" onClick={() => setIsModalOpen(false)}>Bekor qilish</button>
                                <button className="confirm" onClick={handleAddFaculty}>Saqlash</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
