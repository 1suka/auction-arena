# Auction Arena (Stages 1-3)
Run: `npm i && npm start`, open http://localhost:8080 in 2+ browser tabs/devices.
Deploy: any Node host with WebSocket support (Render, Fly.io, VPS); set PORT. Use wss:// behind TLS.
Files: server/auction.js (rules), server/server.js (lobby/WebSocket), server/abilities.js, client/index.html.
Tested: auction rules unit test (`npm test`). Not yet tested: multiple real clients.
