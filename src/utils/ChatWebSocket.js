// WebSocket connection manager for real-time chat
class ChatWebSocket {
    constructor() {
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000;
        this.messageHandlers = [];
        this.statusHandlers = [];
    }

    connect(universityId, userId) {
        // WebSocket URL - adjust based on your backend
        const wsUrl = `${process.env.REACT_APP_WS_URL || 'ws://localhost:8000'}/ws/chat/${universityId}/${userId}/`;

        console.log(`🔌 Connecting to WebSocket: ${wsUrl}`);

        try {
            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = () => {
                console.log('✅ WebSocket connected');
                this.reconnectAttempts = 0;
                this.notifyStatus('connected');
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log('📨 WebSocket message received:', data);
                    this.notifyMessage(data);
                } catch (err) {
                    console.error('Failed to parse WebSocket message:', err);
                }
            };

            this.ws.onerror = (error) => {
                console.error('❌ WebSocket error:', error);
                this.notifyStatus('error');
            };

            this.ws.onclose = () => {
                console.log('🔌 WebSocket disconnected');
                this.notifyStatus('disconnected');
                this.attemptReconnect(universityId, userId);
            };
        } catch (err) {
            console.error('Failed to create WebSocket:', err);
            this.notifyStatus('error');
        }
    }

    attemptReconnect(universityId, userId) {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`🔄 Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
            setTimeout(() => {
                this.connect(universityId, userId);
            }, this.reconnectDelay);
        } else {
            console.error('❌ Max reconnection attempts reached');
            this.notifyStatus('failed');
        }
    }

    disconnect() {
        if (this.ws) {
            console.log('🛑 Closing WebSocket connection');
            this.ws.close();
            this.ws = null;
        }
    }

    send(message) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
            console.log('📤 WebSocket message sent:', message);
        } else {
            console.error('WebSocket is not connected');
        }
    }

    onMessage(handler) {
        this.messageHandlers.push(handler);
    }

    onStatus(handler) {
        this.statusHandlers.push(handler);
    }

    notifyMessage(data) {
        this.messageHandlers.forEach(handler => handler(data));
    }

    notifyStatus(status) {
        this.statusHandlers.forEach(handler => handler(status));
    }

    removeMessageHandler(handler) {
        this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
    }

    removeStatusHandler(handler) {
        this.statusHandlers = this.statusHandlers.filter(h => h !== handler);
    }
}

export default ChatWebSocket;
