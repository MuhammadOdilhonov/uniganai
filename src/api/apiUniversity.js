import apiService from './apiService';

export const apiUniversity = {
    /**
     * Yangi universitet yaratish (Admin panel uchun)
     * @param {Object} uniData { university_name, logo, email, allowed_modes }
     */
    createUniversity: async (uniData) => {
        try {
            const formData = new FormData();
            formData.append('university_name', uniData.university_name);
            formData.append('email', uniData.email);

            // Check if logo is a File object, if so, append to FormData
            if (uniData.logo instanceof File) {
                formData.append('logo', uniData.logo); // Sending as logo as per user error, though 'logo' is more common for files
            } else if (uniData.logo) {
                formData.append('logo', uniData.logo);
            }

            // Append allowed_modes (multi-value)
            uniData.allowed_modes.forEach(mode => {
                formData.append('allowed_modes', mode);
            });

            const response = await apiService.post('/super-admin/create-admin/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('University creation error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Barcha universitetlar ro'yxatini olish (Batafsil)
     */
    getUniversitiesDetailed: async () => {
        try {
            const response = await apiService.get('/universities/detailed/');
            return response.data;
        } catch (error) {
            console.error('Fetch universities error:', error);
            throw error.response?.data || error.message;
        }
    }
};

