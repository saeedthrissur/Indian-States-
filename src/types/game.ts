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

export type FestiveEventId =
  | 'NONE'
  | 'EID'
  | 'CHRISTMAS'
  | 'GURPURAB'
  | 'BUDDHA_PURNIMA'
  | 'DIWALI'
  | 'HOLI'
  | 'HARVEST';

export type FactionId = 'neutral' | 'player' | 'rival_1' | 'rival_2' | 'rival_3';

export type EmblemType = 'PEACOCK' | 'LION' | 'TIGER' | 'ELEPHANT' | 'FORT';

export type DistrictSymbolCategory =
  | 'ALL'
  | 'FAITH'
  | 'POLITICAL'
  | 'HOUSES'
  | 'FLOWERS'
  | 'FUN';

export type DistrictSymbolId =
  | 'STAR'
  | 'CRESCENT'
  | 'OM'
  | 'CROSS'
  | 'KHANDA'
  | 'DHARMA_WHEEL'
  | 'PEACE_DOVE'
  | 'DIYA'
  | 'PRAYER_HANDS'
  | 'HAMMER_SICKLE'
  | 'HAND_PALM'
  | 'LOTUS'
  | 'ELEPHANT_PARTY'
  | 'BICYCLE'
  | 'RISING_SUN'
  | 'TWO_LEAVES'
  | 'BROOM'
  | 'TORCH_FLAME'
  | 'HOUSE'
  | 'HOME_GARDEN'
  | 'FORT_CASTLE'
  | 'CIVIC_HALL'
  | 'CITY_TOWER'
  | 'HIBISCUS'
  | 'CHERRY_BLOSSOM'
  | 'SUNFLOWER'
  | 'ROSE'
  | 'TULIP'
  | 'BOUQUET'
  | 'HEART_RED'
  | 'CROWN'
  | 'SHIELD'
  | 'TROPHY';

export type BulletCategory =
  | 'BULLET'
  | 'MISSILE'
  | 'SOLDIERS'
  | 'PILGRIMS'
  | 'FOLLOWERS'
  | 'MONEY'
  | 'PEACE_ENVOYS';

export type BulletSymbolId =
  | 'DART'
  | 'BULLET_ROUND'
  | 'MISSILE_ROCKET'
  | 'SOLDIER_HELMET'
  | 'PILGRIM_WALKER'
  | 'FOLLOWER_BADGE'
  | 'MONEY_COIN'
  | 'STAR_SHOT'
  | 'CRESCENT_SHOT'
  | 'HEART_PULSE'
  | 'PEACE_WING'
  | 'LIGHTNING_BOLT'
  | 'HOUSE_UNIT'
  | 'FLOWER_UNIT'
  | 'ROSE_UNIT'
  | 'FLAME_UNIT';

export type ForeignAidTargetMode = 'SELECTED' | 'ALL_CONQUERED';

export type MatchFormat = 'SOLO' | 'DUEL_1V1' | 'ARENA_4P' | 'TEAM_2V2';

export type MatchDurationMode =
  | 'STATE_CONQUEST'
  | 'BLITZ_5M'
  | 'INSTANT_PLAY'
  | 'SEASON_INDIA';

export type RankTierId =
  | 'BRONZE_1'
  | 'BRONZE_2'
  | 'BRONZE_3'
  | 'SILVER_1'
  | 'SILVER_2'
  | 'SILVER_3'
  | 'GOLD_1'
  | 'GOLD_2'
  | 'GOLD_3'
  | 'PLATINUM_1'
  | 'PLATINUM_2'
  | 'DIAMOND_1'
  | 'BHARAT_SAMRAT';

export type PlayerColorKey =
  | 'PEACOCK_BLUE'
  | 'EMERALD_GREEN'
  | 'SAFFRON_ORANGE'
  | 'CRIMSON_RED'
  | 'ROYAL_PURPLE'
  | 'TEAL_LAGOON'
  | 'ROSE_MAGENTA'
  | 'AMBER_GOLD'
  | 'INDIGO_NAVY'
  | 'CHARCOAL_SLATE';

