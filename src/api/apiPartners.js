import apiService from './apiService';

export const apiPartners = {
    /**
     * Hamkor universitetlar ro'yxatini olish
     */
    getPartners: async () => {
        try {
            const response = await apiService.get('/partners/');
            return response.data;
        } catch (error) {
            console.error('Fetch partners error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Yangi hamkor qo'shish
     * @param {Object} partnerData { name, logo }
     */
    createPartner: async (partnerData) => {
        try {
            const formData = new FormData();
            formData.append('name', partnerData.name);
            if (partnerData.logo instanceof File) {
                formData.append('logo', partnerData.logo);
            }
            const response = await apiService.post('/partners/create/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Partner creation error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Hamkor ma'lumotlarini olish (Batafsil)
     */
    getPartnerDetails: async (id) => {
        try {
            const response = await apiService.get(`/partners/${id}/details/`);
            return response.data;
        } catch (error) {
            console.error('Fetch partner details error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Hamkorni o'chirish
     */
    deletePartner: async (id) => {
        try {
            const response = await apiService.delete(`/partners/${id}/delete/`);
            return response.data;
        } catch (error) {
            console.error('Delete partner error:', error);
            throw error.response?.data || error.message;
        }
    }
};
