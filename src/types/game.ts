export interface Point {
  x: number;
  y: number;
}

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'bn' | 'ml';

export type IndianRegionId =
  | 'SOUTH'
  | 'NORTH'
  | 'WEST'
  | 'EAST'
  | 'CENTRAL'
  | 'NORTHEAST';

export type FestiveEventId = 'NONE' | 'DIWALI' | 'HOLI' | 'HARVEST';

export type FactionId = 'neutral' | 'player' | 'rival_1' | 'rival_2' | 'rival_3';

export type EmblemType = 'PEACOCK' | 'LION' | 'TIGER' | 'ELEPHANT' | 'FORT';

export type ProjectileStyle = 'GARUDA_DART' | 'SURYA_ORB' | 'CRESCENT_WAVE' | 'SPEAR_NODE';

export type ActiveAbilityType = 'AIRDROP' | 'SPEED_SURGE' | 'SHIELD';

export type EmoteType = 'FIRE' | 'ANGRY' | 'SHOCKED' | 'HAPPY' | 'CLAP';

export type StructureType = 'standard_base' | 'turret_base' | 'slow_field_hub';

export type MusicTheme = 'CLASSICAL_SITAR' | 'FESTIVE_DHOL' | 'CARNATIC_VEENA';

export interface FactionPalette {
  id: FactionId;
  name: string;
  baseHex: string;
  lightHex: string;
  darkHex: string;
  strokeHex: string;
  emblem: EmblemType;
  projectile: ProjectileStyle;
}

export interface MapNodeTemplate {
  id: string;
  label: string;
  ownerId: FactionId;
  center: Point;
  polygon: Point[];
  initialTroops: number;
  structureType?: StructureType;
  radarRadius?: number;
  slowRadius?: number;
}

export interface HazardZoneTemplate {
  id: string;
  type: 'RADAR_TURRET' | 'SLOW_FIELD';
  associatedNodeId?: string;
  center: Point;
  radius: number;
  fireRate?: number;
  speedMultiplier?: number;
}

export interface MapDefinition {
  id: string;
  levelNumber: number;
  nameKey: string;
  fallbackName: string;
  regionLabel: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'ARENA';
  mode: 'CAMPAIGN' | 'PVP_ARENA' | 'FESTIVE';
  viewBox: { width: number; height: number };
  nodes: MapNodeTemplate[];
  hazards: HazardZoneTemplate[];
  neutralGrowthRate?: number;
  rewardCoins: number;
  backdropPolygons?: Point[][];
}

export interface PolygonMapNode {
  id: string;
  label: string;
  ownerId: FactionId;
  center: Point;
  polygon: Point[];
  troopCount: number;
  maxNativeCap: number;
  productionRate: number;
  productionAccumulator: number;
  structureType: StructureType;
  shieldUntil: number;
  captureFlash: number;
}

export interface HazardZone {
  id: string;
  type: 'RADAR_TURRET' | 'SLOW_FIELD';
  associatedNodeId?: string;
  center: Point;
  radius: number;
  fireRate: number;
  lastFireTimestamp: number;
  scanAngle: number;
  speedMultiplier: number;
}

export interface TroopUnit {
  id: string;
  ownerId: FactionId;
  sourceNodeId: string;
  targetNodeId: string;
  position: Point;
  velocity: Point;
  baseSpeed: number;
  currentSpeed: number;
  distanceRemaining: number;
  isAlive: boolean;
  isSlowed: boolean;
  angle: number;
}

export interface QueuedDispatch {
  ownerId: FactionId;
  sourceNodeId: string;
  targetNodeId: string;
  remainingUnits: number;
  nextSpawnTime: number;
}

export interface TracerEffect {
  id: string;
  from: Point;
  to: Point;
  color: string;
  createdAt: number;
  duration: number;
}

export interface ParticleBurst {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface AirdropPlane {
  id: string;
  ownerId: FactionId;
  start: Point;
  end: Point;
  progress: number;
  targetNodeIds: string[];
  droppedNodeIds: string[];
}

export interface FloatingEmote {
  id: string;
  ownerId: FactionId;
  emote: EmoteType;
  position: Point;
  createdAt: number;
}

export interface MatchParticipant {
  id: string;
  factionId: FactionId;
  displayName: string;
  stateName: string;
  regionId: IndianRegionId;
  avatarInitials: string;
  avatarBg: string;
  mmr: number;
  stars: number;
  equippedAbility: ActiveAbilityType;
  /** @internal Never display in UI */
  _isAutonomous: boolean;
  _personality?: 'RUSHER' | 'FLANKER' | 'CONSOLIDATOR' | 'OPPORTUNIST';
  _reactionDelayMs?: number;
}

export interface ActiveBoosterSelection {
  extraBase: boolean;
  doubleProduction: boolean;
  doubleSpeed: boolean;
}

export interface GeneralItem {
  id: string;
  name: string;
  title: string;
  region: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  emblem: EmblemType;
  bonusLabel: string;
  garrisonBonus: number;
  productionBonus: number;
  speedBonus: number;
  unlockCostCoins: number;
  accentHex: string;
}

export interface QuestItem {
  id: string;
  titleKey: string;
  fallbackTitle: string;
  targetCount: number;
  currentCount: number;
  rewardStars: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface PlayerProfile {
  displayName: string;
  stateName: string;
  regionId: IndianRegionId;
  language: LanguageCode;
  playerColorKey: 'PEACOCK_BLUE' | 'SAFFRON_GOLD' | 'CRIMSON_RED' | 'EMERALD_TEAL';
  levelUnlocked: number;
  mmr: number;
  stars: number;
  coins: number;
  gems: number;
  upgradeTokens: number;
  permanentUpgrades: {
    garrisonLevel: number;
    productionLevel: number;
    capacityLevel: number;
  };
  equippedGeneralId: string;
  unlockedGeneralIds: string[];
  equippedAbility: ActiveAbilityType;
  activeFestival: FestiveEventId;
  festivePoints: number;
  festiveClaimedMilestones: number[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicTheme: MusicTheme;
  lowDataMode: boolean;
  quests: QuestItem[];
  stats: {
    matchesWon: number;
    matchesPlayed: number;
    basesCaptured: number;
    unitsEliminated: number;
  };
}

export type AppView =
  | 'ONBOARDING'
  | 'HUB'
  | 'MATCHMAKING'
  | 'FRIEND_LOBBY'
  | 'BATTLE';

export interface FriendRoomPlayer {
  clientId: string;
  displayName: string;
  stateName: string;
  regionId: IndianRegionId;
  factionId: FactionId;
  ready: boolean;
  isHost: boolean;
}

export interface FriendRoomState {
  code: string;
  mapId: string;
  status: 'WAITING' | 'STARTED';
  players: FriendRoomPlayer[];
}
