// WebSocket lobby + auction host. Run: npm i && npm start  (PORT env, default 8080)
import { WebSocketServer } from 'ws';
import { createServer } from 'http'; import { readFileSync } from 'fs';
import { Auction, BID_SECONDS } from './auction.js';
const MIN = 2, MAX = 20, LOBBY_WAIT = 20000;
const http = createServer((q, s) => { s.setHeader('content-type','text/html');
  s.end(readFileSync(new URL('../client/index.html', import.meta.url))); });
const wss = new WebSocketServer({ server: http });
let lobby = new Map(), match = null, lobbyTimer = null, nid = 1;
const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
const all = (m) => lobby.forEach((p) => send(p.ws, m));
const names = () => [...lobby].map(([id, p]) => ({ id, name: p.name }));

function lobbyUpdate() { all({ t: 'lobby', players: names(), max: MAX });
  if (match) return;
  if (lobby.size >= MAX) startMatch();
  else if (lobby.size >= MIN && !lobbyTimer) lobbyTimer = setTimeout(startMatch, LOBBY_WAIT);
}
function startMatch() {
  clearTimeout(lobbyTimer); lobbyTimer = null; if (lobby.size < MIN) return;
  match = { auction: new Auction([...lobby.keys()]), timer: null };
  all({ t: 'start', players: names() }); setTimeout(round, 1500);
}
function round() {
  const au = match.auction;
  if (!au.nextRound()) { all({ t: 'auction_done', state: au.snapshot() }); match = null; lobby.clear(); return; }
  all({ t: 'round', state: au.snapshot(), seconds: BID_SECONDS });
  clearTimeout(match.timer);
  match.timer = setTimeout(endRound, BID_SECONDS * 1000);
  if (au.isOver()) endRound();
}
function endRound() {
  clearTimeout(match.timer); const r = match.auction.resolve();
  all({ t: 'result', result: r, state: match.auction.snapshot() }); setTimeout(round, 3000);
}
wss.on('connection', (ws) => {
  const id = 'p' + nid++; let joined = false;
  ws.on('message', (raw) => { let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join' && !joined && !match && lobby.size < MAX) {
      joined = true; lobby.set(id, { ws, name: String(m.name || 'Player').slice(0, 16) });
      send(ws, { t: 'welcome', id }); lobbyUpdate(); }
    else if (match && lobby.has(id)) { const au = match.auction; let r;
      if (m.t === 'bid') r = au.bid(id, m.amount, lobby.has(m.recipient) ? m.recipient : id);
      else if (m.t === 'pass') r = au.pass(id);
      if (r !== 'ok') return r && send(ws, { t: 'error', code: r });
      all({ t: 'update', state: au.snapshot() }); if (au.isOver()) endRound(); } });
  ws.on('close', () => { // disconnected players auto-pass; match continues
    if (match && lobby.has(id)) { const au = match.auction; au.pass(id);
      if (au.current && au.isOver()) endRound(); }
    else lobby.delete(id); if (!match) lobbyUpdate(); });
});
http.listen(process.env.PORT || 8080, () => console.log('Auction Arena on :' + (process.env.PORT || 8080)));
