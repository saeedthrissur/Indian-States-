import {
  ActiveAbilityType,
  EmoteType,
  FactionId,
  FriendRoomState,
  PlayerProfile,
} from '../types/game';

export interface ServerHumanMember {
  clientId: string;
  displayName: string;
  stateName: string;
  regionId: PlayerProfile['regionId'];
  mmr: number;
  stars: number;
  equippedAbility: ActiveAbilityType;
  factionId: FactionId;
  isHost: boolean;
}

export interface MatchStartedEvent {
  roomCode: string;
  mapId: string;
  humans: ServerHumanMember[];
}

export interface RemoteDispatchEvent {
  factionId: FactionId;
  sourceNodeIds: string[];
  targetNodeId: string;
}

export interface RemoteAbilityEvent {
  factionId: FactionId;
  abilityType: ActiveAbilityType;
}

export interface RemoteEmoteEvent {
  factionId: FactionId;
  emote: EmoteType;
}

type ListenerMap = {
  onRoomState?: (room: FriendRoomState) => void;
  onRoomError?: (message: string) => void;
  onMatchStarted?: (payload: MatchStartedEvent) => void;
  onRemoteDispatch?: (payload: RemoteDispatchEvent) => void;
  onRemoteAbility?: (payload: RemoteAbilityEvent) => void;
  onRemoteEmote?: (payload: RemoteEmoteEvent) => void;
  onConnectionChange?: (connected: boolean) => void;
};

class MultiplayerClient {
  private ws: WebSocket | null = null;
  private clientId: string | null = null;
  private connected = false;
  private listeners: ListenerMap = {};
  private reconnectTimer: number | null = null;
  private latestProfile: PlayerProfile | null = null;

  public setListeners(next: ListenerMap) {
    this.listeners = { ...this.listeners, ...next };
  }

  public getClientId(): string | null {
    return this.clientId;
  }

  public isConnected(): boolean {
    return this.connected && this.ws?.readyState === WebSocket.OPEN;
  }

  public connect(profile: PlayerProfile) {
    this.latestProfile = profile;
    if (
      profile.lowDataMode ||
      (typeof window !== 'undefined' &&
        (window.location.hostname.endsWith('.github.io') || window.location.protocol === 'file:'))
    ) {
      this.disconnect();
      return;
    }
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      this.syncProfile(profile);
      return;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.connected = true;
        this.listeners.onConnectionChange?.(true);
        if (this.latestProfile) {
          this.syncProfile(this.latestProfile);
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'session:init') {
            this.clientId = msg.clientId;
          } else if (msg.type === 'room:state') {
            this.listeners.onRoomState?.(msg.room);
          } else if (msg.type === 'room:error') {
            this.listeners.onRoomError?.(msg.message);
          } else if (msg.type === 'match:started') {
            this.listeners.onMatchStarted?.(msg);
          } else if (msg.type === 'match:dispatch') {
            this.listeners.onRemoteDispatch?.(msg);
          } else if (msg.type === 'match:ability') {
            this.listeners.onRemoteAbility?.(msg);
          } else if (msg.type === 'match:emote') {
            this.listeners.onRemoteEmote?.(msg);
          }
        } catch {
          // Ignore malformed incoming messages
        }
      };

      ws.onclose = () => {
        this.connected = false;
        this.listeners.onConnectionChange?.(false);
        this.ws = null;
        if (!this.latestProfile?.lowDataMode) {
          if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
          this.reconnectTimer = window.setTimeout(() => {
            if (this.latestProfile && !this.latestProfile.lowDataMode) {
              this.connect(this.latestProfile);
            }
          }, 4000);
        }
      };

      ws.onerror = () => {
        // Silent graceful fallback for offline / weak rural networks
      };
    } catch {
      this.connected = false;
    }
  }

  public disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.listeners.onConnectionChange?.(false);
  }

  private send(payload: unknown): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify(payload));
    return true;
  }

  public syncProfile(profile: PlayerProfile) {
    this.latestProfile = profile;
    this.send({
      type: 'profile:sync',
      displayName: profile.displayName,
      stateName: profile.stateName,
      regionId: profile.regionId,
      mmr: profile.mmr,
      stars: profile.stars,
      equippedAbility: profile.equippedAbility,
    });
  }

  public createRoom(mapId: string): boolean {
    return this.send({ type: 'room:create', mapId });
  }

  public joinRoom(code: string): boolean {
    return this.send({ type: 'room:join', code });
  }

  public setRoomMap(mapId: string): boolean {
    return this.send({ type: 'room:set_map', mapId });
  }

  public startRoomMatch(): boolean {
    return this.send({ type: 'room:start' });
  }

  public leaveRoom() {
    this.send({ type: 'room:leave' });
  }

  public joinRegionalQueue(regionId: string): boolean {
    return this.send({ type: 'queue:join', regionId });
  }

  public cancelRegionalQueue() {
    this.send({ type: 'queue:cancel' });
  }

  public sendDispatch(factionId: FactionId, sourceNodeIds: string[], targetNodeId: string) {
    this.send({ type: 'match:dispatch', factionId, sourceNodeIds, targetNodeId });
  }

  public sendAbility(factionId: FactionId, abilityType: ActiveAbilityType) {
    this.send({ type: 'match:ability', factionId, abilityType });
  }

  public sendEmote(factionId: FactionId, emote: EmoteType) {
    this.send({ type: 'match:emote', factionId, emote });
  }
}

export const multiplayerClient = new MultiplayerClient();
