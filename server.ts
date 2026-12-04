import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type FactionId = 'player' | 'rival_1' | 'rival_2' | 'rival_3';
const FACTION_SLOTS: FactionId[] = ['player', 'rival_1', 'rival_2', 'rival_3'];

interface ConnectedPlayer {
  clientId: string;
  ws: WebSocket;
  displayName: string;
  stateName: string;
  regionId: string;
  mmr: number;
  stars: number;
  equippedAbility: string;
  roomCode: string | null;
}

interface RoomMember {
  clientId: string;
  displayName: string;
  stateName: string;
  regionId: string;
  mmr: number;
  stars: number;
  equippedAbility: string;
  factionId: FactionId;
  ready: boolean;
  isHost: boolean;
}

interface GameRoom {
  code: string;
  mapId: string;
  status: 'WAITING' | 'STARTED';
  members: RoomMember[];
  createdAt: number;
}

interface QueueEntry {
  clientId: string;
  regionId: string;
  joinedAt: number;
  timer: NodeJS.Timeout;
}

const clients = new Map<string, ConnectedPlayer>();
const rooms = new Map<string, GameRoom>();
const regionalQueue = new Map<string, QueueEntry>();

function generateRoomCode(): string {
  const prefixes = ['RAJ', 'BHR', 'IND', 'DEK', 'SUR'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const digits = Math.floor(100 + Math.random() * 900);
  const code = `${prefix}${digits}`;
  return rooms.has(code) ? generateRoomCode() : code;
}

function safeSend(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room: GameRoom, payload: unknown, excludeClientId?: string) {
  for (const m of room.members) {
    if (excludeClientId && m.clientId === excludeClientId) continue;
    const c = clients.get(m.clientId);
    if (c) safeSend(c.ws, payload);
  }
}

function serializeRoom(room: GameRoom) {
  return {
    code: room.code,
    mapId: room.mapId,
    status: room.status,
    players: room.members.map((m) => ({
      clientId: m.clientId,
      displayName: m.displayName,
      stateName: m.stateName,
      regionId: m.regionId,
      factionId: m.factionId,
      ready: m.ready,
      isHost: m.isHost,
    })),
  };
}

function leaveCurrentRoom(player: ConnectedPlayer) {
  if (!player.roomCode) return;
  const room = rooms.get(player.roomCode);
  player.roomCode = null;
  if (!room) return;

  room.members = room.members.filter((m) => m.clientId !== player.clientId);
  if (room.members.length === 0) {
    rooms.delete(room.code);
    return;
  }

  if (!room.members.some((m) => m.isHost)) {
    room.members[0].isHost = true;
  }
  broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
}

function cancelQueue(clientId: string) {
  const existing = regionalQueue.get(clientId);
  if (existing) {
    clearTimeout(existing.timer);
    regionalQueue.delete(clientId);
  }
}

function launchRegionalMatch(matchedClientIds: string[]) {
  const validPlayers = matchedClientIds
    .map((id) => clients.get(id))
    .filter((p): p is ConnectedPlayer => Boolean(p));

  if (validPlayers.length === 0) return;

  const code = generateRoomCode();
  const room: GameRoom = {
    code,
    mapId: 'arena_akhand_bharat',
    status: 'STARTED',
    createdAt: Date.now(),
    members: validPlayers.slice(0, 4).map((p, idx) => ({
      clientId: p.clientId,
      displayName: p.displayName,
      stateName: p.stateName,
      regionId: p.regionId,
      mmr: p.mmr,
      stars: p.stars,
      equippedAbility: p.equippedAbility,
      factionId: FACTION_SLOTS[idx],
      ready: true,
      isHost: idx === 0,
    })),
  };

  rooms.set(code, room);
  for (const p of validPlayers.slice(0, 4)) {
    cancelQueue(p.clientId);
    leaveCurrentRoom(p);
    p.roomCode = code;
  }

  broadcastRoom(room, {
    type: 'match:started',
    roomCode: room.code,
    mapId: room.mapId,
    humans: room.members,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      activeRooms: rooms.size,
      activePlayers: clients.size,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req, socket, head) => {
    try {
      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      if (pathname === '/ws') {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    const clientId = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const player: ConnectedPlayer = {
      clientId,
      ws,
      displayName: 'Commander',
      stateName: 'Kerala',
      regionId: 'SOUTH',
      mmr: 1050,
      stars: 34,
      equippedAbility: 'AIRDROP',
      roomCode: null,
    };
    clients.set(clientId, player);
    safeSend(ws, { type: 'session:init', clientId });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'profile:sync') {
          if (typeof msg.displayName === 'string') player.displayName = msg.displayName.slice(0, 22);
          if (typeof msg.stateName === 'string') player.stateName = msg.stateName.slice(0, 30);
          if (typeof msg.regionId === 'string') player.regionId = msg.regionId.slice(0, 16);
          if (typeof msg.mmr === 'number') player.mmr = msg.mmr;
          if (typeof msg.stars === 'number') player.stars = msg.stars;
          if (typeof msg.equippedAbility === 'string') player.equippedAbility = msg.equippedAbility;
          return;
        }

        if (msg.type === 'room:create') {
          cancelQueue(clientId);
          leaveCurrentRoom(player);
          const code = generateRoomCode();
          const mapId = typeof msg.mapId === 'string' ? msg.mapId : 'arena_akhand_bharat';
          const room: GameRoom = {
            code,
            mapId,
            status: 'WAITING',
            createdAt: Date.now(),
            members: [
              {
                clientId,
                displayName: player.displayName,
                stateName: player.stateName,
                regionId: player.regionId,
                mmr: player.mmr,
                stars: player.stars,
                equippedAbility: player.equippedAbility,
                factionId: 'player',
                ready: true,
                isHost: true,
              },
            ],
          };
          rooms.set(code, room);
          player.roomCode = code;
          safeSend(ws, { type: 'room:state', room: serializeRoom(room) });
          return;
        }

        if (msg.type === 'room:join') {
          const code = String(msg.code || '').trim().toUpperCase();
          const room = rooms.get(code);
          if (!room) {
            safeSend(ws, { type: 'room:error', message: 'Room code not found' });
            return;
          }
          if (room.status !== 'WAITING') {
            safeSend(ws, { type: 'room:error', message: 'Match already in progress' });
            return;
          }
          if (room.members.length >= 4) {
            safeSend(ws, { type: 'room:error', message: 'Room is full (4/4)' });
            return;
          }

          cancelQueue(clientId);
          leaveCurrentRoom(player);

          const usedFactions = new Set(room.members.map((m) => m.factionId));
          const freeFaction = FACTION_SLOTS.find((f) => !usedFactions.has(f)) ?? 'rival_1';

          room.members.push({
            clientId,
            displayName: player.displayName,
            stateName: player.stateName,
            regionId: player.regionId,
            mmr: player.mmr,
            stars: player.stars,
            equippedAbility: player.equippedAbility,
            factionId: freeFaction,
            ready: true,
            isHost: false,
          });
          player.roomCode = room.code;
          broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
          return;
        }

        if (msg.type === 'room:set_map') {
          if (!player.roomCode) return;
          const room = rooms.get(player.roomCode);
          if (!room) return;
          const member = room.members.find((m) => m.clientId === clientId);
          if (!member?.isHost) return;
          if (typeof msg.mapId === 'string') {
            room.mapId = msg.mapId;
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
          }
          return;
        }

        if (msg.type === 'room:leave') {
          leaveCurrentRoom(player);
          return;
        }

        if (msg.type === 'room:start') {
          if (!player.roomCode) return;
          const room = rooms.get(player.roomCode);
          if (!room || room.status === 'STARTED') return;
          const member = room.members.find((m) => m.clientId === clientId);
          if (!member?.isHost) return;

          room.status = 'STARTED';
          broadcastRoom(room, {
            type: 'match:started',
            roomCode: room.code,
            mapId: room.mapId,
            humans: room.members,
          });
          return;
        }

        if (msg.type === 'queue:join') {
          cancelQueue(clientId);
          leaveCurrentRoom(player);
          const regionId = typeof msg.regionId === 'string' ? msg.regionId : player.regionId;
          player.regionId = regionId;

          // Prioritize same-region players waiting in queue first
          const sameRegionPeers = Array.from(regionalQueue.values())
            .filter((q) => q.regionId === regionId && q.clientId !== clientId)
            .map((q) => q.clientId);

          if (sameRegionPeers.length >= 3) {
            launchRegionalMatch([clientId, ...sameRegionPeers.slice(0, 3)]);
            return;
          }

          // Otherwise wait up to 3.0 seconds for same-region friends/players before launching seamlessly
          const timer = setTimeout(() => {
            const sameNow = Array.from(regionalQueue.values())
              .filter((q) => q.regionId === regionId && q.clientId !== clientId)
              .map((q) => q.clientId);
            const otherNow = Array.from(regionalQueue.values())
              .filter((q) => q.regionId !== regionId && q.clientId !== clientId)
              .map((q) => q.clientId);

            const picked = [clientId, ...sameNow, ...otherNow].slice(0, 4);
            launchRegionalMatch(picked);
          }, 2900);

          regionalQueue.set(clientId, {
            clientId,
            regionId,
            joinedAt: Date.now(),
            timer,
          });
          return;
        }

        if (msg.type === 'queue:cancel') {
          cancelQueue(clientId);
          return;
        }

        // Live match command relay across all human players in the room
        if (
          msg.type === 'match:dispatch' ||
          msg.type === 'match:ability' ||
          msg.type === 'match:emote'
        ) {
          if (!player.roomCode) return;
          const room = rooms.get(player.roomCode);
          if (!room) return;
          broadcastRoom(room, msg, clientId);
        }
      } catch {
        // Ignore malformed packets
      }
    });

    ws.on('close', () => {
      cancelQueue(clientId);
      leaveCurrentRoom(player);
      clients.delete(clientId);
    });
  });

  // Mount Vite middleware in dev or serve static production build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: {
          server,
          path: '/vite-hmr',
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Indian-States.io server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
