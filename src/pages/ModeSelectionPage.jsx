import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../utils/AppContext';
import { GraduationCap, Award, Lock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { apiCurriculum } from '../api/apiCurriculum';

export default function ModeSelectionPage() {
  const navigate = useNavigate();
  const { updateState } = useApp();
  const [levels, setLevels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const data = await apiCurriculum.getEducationLevels();
        setLevels(data.levels || []);
      } catch (error) {
        console.error('Error fetching levels:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLevels();
  }, []);

  const handleSelect = (level) => {
    if (level.name === 'magistratura') {
      alert("Bu modul hali ishlab chiqish jarayonida.");
      return;
    }
    updateState('selectedLevel', level);
    navigate('/faculties');
  };

  if (isLoading) {
    return (
      <div className="mode-selection" style={{ justifyContent: 'center' }}>
        <Loader2 className="spin" size={48} color="var(--primary-color)" />
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="mode-selection">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 id="mode-title">Ta'lim Darajasini Tanlang</h1>
        <p className="subtitle">O'quv rejasini yaratishni boshlash uchun kerakli darajani tanlang</p>
      </motion.div>

      <div className="modes-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', maxWidth: '800px' }}>
        {levels.map((level, index) => {
          const isActive = level.name !== 'magistratura';
          const Icon = level.name === 'bakalavriat' ? GraduationCap : Award;

          return (
            <motion.div
              key={level.id}
              id={`mode-card-${level.id}`}
              className={`mode-card ${!isActive ? 'disabled' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onClick={() => handleSelect(level)}
              style={{ opacity: isActive ? 1 : 0.6, cursor: isActive ? 'pointer' : 'not-allowed', position: 'relative' }}
            >
              <div className="icon-box" style={{ background: isActive ? 'rgba(var(--primary-rgb), 0.1)' : 'rgba(255,255,255,0.05)' }}>
                <Icon color={isActive ? 'var(--primary-color)' : 'var(--text-secondary)'} />
              </div>
              <div className="content">
                <span className={`badge ${isActive ? 'active-badge' : 'inactive-badge'}`}
                  style={{
                    background: isActive ? 'rgba(50, 215, 75, 0.1)' : 'rgba(255, 255, 255, 0.1)',
                    color: isActive ? '#32D74B' : 'var(--text-secondary)',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: 600
                  }}>
                  {isActive ? 'Faol' : 'Jarayonda'}
                </span>
                <h3 style={{ marginTop: '1rem' }}>{level.display_name}</h3>
                <p>{level.description}</p>
              </div>

              <div className="card-footer">
                <button className="select-btn" disabled={!isActive} style={{ background: isActive ? 'var(--primary-color)' : 'var(--bg-input)', color: isActive ? 'white' : 'var(--text-secondary)' }}>
                  {isActive ? 'Tanlash' : <><Lock size={14} style={{ marginRight: 5 }} /> Yopiq</>}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
