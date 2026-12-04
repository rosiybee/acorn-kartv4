// 도토리 숲 카트 - 방/카운트다운/순위를 관리하는 WebSocket 서버
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const { Collider } = require('./public/collide.js');
const { PHYS, makeTrack } = require('./public/physics.js');
const PUB = path.join(__dirname, 'public'), PORT = process.env.PORT || 3000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const SKINS = ['acorn', 'strawberry', 'teacup', 'mushroom', 'lemon', 'blueberry'], MAXP = 6;
// 맵 목록은 public/maps.js 와 항상 같게 유지 (파일에서 직접 읽음)
const TRACKS = require('vm').runInNewContext(fs.readFileSync(path.join(PUB, 'maps.js'), 'utf8') + ';TRACKS'), MAPS = Object.keys(TRACKS);
const num = (v, m) => { v = +v; return Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0; };

const server = http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400); return r.end(); }
  if (u === '/healthz') return r.end('ok');
  if (u === '/') u = '/index.html';
  const f = path.join(PUB, path.normalize(u));
  if (!f.startsWith(PUB)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); return r.end('not found'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d);
  });
});

const rooms = new Map();
let nid = 1;
const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
const bcast = (r, m, except) => r.players.forEach(p => p.ws !== except && send(p.ws, m));
const info = r => ({ t: 'room', code: r.code, host: r.host, phase: r.phase,
  players: r.players.map(p => ({ id: p.id, name: p.name, skin: p.skin, vote: p.vote || null })) });
const newCode = () => { let c; do { c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join(''); } while (rooms.has(c)); return c; };

function end(r) {
  if (r.phase !== 'race') return;
  r.phase = 'results'; clearTimeout(r.timer);
  const list = [...r.players]
    .sort((a, b) => a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.p - a.p)
    .map(p => ({ id: p.id, name: p.name, time: p.fin || null }));
  bcast(r, { t: 'results', list });
}

const wss = new WebSocketServer({ server, maxPayload: 2048 });
wss.on('connection', ws => {
  ws.alive = true; ws.on('pong', () => ws.alive = true);
  let room = null, me = null, tokens = 120, tokT = Date.now(), dropped = 0;
  ws.on('message', raw => {
    // 메시지 폭주 방지: 초당 60개(순간 120개)까지만 처리
    const now0 = Date.now(); tokens = Math.min(120, tokens + (now0 - tokT) * .06); tokT = now0;
    if (tokens < 1) { if (++dropped > 400) ws.terminate(); return; } tokens--;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'create' || m.t === 'join') {
      if (room) return;
      const name = String(m.name || '').trim().slice(0, 10) || '이름없음';
      if (m.t === 'create') {
        room = { code: newCode(), players: [], host: 0, phase: 'lobby', startAt: 0, timer: null, col: new Collider(), N: 0 };
        rooms.set(room.code, room);
      } else {
        const r = rooms.get(String(m.room || '').toUpperCase());
        if (!r) return send(ws, { t: 'err', msg: '방을 찾을 수 없어요. 링크를 다시 확인해 주세요.' });
        if (r.phase !== 'lobby') return send(ws, { t: 'err', msg: '이미 경주가 시작된 방이에요.' });
        if (r.players.length >= MAXP) return send(ws, { t: 'err', msg: '방이 가득 찼어요 (최대 6명).' });
        room = r;
      }
      me = { id: nid++, ws, name, skin: SKINS.find(k => !room.players.some(p => p.skin === k)) || SKINS[0], p: 0, fin: 0 };
      room.players.push(me);
      if (m.t === 'create') room.host = me.id;
      send(ws, { t: 'hi', id: me.id }); bcast(room, info(room));
      return;
    }
    if (!room || !me) return;
    switch (m.t) {
      case 's': {
        if (room.phase !== 'race' && room.phase !== 'results') return;
        me.p = num(m.p, 1e6);
        const x = num(m.x, 3000), y = num(m.y, 3000), vx = num(m.vx, 900), vy = num(m.vy, 900), kx = num(m.kx, 900), ky = num(m.ky, 900), a = num(m.a, 100);
        bcast(room, { t: 's', id: me.id, x, y, a, p: me.p, d: m.d | 0, b: m.b | 0, vx, vy, kx, ky, av: num(m.av, 6), og: m.og | 0 }, ws);
        room.col.report(me.id, { x, y, a, vx, vy, kx, ky, bo: m.b, skin: me.skin, ack: m.ak }, Date.now());   // 충돌 판정용 (서버가 충돌을 한 번만 확정)
        break;
      }
      case 'vote':
        if (room.phase !== 'lobby' || !MAPS.includes(m.map)) return;
        me.vote = m.map; bcast(room, info(room));
        break;
      case 'start': {
        if (room.host !== me.id || room.phase !== 'lobby') return;
        room.phase = 'race'; room.startAt = Date.now() + 4500; room.col = new Collider();
        const slots = {};
        room.players.forEach((p, i) => { slots[p.id] = i; p.fin = 0; p.p = 0; });
        const tally = {}; MAPS.forEach(k => tally[k] = 0);
        room.players.forEach(p => { if (p.vote) tally[p.vote]++; });
        const top = Math.max(...Object.values(tally)), cand = MAPS.filter(k => tally[k] === top);
        const map = cand[Math.random() * cand.length | 0]; // 최다 득표 맵 (동률/무투표면 그 중 무작위)
        room.N = makeTrack(TRACKS[map]).N;
        bcast(room, { t: 'start', in: 4500, slots, map, tally });
        break;
      }
      case 'fin': {
        if ((room.phase !== 'race' && room.phase !== 'results') || me.fin) return;
        const time = Date.now() - room.startAt;
        if (time < 8000) return; // 말이 안 되는 기록 무시
        if (room.N && me.p < PHYS.LAPS * room.N - 12) return; // 3바퀴를 달린 것으로 보고되지 않았으면 무시
        me.fin = time;
        const place = room.players.filter(p => p.fin).length;
        bcast(room, { t: 'fin', id: me.id, time, place });
        if (room.players.every(p => p.fin)) end(room);
        else if (place === 1) room.timer = setTimeout(() => end(room), 60000); // 1등 후 60초 뒤 마감
        break;
      }
      case 'reset':
        if (room.host !== me.id || room.phase === 'lobby') return;
        clearTimeout(room.timer); room.phase = 'lobby'; room.players.forEach(p => p.vote = null); bcast(room, info(room));
        break;
    }
  });
  ws.on('close', () => {
    if (!room || !me) return;
    room.players = room.players.filter(p => p !== me); room.col.remove(me.id);
    if (!room.players.length) { clearTimeout(room.timer); rooms.delete(room.code); return; }
    if (room.host === me.id) room.host = room.players[0].id;
    bcast(room, { t: 'left', id: me.id }); bcast(room, info(room));
    if (room.phase === 'race' && room.players.every(p => p.fin)) end(room);
  });
});
setInterval(() => wss.clients.forEach(w => { if (!w.alive) return w.terminate(); w.alive = false; w.ping(); }), 25000);
// 충돌 판정: 초당 30번. 서버가 각 충돌을 한 번만 확정하고, 관련된 모든 카트에게 같은 결과를 보냄
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if ((r.phase !== 'race' && r.phase !== 'results') || now < r.startAt || r.players.length < 2) continue;
    for (const h of r.col.tick(now)) bcast(r, { t: 'hit', ...h });
  }
}, 33);
server.listen(PORT, () => console.log('🍄 도토리 숲 카트 서버: http://localhost:' + PORT));
