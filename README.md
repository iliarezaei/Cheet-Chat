# cheetchat 💬

> real-time terminal-style chat with voice calling — built by [Ilia Rezaei](https://github.com/iliarezaei) from Yazd, Iran 🇮🇷

```
user@cheetchat:~$ ./connect.sh --username ilia
> connecting to server...
✅ connected — 1 online
```

---

## Features

- **💬 Real-time group chat** — instant messaging over WebSocket
- **🎙️ Voice calls** — peer-to-peer audio via WebRTC (no server relay)
- **👥 Live user list** — see who's online, call anyone with one click
- **📱 PWA** — installable on Android & iOS, works like a native app
- **🌐 Fully Persian (RTL)** — UI and messages support right-to-left
- **🖥️ Terminal aesthetic** — dark hacker theme with JetBrains Mono

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Server | Node.js + Express |
| Real-time | WebSocket (`ws`) |
| Voice calls | WebRTC (peer-to-peer) |
| Frontend | Vanilla HTML/CSS/JS |
| Fonts | JetBrains Mono + Vazirmatn |
| Deploy | Docker / Render |

---

## Project Structure

```
cheetchat/
├── server/
│   └── index.js        # WebSocket server + WebRTC signaling
├── public/
│   ├── index.html      # full client (chat + voice + PWA)
│   ├── sw.js           # service worker (PWA cache)
│   ├── manifest.json   # PWA manifest
│   ├── icon-192.png
│   └── icon-512.png
├── Dockerfile
├── render.yaml
└── package.json
```

---

## Run Locally

**Requirements:** Node.js 18+

```bash
# 1. clone
git clone https://github.com/iliarezaei/cheetchat.git
cd cheetchat

# 2. install
npm install

# 3. run
npm start
# ✅ Server on http://localhost:3000
```

Open `http://localhost:3000` in two tabs to test chat and calls.

---

## Deploy on Render (free)

1. Push the repo to GitHub
2. Go to [render.com](https://render.com) → **New → Web Service**
3. Connect your GitHub repo
4. Render auto-detects the `Dockerfile` — just click **Deploy**
5. Your app will be live at `https://your-app-name.onrender.com`

> **Note:** Free tier on Render sleeps after 15 min of inactivity. The first request after sleep takes ~30 seconds to wake up.

---

## How It Works

### Chat
```
Client  ──[WebSocket]──►  Server  ──[broadcast]──►  All Clients
```
Each message goes to the server which broadcasts it to every connected user. Last 100 messages are kept in memory as chat history for new joiners.

### Voice Calls
```
Caller ──[call_request]──► Server ──[forward]──► Receiver
Caller ◄──[WebRTC offer/answer/ICE]──────────────► Receiver
         (signaling via server, audio peer-to-peer)
```
The server only forwards WebRTC signaling messages. The actual audio stream goes directly between the two users — no audio data touches the server.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP server port |
| `NODE_ENV` | — | Set to `production` on Render |

---

## Known Limitations

- Messages are in-memory only — restarting the server clears history
- No authentication — anyone with the URL can join
- Voice calls are 1-on-1 only (no group calls)
- Free Render tier sleeps after 15 min inactivity

---

## Author

**Ilia Rezaei**
📍 Yazd, Iran

---

## License

MIT
