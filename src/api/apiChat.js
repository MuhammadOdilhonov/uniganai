import apiService from './apiService';

const apiChat = {
    /**
     * Get all chat rooms (for Super Admin or User)
     * For Super Admin: returns all rooms
     * For User: pass user_id to get user's rooms
     */
    getRooms: async (userId = null) => {
        try {
            const params = userId ? { user_id: userId } : {};
            const response = await apiService.get('/chat/rooms/', { params });
            return response.data;
        } catch (error) {
            console.error('Fetch chat rooms error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Get messages for a specific chat room/university
     */
    getMessages: async (chatId) => {
        try {
            const response = await apiService.get(`/chat/${chatId}/messages/`);
            return response.data;
        } catch (error) {
            console.error('Fetch messages error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Send a text message
     */
    sendMessage: async (chatId, senderId, content) => {
        try {
            const response = await apiService.post(`/chat/${chatId}/messages/`, {
                sender_id: senderId,
                content: content
            });
            return response.data;
        } catch (error) {
            console.error('Send message error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Upload an image to chat
     */
    uploadImage: async (chatId, senderId, imageFile, caption = '') => {
        try {
            const formData = new FormData();
            formData.append('sender_id', senderId);
            formData.append('image', imageFile);
            if (caption) formData.append('caption', caption);

            const response = await apiService.post(`/chat/${chatId}/upload/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Upload image error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Mark messages as read
     */
    markAsRead: async (chatId) => {
        try {
            const response = await apiService.put(`/chat/${chatId}/read/`);
            return response.data;
        } catch (error) {
            console.error('Mark as read error:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * Get new messages (Polling)
     */
    getNewMessages: async (chatId, since) => {
        try {
            const response = await apiService.get(`/chat/${chatId}/new/`, {
                params: { since }
            });
            return response.data;
        } catch (error) {
            console.error('Polling error:', error);
            throw error.response?.data || error.message;
        }
    }
};

export default apiChat;
