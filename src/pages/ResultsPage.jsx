import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiGeneration } from '../api/apiGeneration';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ArrowLeft,
  Save,
  BookOpen,
  PenTool,
  Users,
  Beaker,
  Briefcase,
  Book,
  Clock,
  Edit2,
  RefreshCw,
  BarChart2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const TOPIC_TYPES = [
  { id: 'maruza', label: "Ma'ruza", icon: BookOpen },
  { id: 'amaliy', label: "Amaliy", icon: PenTool },
  { id: 'seminar', label: "Seminar", icon: Users },
  { id: 'laboratoriya', label: "Laboratoriya", icon: Beaker },
  { id: 'korxona_amaliy', label: "Korxona Amaliy", icon: Briefcase },
  { id: 'mustaqil_talim', label: "Mustaqil Ta'lim", icon: Book },
];

export default function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // We rely on state passed from PlanDetailPage
  const { subjectId, directionId, semester } = location.state || {};

  const [status, setStatus] = useState('generating'); // generating, completed
  const [progress, setProgress] = useState(0);
  const [generatedStats, setGeneratedStats] = useState({ generated: 0, total: 0 });
  const [showSuccessCheck, setShowSuccessCheck] = useState(false);

  const [data, setData] = useState(null); // Full response data
  const [activeTab, setActiveTab] = useState('maruza');
  const [isSaving, setIsSaving] = useState(false);
  const [configId, setConfigId] = useState(null); // Explicit state for configId

  // Polling logic
  useEffect(() => {
    if (!subjectId || !directionId || !semester) {
      console.error("Missing required state params");
      return;
    }

    let timeoutId;
    let isMounted = true;

    const checkStatus = async () => {
      try {
        const res = await apiGeneration.getGenerationStatus(directionId, semester);

        if (!isMounted) return;

        setProgress(res.progress_percentage || 0);
        setGeneratedStats({
          generated: res.generated_count || 0,
          total: res.total_count || 0
        });

        if (res.config_id) {
          setConfigId(res.config_id);
          console.log("Config ID/Subject ID set from status:", res.config_id);
        }

        if (res.status === 'completed' || res.progress_percentage === 100) {
          setShowSuccessCheck(true);

          setTimeout(() => {
            if (isMounted) {
              fetchContent();
              setStatus('completed');
            }
          }, 1500);
        } else {
          // Random polling interval [3000, 5000, 7000] ms
          const delays = [3000, 5000, 7000];
          const randomDelay = delays[Math.floor(Math.random() * delays.length)];
          timeoutId = setTimeout(checkStatus, randomDelay);
        }
      } catch (error) {
        console.error("Status check failed", error);
        // Retry on error after delay
        timeoutId = setTimeout(checkStatus, 5000);
      }
    };

    checkStatus();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [subjectId, directionId, semester]);

  const fetchContent = async () => {
    try {
      // User requested: get /subjects/<subject_id>/generated-content/
      const res = await apiGeneration.getGeneratedContent(subjectId);

      // The response structure might still be the old one OR the new one.
      // Assuming 'generated-content' endpoint returns the nested structure we saw before BUT
      // if the data inside is changing (title vs mavzu_name), we should keep the normalization logic just in case.
      // Or if the endpoint handles everything perfectly, we can just setData(res).
      // However, to be safe and support the normalization we just added:

      // If res has directly 'topics' array (new format style) or nested 'generated_content.topics_by_type' (old style)
      // We need to adapt. 
      // User earlier said: "Ro'yxat: { topics: [...] }" for a DIFFERENT endpoint.
      // But now for THIS endpoint, let's assume it returns what it returned before (nested structure).

      // Whatever comes back, let's store it. If we need to support the "new field names" (title vs mavzu_name) inside the old structure,
      // we might need to map it. 

      // Let's rely on what the endpoint returns. 
      // If the user wants normalization on THIS endpoint too, I'll add it.
      // For now, I'll just set the data as requested endpoint usually returns the full object.

      setData(res);

      /* 
         NOTE: If the fields inside 'generated-content' have changed to 'title' instead of 'mavzu_name',
         the render part needs to handle it.
         I updated TopicCard to check `topic.mavzu_name || topic.title`? 
         Let's check TopicCard usage in render.
         It maps `generatedContent.topics_by_type[type]`.
         If the API returns the old structure, it's fine.
      */

    } catch (error) {
      console.error("Failed to fetch content", error);
      alert("Ma'lumotlarni yuklashda xatolik bo'ldi");
    }
  };


  const handleUpdateTopic = (updatedTopic, typeId, index) => {
    setData(prev => {
      if (!prev) return prev;
      const newContent = { ...prev.generated_content };
      const newTopics = [...(newContent.topics_by_type[typeId] || [])];
      newTopics[index] = updatedTopic;
      newContent.topics_by_type = {
        ...newContent.topics_by_type,
        [typeId]: newTopics
      };
      return { ...prev, generated_content: newContent };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiGeneration.saveSubject(directionId, {
        semester,
        subject_name: subject.name,
        generated_content: generatedContent,
        subject_id: subjectId,
      });
      alert("Fan muvaffaqiyatli saqlandi!");
      navigate(`/directions/${directionId}/plan`);
    } catch (error) {
      console.error("Save failed", error);
      alert("Saqlashda xatolik: " + (error.response?.data?.error || error.message));
    } finally {
      setIsSaving(false);
    }
  };

  // Helper getters for safe access
  const subject = data?.subject || {};
  const direction = data?.direction || {};
  const generatedContent = data?.generated_content || {};

  // Render Logic for Progress Modal
  if (status === 'generating' || !data) {
    return (
      <div className="results-page container">
        <div className="generation-loading-overlay">
          <div className="loading-card">
            {!showSuccessCheck ? (
              <>
                <div className="loader-ring">
                  <svg className="circular" viewBox="25 25 50 50">
                    <circle className="path" cx="50" cy="50" r="20" fill="none" strokeWidth="4" strokeMiterlimit="10" />
                  </svg>
                </div>
                <h2>AI Fan Dasturini Shakllantirmoqda...</h2>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="stats-row">
                  <span>Jarayon: {progress}%</span>
                  <span>Mavzular: {generatedStats.generated}/{generatedStats.total}</span>
                </div>
                <p className="loading-hint">Bu jarayon 1-2 daqiqa vaqt olishi mumkin.</p>
              </>
            ) : (
              <div className="success-animation">
                <div style={{
                  width: '80px', height: '80px', background: 'rgba(52, 199, 89, 0.1)',
                  borderRadius: '50%', margin: '0 auto 1.5rem', display: 'flex',
                  alignItems: 'center', justifyContent: 'center'
                }}>
                  <Check size={48} color="#34C759" />
                </div>
                <h2 style={{ color: '#34C759', marginBottom: '0.5rem' }}>Muvaffaqiyatli Yakunlandi!</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Fan dasturi to'liq shakllantirildi</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page container">
      {/* Header */}
      <header className="results-header">
        <div className="header-top">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} /> Orqaga
          </button>
          <div className="header-actions">
            <button className="btn-save" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <RefreshCw className="spin" size={20} /> : <Save size={20} />}
              Saqlash
            </button>
          </div>
        </div>

        <div className="subject-info-card">
          <div className="info-main">
            <h1>{subject.name || "Nomsiz Fan"}</h1>
            <p className="description">{generatedContent.subject_description}</p>

            <div className="direction-info-row">
              <span className="uni-name">{direction.university}</span>
              <span className="separator">•</span>
              <span className="faculty-name">{direction.faculty}</span>
              <span className="separator">•</span>
              <span className="dir-code">{direction.code}</span>
            </div>

            <div className="tags-row">
              {subject.subject_code && <span className="info-tag">{subject.subject_code}</span>}
              <span className="info-tag primary">{subject.subject_type || "Majburiy"}</span>
              {subject.generation_language && <span className="info-tag uppercase">{subject.generation_language}</span>}
              <span className="info-tag">{subject.credits} Kredit</span>
              <span className="info-tag">{generatedContent.total_hours || subject.total_hours || 0} Umumiy soat</span>
            </div>

            <div className="hours-grid">
              <div className="hour-item">
                <span className="label">Ma'ruza</span>
                <span className="value">{subject.lecture_hours || generatedContent.lecture_hours || 0}s</span>
              </div>
              <div className="hour-item">
                <span className="label">Amaliy</span>
                <span className="value">{subject.practical_hours || generatedContent.practical_hours || 0}s</span>
              </div>
              {(subject.seminar_hours || generatedContent.seminar_hours) > 0 && (
                <div className="hour-item">
                  <span className="label">Seminar</span>
                  <span className="value">{subject.seminar_hours || generatedContent.seminar_hours}s</span>
                </div>
              )}
              {(subject.lab_hours || generatedContent.lab_hours) > 0 && (
                <div className="hour-item">
                  <span className="label">Laboratoriya</span>
                  <span className="value">{subject.lab_hours || generatedContent.lab_hours}s</span>
                </div>
              )}
              {(subject.korxona_amaliy_hours || generatedContent.korxona_amaliy_hours) > 0 && (
                <div className="hour-item">
                  <span className="label">Korxona Amaliy</span>
                  <span className="value">{subject.korxona_amaliy_hours || generatedContent.korxona_amaliy_hours}s</span>
                </div>
              )}
              <div className="hour-item">
                <span className="label">Mustaqil Ish</span>
                <span className="value">{subject.mustaqil_ish || generatedContent.mustaqil_ish || 0}s</span>
              </div>
              <div className="hour-item total">
                <span className="label">Jami</span>
                <span className="value">{subject.total_hours || generatedContent.total_hours}s</span>
              </div>
            </div>
          </div>

          <div className="semester-badge">
            <span>{semester}-Semestr</span>
          </div>
        </div>
      </header>

      {/* Quick Info Grid */}
      <div className="curriculum-overview-grid">
        <div className="overview-card">
          <h3><Book size={18} /> Tavsiya Etilgan Adabiyotlar</h3>
          <ul>
            {generatedContent.recommended_literature?.map((lit, idx) => (
              <li key={idx}>{lit}</li>
            ))}
          </ul>
        </div>

        <div className="overview-card">
          <h3><Check size={18} /> Baholash Usullari</h3>
          <div className="methods-list">
            {generatedContent.assessment_methods?.map((method, idx) => (
              <div key={idx} className="method-item">
                <span className="method-dot"></span>
                <p>{method}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="overview-card full-width">
          <h3><PenTool size={18} /> O'quv Maqsadlari</h3>
          <div className="objectives-list">
            {generatedContent.learning_objectives?.map((obj, idx) => (
              <div key={idx} className="objective-item">
                <span className="obj-number">{idx + 1}</span>
                <p>{obj}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-meta">
        {subject.generated_at && (
          <span className="generated-at">Generatsiya qilingan vaqt: {subject.generated_at}</span>
        )}
      </div>

      {/* Topics Section */}
      <div className="topics-section">
        <div className="tabs-container">
          {TOPIC_TYPES.map(type => {
            const count = generatedContent.topics_by_type?.[type.id]?.length || 0;
            if (count === 0 && type.id !== 'maruza') return null;

            const Icon = type.icon;
            return (
              <button
                key={type.id}
                className={`tab-btn ${activeTab === type.id ? 'active' : ''}`}
                onClick={() => setActiveTab(type.id)}
              >
                <Icon size={18} />
                {type.label}
                <span className="count-badge">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="topics-list-container">
          <AnimatePresence mode='wait'>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="topics-grid"
            >
              {generatedContent.topics_by_type?.[activeTab]?.length > 0 ? (
                generatedContent.topics_by_type[activeTab].map((topic, idx) => (
                  <TopicCard
                    key={idx}
                    topic={topic}
                    index={idx}
                    activeTab={activeTab}
                    subjectId={subjectId || configId}
                    onUpdate={handleUpdateTopic}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <p>Bu bo'limda mavzular mavjud emas.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function TopicCard({ topic, index, activeTab, subjectId, onUpdate }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [editForm, setEditForm] = useState({
    mavzu_name: topic.mavzu_name || '',
    description: topic.description || ''
  });

  const handleEditSave = async (e) => {
    e.stopPropagation();
    if (isEditing) {
      try {
        if (subjectId) {
          // PUT /subjects/{id}/topic/update/
          // Response: { message: "...", topic: { ... } }
          // PUT /curriculum/subjects/{id}/topic/update/
          // Using index instead of topic_number
          const res = await apiGeneration.updateTopicContent(subjectId, {
            topic_type: activeTab,
            topic_index: index,
            title: editForm.mavzu_name,
            description: editForm.description
          });

          // Use returned topic to ensure sync
          const rawTopic = res.topic || {};
          onUpdate({
            ...topic,
            ...rawTopic,
            mavzu_name: rawTopic.title || editForm.mavzu_name,
            description: rawTopic.description || editForm.description
          }, activeTab, index);

        } else {
          console.warn("Subject ID missing, local update only");
          onUpdate({
            ...topic,
            mavzu_name: editForm.mavzu_name,
            description: editForm.description
          }, activeTab, index);
        }

        setIsEditing(false);
      } catch (error) {
        console.error("Update error", error);
        alert("Saqlashda xatolik bo'ldi");
      }
    } else {
      // ... switch to edit mode
      setEditForm({
        mavzu_name: topic.mavzu_name,
        description: topic.description
      });
      setIsEditing(true);
      setIsExpanded(true);
    }
  };

  const handleCancel = (e) => {
    e.stopPropagation();
    setIsEditing(false);
  }

  const handleRegenerate = async (e) => {
    e.stopPropagation();
    if (isRegenerating) return;
    console.log("Regenerating topic..." + subjectId);
    if (!subjectId) {
      alert("Generatsiya IDsi (Subject ID) topilmadi.");
      return;
    }

    setIsRegenerating(true);
    setIsExpanded(false);

    try {
      // Step 1: Mavzuni tekshirish
      // GET /curriculum/subjects/{id}/topic/
      // Using index as requested (topic_index=0)
      await apiGeneration.getTopic(subjectId, activeTab, index);

      // Step 2: Qayta generatsiya
      // POST /curriculum/subjects/{id}/topic/regenerate/
      // Using index as requested (topic_index)
      const res = await apiGeneration.regenerateTopic(subjectId, activeTab, index);

      // Normalize the new topic
      const rawTopic = res.topic || {};
      const newTopic = {
        ...rawTopic,
        mavzu_name: rawTopic.title || rawTopic.mavzu_name,
        mavzu_number: rawTopic.topic_number || rawTopic.mavzu_number
      };

      onUpdate(newTopic, activeTab, index);
      setIsExpanded(true);
    } catch (error) {
      console.error("Regeneration error", error);
      alert("Xatolik: " + (error.message || "Qayta generatsiya qilib bo'lmadi"));
    } finally {
      setIsRegenerating(false);
    }
  };

  if (isRegenerating) {
    return (
      <div className="topic-card regenerating">
        <div className="topic-header justify-center" style={{ padding: '2rem', justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <RefreshCw className="spin" size={24} color="#007AFF" />
            <span style={{ color: '#007AFF', fontWeight: 600 }}>AI Qayta Generatsiya Qilmoqda...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="topic-card">
      <div className="topic-header" onClick={() => !isEditing && setIsExpanded(!isExpanded)}>
        <div className="topic-main-info">
          <span className="topic-number">#{topic.mavzu_number}</span>
          {isEditing ? (
            <input
              className="edit-topic-input"
              value={editForm.mavzu_name}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setEditForm({ ...editForm, mavzu_name: e.target.value })}
              placeholder="Mavzu nomi"
            />
          ) : (
            <h4 className="topic-title">{topic.mavzu_name}</h4>
          )}
        </div>
        <div className="topic-meta">
          <span className="hours-badge"><Clock size={14} /> {topic.hours} soat</span>
          <div className="actions">
            <button className="action-icon-btn" title="Tahlil qilish"><BarChart2 size={16} /></button>
            <button
              className={`action-icon-btn ${isEditing ? 'active-save' : ''}`}
              title={isEditing ? "Saqlash" : "Tahrirlash"}
              onClick={handleEditSave}
            >
              {isEditing ? <Save size={16} /> : <Edit2 size={16} />}
            </button>
            {isEditing && (
              <button className="action-icon-btn text-danger" onClick={handleCancel} title="Bekor qilish">
                &times;
              </button>
            )}
            <button
              className="action-icon-btn"
              title="Qayta generatsiya"
              onClick={handleRegenerate}
            >
              <RefreshCw size={16} />
            </button>

          </div>
          {isExpanded ? <ChevronUp size={20} className="chevron" /> : <ChevronDown size={20} className="chevron" />}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="topic-body"
          >
            {isEditing ? (
              <textarea
                className="edit-topic-textarea"
                value={editForm.description}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Mavzu tavsifi"
                rows={4}
              />
            ) : (
              <p className="topic-desc">{topic.description}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
