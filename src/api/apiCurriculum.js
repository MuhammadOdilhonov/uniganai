import apiService from './apiService';

export const apiCurriculum = {
    // Education Levels
    getEducationLevels: async () => {
        const response = await apiService.get('/education-levels/');
        return response.data;
    },

    // Faculties
    getFaculties: async (universityId = 15) => {
        const response = await apiService.get(`/faculties/?university_id=${universityId}`);
        return response.data;
    },
    createFaculty: async (data) => {
        const response = await apiService.post('/faculties/create/', {
            university_id: 15,
            ...data
        });
        return response.data;
    },
    deleteFaculty: async (id) => {
        const response = await apiService.delete(`/faculties/${id}/delete/`);
        return response.data;
    },

    // Directions
    getDirections: async (facultyId, filters = {}, includeFacultyId = true) => {
        const params = new URLSearchParams();

        // Add faculty_id only if includeFacultyId is true
        if (facultyId && includeFacultyId) {
            params.append('faculty_id', facultyId);
        }

        // Add filter parameters if they exist
        if (filters.direction) {
            params.append('direction_name', filters.direction);
        }
        if (filters.year) {
            params.append('years', filters.year);
        }
        if (filters.group) {
            params.append('group_number', filters.group);
        }

        const queryString = params.toString();
        const url = `/directions/${queryString ? `?${queryString}` : ''}`;
        const response = await apiService.get(url);
        return response.data;
    },
    createDirection: async (data) => {
        const response = await apiService.post('/directions/create/', data);
        return response.data;
    },
    getDirectionDetails: async (id) => {
        const response = await apiService.get(`/directions/${id}/details/`);
        return response.data;
    },

    // Curriculum Plans
    getCurriculumPlan: async (directionId) => {
        const response = await apiService.get(`/curriculum/${directionId}/`);
        return response.data;
    },
    createCurriculumPlan: async (directionId, academicYear = "2024-2025") => {
        const response = await apiService.post(`/api/curriculum/${directionId}/`, {
            academic_year: academicYear
        });
        return response.data;
    },
    addSubjectToPlan: async (planId, data) => {
        const response = await apiService.post(`/api/curriculum/${planId}/subjects/add/`, data);
        return response.data;
    },

    // Delete Operations
    deleteSubject: async (subjectId) => {
        try {
            const response = await apiService.delete(`/curriculum/subjects/${subjectId}/delete/`);
            return response.data;
        } catch (error) {
            console.error('Delete subject error:', error);
            throw error.response?.data || error.message;
        }
    },
    deleteDirection: async (directionId) => {
        try {
            const response = await apiService.delete(`/directions/${directionId}/delete/`);
            return response.data;
        } catch (error) {
            console.error('Delete direction error:', error);
            throw error.response?.data || error.message;
        }
    },

    // Export Operations
    exportDirectionWord: async (directionId) => {

        const response = await apiService.get(`/directions/${directionId}/export/word/`, {
            responseType: 'blob'
        });
        return response.data;
    },
    exportDirectionPdf: async (directionId) => {
        const response = await apiService.get(`/directions/${directionId}/export/pdf/`, {
            responseType: 'blob'
        });
        return response.data;
    }
};
