const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/ws' });

app.use(express.static(path.join(__dirname, '../public')));

const users = new Map();
const messages = [];
const COLORS = ['#FF6B6B','#4ECDC4','#45B7D1','#96CEB4','#FFEAA7','#DDA0DD','#98D8C8','#F7DC6F','#BB8FCE','#85C1E9'];

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(c => { if (c.readyState === WebSocket.OPEN) c.send(msg); });
}

function sendTo(targetId, data) {
  wss.clients.forEach(c => {
    const u = users.get(c);
    if (u && u.id === targetId && c.readyState === WebSocket.OPEN)
      c.send(JSON.stringify(data));
  });
}

function broadcastUsers() {
  const list = Array.from(users.values()).map(u => ({ id: u.id, name: u.name, color: u.color }));
  broadcast({ type: 'users', users: list });
}

wss.on('connection', (ws) => {
  const userId = Math.random().toString(36).slice(2, 8);
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];

  ws.on('message', (raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return; }

    if (data.type === 'join') {
      const name = (data.name || 'Guest').slice(0, 20).trim();
      users.set(ws, { id: userId, name, color });
      ws.send(JSON.stringify({ type: 'init', id: userId, color, history: messages }));
      broadcast({ type: 'system', text: `${name} وارد شد`, time: Date.now() });
      broadcastUsers();
    }

    else if (data.type === 'msg') {
      const user = users.get(ws);
      if (!user) return;
      const msg = { type: 'msg', id: userId, name: user.name, color: user.color,
        text: (data.text || '').slice(0, 500), time: Date.now() };
        messages.push(msg);
        if (messages.length > 100) messages.shift();
        broadcast(msg);
    }

    // WebRTC Signaling — فقط forward میکنیم
    else if (['call_request','call_response','webrtc_offer','webrtc_answer','webrtc_ice','call_end'].includes(data.type)) {
      const user = users.get(ws);
      if (!user) return;
      sendTo(data.targetId, { ...data, fromId: userId, fromName: user.name });
    }
  });

  ws.on('close', () => {
    const user = users.get(ws);
    if (user) {
      broadcast({ type: 'system', text: `${user.name} خارج شد`, time: Date.now() });
      users.delete(ws);
      broadcastUsers();
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ Server on http://localhost:${PORT}`));
