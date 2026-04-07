import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../utils/AppContext';
import { apiGeneration } from '../api/apiGeneration';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SemesterSelectionPage() {
  const { state, updateState } = useApp();
  const navigate = useNavigate();
  const [semesters, setSemesters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const subject = state.selectedSubject;

  useEffect(() => {
    if (!subject?.id) {
      navigate('/subjects');
      return;
    }
    fetchSemesters();
  }, [subject]);

  const fetchSemesters = async () => {
    setIsLoading(true);
    try {
      const data = await apiGeneration.getSubjectSemesters(subject.id);
      setSemesters(data.semesters || []);
    } catch (err) {
      console.error('Failed to fetch semesters:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (sem) => {
    updateState('selectedSemester', sem.semester);
    updateState('currentSemesterInfo', sem);
    navigate('/generate');
  };

  return (
    <div className="semester-selection">
      <div className="container">
        <div className="header-top-nav">
          <button className="back-link" onClick={() => navigate('/subjects')}>
            <ArrowLeft size={18} /> Ortga
          </button>
        </div>

        <div id="semester-title" className="section-title">
          <h1>Semestrni Tanlang</h1>
          <p>{subject?.name} fani uchun mos semestrni tanlang</p>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <Loader2 className="spin" size={40} />
            <p>Yuklanmoqda...</p>
          </div>
        ) : (
          <div id="semester-list" className="semesters-grid-new">
            {semesters.map((sem, index) => (
              <motion.div
                key={sem.semester}
                className="semester-card-new"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleSelect(sem)}
              >
                <div className="sem-number">{sem.semester}</div>
                <div className="sem-label">{sem.semester}-Semestr</div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