export type ProjectileStyle = 'GARUDA_DART' | 'SURYA_ORB' | 'CRESCENT_WAVE' | 'SPEAR_NODE';

export type ActiveAbilityType = 'AIRDROP' | 'SPEED_SURGE' | 'SHIELD';

export type EmoteType = 'FIRE' | 'ANGRY' | 'SHOCKED' | 'HAPPY' | 'CLAP';

export type StructureType = 'standard_base' | 'turret_base' | 'slow_field_hub';

export type MusicTheme = 'CLASSICAL_SITAR' | 'FESTIVE_DHOL' | 'CARNATIC_VEENA';

export interface FactionPalette {
  id: FactionId;
  name: string;
  teamId: string;
  baseHex: string;
  lightHex: string;
  darkHex: string;
  strokeHex: string;
  emblem: EmblemType;
  districtSymbol: DistrictSymbolId;
  customDistrictEmoji?: string;
  bulletSymbol: BulletSymbolId;
  customBulletEmoji?: string;
  bulletColorHex: string;
  projectile: ProjectileStyle;
}

export interface MapNodeTemplate {
  id: string;
  label: string;
  ownerId: FactionId;
  center: Point;
  polygon: Point[];
  extraPolygons?: Point[][];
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
  mode: 'CAMPAIGN' | 'PVP_ARENA' | 'FESTIVE' | 'STATE_BATTLE';
  stateName?: string;
  timeLimitSec?: number;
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
  extraPolygons?: Point[][];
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

export interface ParachuteDrop {
  id: string;
  ownerId: FactionId;
  targetNodeId: string;
  targetPoint: Point;
  startY: number;
  progress: number; // 0..1
  bonusAmount: number;
  landed: boolean;
}

export interface AirdropPlane {
  id: string;
  ownerId: FactionId;
  start: Point;
  end: Point;
  progress: number;
  targetNodeIds: string[];
  droppedNodeIds: string[];
  bonusPerNode: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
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
  teamId: string;
  displayName: string;
  stateName: string;
  districtName?: string;
  regionId: IndianRegionId;
  avatarInitials: string;
  avatarBg: string;
  colorKey: PlayerColorKey;
  districtSymbol: DistrictSymbolId;
  customDistrictEmoji?: string;
  bulletSymbol: BulletSymbolId;
  customBulletEmoji?: string;
  bulletColorHex: string;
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

export type ClanPrivacyType = 'PUBLIC' | 'REQUEST' | 'PRIVATE';

export interface ClanInfo {
  id: string;
  name: string;
  tag: string;
  symbol: DistrictSymbolId;
  customEmoji?: string;
  colorKey: PlayerColorKey;
  regionLabel: string;
  memberNames: string[];
  trophies: number;
  wins: number;
  motto: string;
  privacy?: ClanPrivacyType;
  minLevel?: number;
  minConqueredStates?: number;
  allowedState?: string; // 'ALL_INDIA' or specific stateName
  clanRules?: string;
  inviteCode?: string;
}

export type ChatActionKind =
  | 'TEXT'
  | 'GIFT'
  | 'REQUEST_CURRENCY'
  | 'MATCH_INVITE'
  | 'CLAN_INVITE';

export interface ChatActionPayload {
  currency?: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS';
  amount?: number;
  stateName?: string;
  format?: MatchFormat;
  clanId?: string;
  clanName?: string;
  fulfilled?: boolean;
}

export interface ChatMessageItem {
  id: string;
  sender: 'SELF' | 'FRIEND';
  text: string;
  giftNote?: string;
  actionKind?: ChatActionKind;
  actionPayload?: ChatActionPayload;
  timestamp: number;
}

export interface FriendRecord {
  id: string;
  displayName: string;
  stateName: string;
  districtName?: string;
  regionId: IndianRegionId;
  districtSymbol: DistrictSymbolId;
  customDistrictEmoji?: string;
  colorKey: PlayerColorKey;
  bulletSymbol: BulletSymbolId;
  mmr: number;
  stars: number;
  unreadCount: number;
  messages: ChatMessageItem[];
}

export interface SocialReply {
  id: string;
  authorName: string;
  authorPlace: string;
  authorGlyph: string;
  authorColorHex: string;
  text: string;
  createdAt: number;
}

export interface SocialComment {
  id: string;
  authorName: string;
  authorPlace: string;
  authorGlyph: string;
  authorColorHex: string;
  text: string;
  createdAt: number;
  replies: SocialReply[];
}

export interface SocialPost {
  id: string;
  authorId?: string;
  authorName: string;
  authorPlace: string;
  stateName?: string;
  districtName?: string;
  authorSymbolGlyph: string;
  authorColorHex: string;
  badgeLabel?: string;
  content: string;
  likes: number;
  likedBySelf?: boolean;
  likedByNames?: string[];
  reactions?: {
    fire: number;
    clap: number;
  };
  reactedBySelf?: 'fire' | 'clap' | null;
  reshares?: number;
  resharedBySelf?: boolean;
  comments?: SocialComment[];
  giftReceivedCount: number;
  createdAt: number;
}

export interface CustomFestivalItem {
  id: string;
  name: string;
  description: string;
  glyph: string;
  accentHex: string;
}

export type NotificationKind = 'GIFT' | 'CHAT' | 'CLAN' | 'SYSTEM';

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  friendId?: string;
  clanId?: string;
  symbolGlyph?: string;
  colorHex?: string;
}

export type ScheduledEventKind =
  | 'CHAT_REPLY'
  | 'GIFT_RETURN'
  | 'RESOURCE_GRANT'
  | 'CLAN_APPROVAL';

export interface ScheduledIncomingEvent {
  id: string;
  kind: ScheduledEventKind;
  deliverAt: number;
  friendId?: string;
  friendName?: string;
  clanId?: string;
  clanName?: string;
  text: string;
  giftNote?: string;
  rewardCurrency?: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS';
  rewardAmount?: number;
}

export interface PlayerProfile {
  displayName: string;
  stateName: string;
  districtName: string;
  regionId: IndianRegionId;
  language: LanguageCode;
  playerColorKey: PlayerColorKey;
  districtSymbol: DistrictSymbolId;
  customDistrictEmoji?: string;
  bulletCategory: BulletCategory;
  bulletSymbol: BulletSymbolId;
  customBulletEmoji?: string;
  bulletColorHex: string; // 'MATCH_DISTRICT' or hex string
  foreignAidTargetMode: ForeignAidTargetMode;
  conqueredStates: string[];
  contestedStates: string[];
  totalIndiaWins: number;
  xp: number;
  playerLevel: number;
  seasonId: number;
  seasonPoints: number;
  rankTier: RankTierId;
  levelUnlocked: number;
  mmr: number;
  stars: number;
  coins: number;
  silverCoins: number;
  gems: number;
  upgradeTokens: number;
  ownedCosmeticIds: string[];
  extraWheelTickets: number;
  silverTickets: number;
  goldTickets: number;
  royalTickets: number;
  lastWheelSpinDate: string;
  clanId: string | null;
  pendingClanRequestIds: string[];
  customClans: ClanInfo[];
  friends: FriendRecord[];
  socialPosts: SocialPost[];
  postedSocialPresetIds: string[];
  blockedPlayerNames: string[];
  reportedPostIds: string[];
  notifications: NotificationItem[];
  scheduledEvents: ScheduledIncomingEvent[];
  darkMode: boolean;
  customCommanders: GeneralItem[];
  customCommanderNames: Record<string, string>;
  customFestivals: CustomFestivalItem[];
  activeCustomFestivalId: string | null;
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
