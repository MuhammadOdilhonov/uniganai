import apiService from './apiService';

export const apiGeneration = {
    /**
     * Semestrlar holatini olish (konfig bor/yo'qligi, generatsiya qilingan/qilinmaganligi)
     * @param {number|string} subjectId 
     */
    getSubjectSemesters: async (subjectId) => {
        try {
            const response = await apiService.get(`/subjects/${subjectId}/semesters/`);
            return response.data;
        } catch (error) {
            console.error('Fetch subject semesters error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Generatsiya konfiguratsiyasini yaratish
     * @param {Object} configData { subject_id, semester, lecture_hours, practical_hours, lab_hours }
     */
    createConfig: async (configData) => {
        try {
            const response = await apiService.post('/generation/config/create/', configData);
            return response.data;
        } catch (error) {
            console.error('Create config error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mavjud konfiguratsiyani olish
     * @param {number|string} subjectId 
     * @param {number|string} semester 
     */
    getConfig: async (subjectId, semester) => {
        try {
            const response = await apiService.get(`/generation/config/${subjectId}/${semester}/`);
            return response.data;
        } catch (error) {
            console.error('Get config error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mavzularni generatsiya qilishni boshlash
     * @param {number|string} configId 
     */
    generateTopics: async (configId) => {
        try {
            const response = await apiService.post(`/generation/${configId}/topics/generate/`);
            return response.data;
        } catch (error) {
            console.error('Generate topics error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Generatsiya qilingan mavzularni olish
     * GET /subjects/{subject_id}/topics/
     */
    getTopics: async (subjectId) => {
        try {
            const response = await apiService.get(`/subjects/${subjectId}/topics/`);
            return response.data;
        } catch (error) {
            console.error('Fetch topics error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mavzuni yangilash
     * @param {number|string} topicId 
     * @param {Object} topicData 
     */
    updateTopic: async (topicId, topicData) => {
        try {
            const response = await apiService.put(`/topics/${topicId}/`, topicData);
            return response.data;
        } catch (error) {
            console.error('Update topic error:', error);
            throw error.response?.data || error.message;
        }
    },

    exportTopicsPDF: async (configId) => {
        try {
            const response = await apiService.get(`/generation/${configId}/topics/export-pdf/`, {
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            console.error('PDF export error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Yangi fan generatsiyasini boshlash
     * POST /directions/<direction_id>/generate-subject/
     */
    generateSubject: async (directionId, data) => {
        try {
            const response = await apiService.post(`/directions/${directionId}/generate-subject/`, data);
            return response.data;
        } catch (error) {
            console.error('Generate subject error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Generatsiya statusini tekshirish
     * GET /directions/<direction_id>/semester/<semester>/status/
     */
    getGenerationStatus: async (directionId, semester) => {
        try {
            const response = await apiService.get(`/directions/${directionId}/semester/${semester}/status/`);
            return response.data;
        } catch (error) {
            console.error('Get status error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Generatsiya qilingan malumotlarni olish
     * GET /subjects/<subject_id>/generated-content/
     */
    getGeneratedContent: async (subjectId) => {
        try {
            const response = await apiService.get(`/subjects/${subjectId}/generated-content/`);
            return response.data;
        } catch (error) {
            console.error('Get generated content error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Fanni saqlash
     * POST /directions/<direction_id>/save-subject/
     */
    saveSubject: async (directionId, data) => {
        try {
            const response = await apiService.post(`/directions/${directionId}/save-subject/`, data);
            return response.data;
        } catch (error) {
            console.error('Save subject error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Bitta mavzuni olish
     * GET /curriculum/subjects/{subject_id}/topic/?topic_type=maruza&topic_index=0
     */
    getTopic: async (subjectId, topicType, topicIndex) => {
        try {
            const response = await apiService.get(`/curriculum/subjects/${subjectId}/topic/`, {
                params: { topic_type: topicType, topic_index: topicIndex }
            });
            return response.data;
        } catch (error) {
            console.error('Get single topic error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mavzuni qayta generatsiya qilish
     * POST /curriculum/subjects/{subject_id}/topic/regenerate/
     */
    /**
     * Mavzuni qayta generatsiya qilish
     * POST /curriculum/subjects/{subject_id}/topic/regenerate/
     */
    regenerateTopic: async (subjectId, topicType, topicIndex) => {
        try {
            const response = await apiService.post(`/curriculum/subjects/${subjectId}/topic/regenerate/`, {
                topic_type: topicType,
                topic_index: topicIndex
            });
            return response.data;
        } catch (error) {
            console.error('Regenerate topic error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mavzuni qo'lda tahrirlash
     * PUT /curriculum/subjects/{subject_id}/topic/update/
     */
    updateTopicContent: async (subjectId, data) => {
        try {
            const response = await apiService.put(`/curriculum/subjects/${subjectId}/topic/update/`, data);
            return response.data;
        } catch (error) {
            console.error('Update topic content error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Fanlarni yig'ish (bulk collect)
     * POST /directions/{direction_id}/bulk-collect/
     */
    bulkCollect: async (directionId, subjects) => {
        try {
            const response = await apiService.post(`/directions/${directionId}/bulk-collect/`, {
                subjects
            });
            return response.data;
        } catch (error) {
            console.error('Bulk collect error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Yig'ilgan fanlar statusini olish
     * GET /directions/{direction_id}/collection-status/
     */
    getCollectionStatus: async (directionId) => {
        try {
            const response = await apiService.get(`/directions/${directionId}/collection-status/`);
            return response.data;
        } catch (error) {
            console.error('Get collection status error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Ommaviy generatsiyani boshlash
     * POST /directions/{direction_id}/bulk-generate/
     */
    bulkGenerate: async (directionId, subjectIds) => {
        try {
            const response = await apiService.post(`/directions/${directionId}/bulk-generate/`, {
                subject_ids: subjectIds
            });
            return response.data;
        } catch (error) {
            console.error('Bulk generate error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Ommaviy generatsiya statusini olish
     * GET /directions/{direction_id}/bulk-status/?batch_id=xxx
     */
    getBulkStatus: async (directionId, batchId) => {
        try {
            const response = await apiService.get(`/directions/${directionId}/bulk-status/`, {
                params: { batch_id: batchId }
            });
            return response.data;
        } catch (error) {
            console.error('Get bulk status error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Fanni ko'rilgan deb belgilash
     * POST /subjects/{subject_id}/mark-seen/
     */
    markSubjectAsSeen: async (subjectId, seen = true) => {
        try {
            const response = await apiService.post(`/subjects/${subjectId}/mark-seen/`, {
                seen
            });
            return response.data;
        } catch (error) {
            console.error('Mark as seen error:', error);
            throw error.response?.data || error.message;
        }
    }
};

