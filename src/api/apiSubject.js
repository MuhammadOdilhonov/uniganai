import apiService from './apiService';

export const apiSubject = {
    /**
     * Fanlar kategoriyalarini olish
     */
    getCategories: async () => {
        try {
            const response = await apiService.get('/subjects/categories/');
            return response.data;
        } catch (error) {
            console.error('Fetch categories error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Semestrlar ro'yxatini olish (study_mode ga qarab)
     * @param {string} studyMode 'Kunduzgi', 'Kechki' yoki 'Sirtqi'
     */
    getSemesters: async (studyMode) => {
        try {
            const response = await apiService.get(`/subjects/semesters/?study_mode=${studyMode}`);
            return response.data;
        } catch (error) {
            console.error('Fetch semesters error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Yangi fan yaratish
     * @param {Object} subjectData { university_id, name, category, study_mode, semesters: [1, 2] }
     */
    createSubject: async (subjectData) => {
        try {
            const response = await apiService.post('/subjects/create/', subjectData);
            return response.data;
        } catch (error) {
            console.error('Create subject error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Universitet fanlarini olish
     * @param {number|string} universityId
     * @param {string} studyMode
     */
    getSubjects: async (universityId, studyMode) => {
        try {
            const response = await apiService.get(`/subjects/?university_id=${universityId}&study_mode=${studyMode}`);
            return response.data;
        } catch (error) {
            console.error('Fetch subjects error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Fanni tahrirlash
     * @param {number|string} id
     * @param {Object} subjectData
     */
    updateSubject: async (id, subjectData) => {
        try {
            const response = await apiService.put(`/subjects/${id}/`, subjectData);
            return response.data;
        } catch (error) {
            console.error('Update subject error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Fanni o'chirish
     * @param {number|string} id
     */
    deleteSubject: async (id) => {
        try {
            const response = await apiService.delete(`/subjects/${id}/delete/`);
            return response.data;
        } catch (error) {
            console.error('Delete subject error:', error);
            throw error.response?.data || error.message;
        }
    }
};
