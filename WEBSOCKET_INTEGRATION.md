# 🚀 Real-Time Chat WebSocket Integration

## ✅ Amalga oshirilgan o'zgarishlar

### 1. **Polling o'rniga WebSocket**
- ❌ Har 2 soniyada HTTP so'rov yuborish o'chirildi
- ✅ Real-time WebSocket ulanishi qo'shildi
- ✅ Avtomatik reconnection mexanizmi

### 2. **Sender rolini to'g'rilash**
- Super Admin xabarlari endi to'g'ri ko'rsatiladi (o'ng tomonda, ko'k rangda)
- Foydalanuvchi xabarlari chap tomonda, oq rangda
- `msg.sender.role === 'super_admin'` orqali ajratiladi

### 3. **WebSocket Status Indikatori**
- 🟢 **LIVE** - Ulanish faol
- 🟡 **CONNECTING...** - Ulanmoqda
- 🔴 **ERROR** - Xatolik

## 📁 Yangi fayllar

### `src/utils/ChatWebSocket.js`
WebSocket ulanishini boshqaruvchi class:
- Auto-reconnection (5 marta urinadi)
- Message va status handler'lar
- Clean disconnect

## ⚙️ Backend sozlamalari

Backend'da quyidagi REST API endpoint'larni qo'shish kerak:

### 1. **Get Chat Rooms**
```
GET /chat/rooms/?user_id={current_user_id}
```

**Response:**
```json
{
  "rooms": [
    {
      "id": 1,
      "university": {
        "id": 15,
        "name": "Renessans ta'lim universiteti",
        "logo": "http://..."
      },
      "last_message": "sss",
      "last_message_time": "10:30",
      "last_message_date": "25.12.2025",
      "unread_count": 3,
      "has_unread": true,
      "updated_at": "2025-12-25T10:30:00Z"
    }
  ],
  "total": 2,
  "total_unread": 3
}
```

### 2. **Get Messages**
```
GET /api/chat/{id}/messages/
```

**Response:**
```json
{
  "messages": [
    {
      "id": 123,
      "content": "Salom!",
      "sender": {
        "id": 1,
        "role": "super_admin",
        "email": "admin@example.com"
      },
      "type": "text",
      "image": null,
      "created_at": "2025-12-25 18:15:00",
      "timestamp": "2025-12-25T18:15:00.123456Z"
    }
  ]
}
```

### 3. **Send Message**
```
POST /api/chat/{id}/messages/
```

**Request:**
```json
{
  "sender_id": 1,
  "content": "Salom!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 124,
    "content": "Salom!",
    "sender": {
      "id": 1,
      "role": "super_admin",
      "email": "admin@example.com"
    },
    "type": "text",
    "created_at": "2025-12-25 18:16:00",
    "timestamp": "2025-12-25T18:16:00.123456Z"
  }
}
```

### 4. **Mark as Read**
```
PUT /api/chat/{id}/read/
```

**Response:**
```json
{
  "success": true,
  "message": "Messages marked as read"
}
```

### 5. **Get New Messages (Polling)**
```
GET /api/chat/{id}/new/?since=2025-12-25T18:15:00.123456Z
```

**Response:**
```json
{
  "count": 1,
  "new_messages": [
    {
      "id": 125,
      "content": "Yangi xabar",
      "sender": {
        "id": 2,
        "role": "user"
      },
      "type": "text",
      "created_at": "2025-12-25 18:17:00",
      "timestamp": "2025-12-25T18:17:00.123456Z"
    }
  ]
}
```

### 6. **Upload Image**
```
POST /api/chat/{id}/upload/
Content-Type: multipart/form-data
```

**Request:**
```
sender_id: 1
image: [file]
caption: "Screenshot" (optional)
```

## 🔧 Frontend sozlamalari

1. `.env` faylini yarating:
```bash
cp .env.example .env
```

2. WebSocket URL'ni sozlang:
```env
REACT_APP_WS_URL=ws://localhost:8000
# yoki production uchun:
# REACT_APP_WS_URL=wss://your-backend.com
```

## 🧪 Sinash

1. Ikki xil brauzer oynasini oching
2. Birida foydalanuvchi, ikkinchisida Super Admin sifatida kiring
3. Xabar yuboring
4. Ikkinchi oynada xabar bir zumda paydo bo'lishi kerak
5. Console'da (F12) WebSocket loglarini ko'ring:
   - `🔌 Connecting to WebSocket...`
   - `✅ WebSocket connected`
   - `📨 New message via WebSocket...`

## 📊 Afzalliklari

| Polling | WebSocket |
|---------|-----------|
| Har 2 soniyada so'rov | Faqat xabar kelganda |
| Server yuklamasi yuqori | Server yuklamasi past |
| 2 soniya kechikish | Real-time (0ms) |
| Batareya sarfi ko'p | Batareya sarfi kam |

## 🐛 Debugging

Browser Console'da quyidagi loglarni ko'rasiz:

```
🔌 Connecting to WebSocket: ws://localhost:8000/ws/chat/15/1/
✅ WebSocket connected
📨 New message via WebSocket: {...}
🛑 Closing WebSocket connection
```

Agar xatolik bo'lsa:
```
❌ WebSocket error: ...
🔄 Reconnecting... Attempt 1/5
```

## ⚠️ Muhim eslatmalar

1. Backend WebSocket server ishlab turishi kerak
2. CORS sozlamalari to'g'ri bo'lishi kerak
3. Production'da `wss://` (SSL) ishlatish tavsiya etiladi
4. Firewall WebSocket ulanishlariga ruxsat berishi kerak

## 🔄 Eski koddan yangi kodga o'tish

### Eski (Polling):
```javascript
setInterval(() => {
  apiChat.getNewMessages(...)
}, 2000);
```

### Yangi (WebSocket):
```javascript
const ws = new ChatWebSocket();
ws.onMessage((data) => {
  setMessages(prev => [...prev, data.message]);
});
ws.connect(universityId, userId);
```

## 📞 Qo'llab-quvvatlash

Muammolar yuzaga kelsa:
1. Browser Console'ni tekshiring
2. Network tab'da WebSocket ulanishini ko'ring
3. Backend loglarini tekshiring
