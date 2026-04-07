import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../utils/AppContext';
import { apiSubject } from '../api/apiSubject';
import { Plus, X, ArrowLeft, Loader2, BookOpen, GraduationCap, Microscope, Code, Globe, Calculator, Zap, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SubjectSelectionPage() {
  const { state, updateState, runTour } = useApp();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [semesterOptions, setSemesterOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '',
    category: '',
    semesters: []
  });

  const universityId = state.user?.university?.id || state.user?.university_id || state.user?.id;

  useEffect(() => {
    fetchData();
  }, [state.educationMode]);

  const fetchData = async () => {
    if (!state.educationMode || !universityId) return;
    setIsLoading(true);
    try {
      const [subjectsData, categoriesData, semestersData] = await Promise.all([
        apiSubject.getSubjects(universityId, state.educationMode),
        apiSubject.getCategories(),
        apiSubject.getSemesters(state.educationMode)
      ]);

      // Fanlar ro'yxati
      if (Array.isArray(subjectsData)) {
        setSubjects(subjectsData);
      } else if (subjectsData.subjects_by_category) {
        const flattened = Object.values(subjectsData.subjects_by_category).flat();
        setSubjects(flattened);
      } else {
        setSubjects([]);
      }

      // Kategoriyalar
      if (categoriesData && categoriesData.categories) {
        setCategories(categoriesData.categories);
        // Default category for new subject
        if (categoriesData.categories.length > 0) {
          setNewSubject(prev => ({ ...prev, category: categoriesData.categories[0].value }));
        }
      }

      // Semestrlar
      if (semestersData && semestersData.semesters) {
        setSemesterOptions(semestersData.semesters);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (subject) => {
    updateState('selectedSubject', subject);
    navigate('/semesters');
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubject.name || newSubject.semesters.length === 0) {
      alert("Iltimos barcha maydonlarni to'ldiring");
      return;
    }

    try {
      const payload = {
        name: newSubject.name,
        category: newSubject.category || (categories[0]?.value || 'humanities'),
        semesters: newSubject.semesters,
        university_id: universityId,
        study_mode: state.educationMode
      };
      const response = await apiSubject.createSubject(payload);
      setSubjects(prev => [...prev, response.subject || response]);
      setShowAddModal(false);
      setNewSubject({ name: '', category: '', semesters: [] });
    } catch (err) {
      console.error('Add error:', err);
      alert('Xatolik yuz berdi');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Haqiqatdan ham bu fanni o'chirmoqchimisiz?")) return;

    try {
      await apiSubject.deleteSubject(id);
      setSubjects(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      alert("O'chirishda xatolik yuz berdi");
    }
  };

  const toggleSemester = (sem) => {
    setNewSubject(prev => ({
      ...prev,
      semesters: prev.semesters.includes(sem)
        ? prev.semesters.filter(s => s !== sem)
        : [...prev.semesters, sem]
    }));
  };

  const getCategoryIcon = (categoryValue) => {
    const category = categories.find(c => c.value === categoryValue);
    if (category && category.icon) {
      return <span className="emoji-icon">{category.icon}</span>;
    }

    switch (categoryValue?.toLowerCase()) {
      case 'humanities': return <BookOpen size={24} />;
      case 'technical': return <Microscope size={24} />;
      case 'medical': return <GraduationCap size={24} />;
      case 'it':
      case 'dasturlash (it)': return <Code size={24} />;
      case 'tourism': return <Globe size={24} />;
      case 'math':
      case 'matematika': return <Calculator size={24} />;
      default: return <BookOpen size={24} />;
    }
  };

  return (
    <div className="subject-selection">
      <div className="container">
        <div className="header-top-nav">
          <button className="back-link" onClick={() => navigate('/mode')}>
            <ArrowLeft size={18} /> Ortga
          </button>
          <button id="add-subject-btn" className="btn-add-subject" onClick={() => setShowAddModal(true)}>
            <Plus size={18} /> Yangi Fan Qo'shish
          </button>
        </div>

        <div id="subject-header" className="section-title">
          <h1>Fanlar Kategoriyasi</h1>
          <p>Reja tuziladigan fanni tanlang</p>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <Loader2 className="spin" size={48} />
            <p>Fanlar yuklanmoqda...</p>
          </div>
        ) : (
          <div id="subject-list" className="subjects-grid">
            {subjects.map((subject, index) => (
              <motion.div
                key={subject.id}
                className={`subject-card-new ${subject.is_static ? 'is-static' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleSelect(subject)}
              >
                <div className="card-header-actions">
                  <div className="card-icon">
                    {getCategoryIcon(subject.category)}
                  </div>
                  {!subject.is_static && (
                    <button className="delete-mini-btn" onClick={(e) => handleDelete(e, subject.id)}>
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="card-info">
                  <h3>{subject.name}</h3>
                  <div className="status-text">{subject.is_static ? 'Tayyor Baza' : 'AI Generatsiya'}</div>
                </div>
                <div className="card-footer">
                  <span className="semesters-list">
                    Semestrlar: {subject.semesters?.sort((a, b) => a - b).join(', ')}...
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Subject Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="modal-overlay-new" onClick={() => setShowAddModal(false)}>
            <motion.div
              className="modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>
                  <HelpCircle
                    size={20}
                    style={{ cursor: 'pointer', color: 'var(--primary-color)' }}
                    onClick={() => runTour('add-subject-modal')}
                  />
                  Yangi Fan Qo'shish
                </h3>
                <button className="close-btn" onClick={() => setShowAddModal(false)}>
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAddSubject}>
                <div className="form-group" id="subject-name-group">
                  <label>Fan Nomi</label>
                  <input
                    required
                    type="text"
                    value={newSubject.name}
                    onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                    placeholder="Masalan: Sun'iy Intellekt Asoslari"
                  />
                </div>
                <div className="form-group">
                  <label>Kategoriya</label>
                  <select
                    value={newSubject.category}
                    onChange={e => setNewSubject({ ...newSubject, category: e.target.value })}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group" id="subject-semesters-group">
                  <label>Faol Semestrlar</label>
                  <div className="semester-grid-select">
                    {semesterOptions.map(s => (
                      <div
                        key={s.value}
                        className={`sem-box ${newSubject.semesters.includes(s.value) ? 'active' : ''}`}
                        onClick={() => toggleSemester(s.value)}
                      >
                        {s.label}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn-cancel" onClick={() => setShowAddModal(false)}>Bekor qilish</button>
                  <button type="submit" className="btn-submit">Qo'shish</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
