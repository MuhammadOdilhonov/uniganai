import apiService from './apiService';

export const apiLogin = {
    login: async (email, password) => {
        try {
            const response = await apiService.post('/login/', { email, password });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};
