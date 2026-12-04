import {
  ActiveAbilityType,
  BulletCategory,
  BulletSymbolId,
  DistrictSymbolId,
  FactionId,
  FactionPalette,
  FestiveEventId,
  GeneralItem,
  IndianRegionId,
  MatchParticipant,
  PlayerColorKey,
  PlayerProfile,
} from '../types/game';
import {
  ALL_INDIAN_STATES_AND_UTS,
  getDistrictsForState,
  getStateRecord,
} from './indianDistricts';

// Backward-compatible alias for components importing INDIAN_STATES
export const INDIAN_STATES = ALL_INDIAN_STATES_AND_UTS;

export interface DistrictSymbolOption {
  id: DistrictSymbolId;
  glyph: string;
  label: string;
  category: 'FAITH' | 'POLITICAL' | 'CULTURAL';
}

export const DISTRICT_SYMBOLS: DistrictSymbolOption[] = [
  // Faith, Spiritual & Universal Symbols
  { id: 'STAR', glyph: '★', label: 'Star', category: 'CULTURAL' },
  { id: 'CRESCENT', glyph: '☪', label: 'Crescent & Star', category: 'FAITH' },
  { id: 'OM', glyph: 'ॐ', label: 'Om', category: 'FAITH' },
  { id: 'CROSS', glyph: '✝', label: 'Cross', category: 'FAITH' },
  { id: 'KHANDA', glyph: '☬', label: 'Khanda', category: 'FAITH' },
  { id: 'DHARMA_WHEEL', glyph: '☸', label: 'Dharma Chakra', category: 'FAITH' },
  { id: 'PEACE_DOVE', glyph: '🕊', label: 'Peace Dove', category: 'CULTURAL' },
  { id: 'DIYA', glyph: '🪔', label: 'Lamp', category: 'CULTURAL' },

  // Indian Political & Civic Symbols
  { id: 'HAMMER_SICKLE', glyph: '☭', label: 'Communist Emblem', category: 'POLITICAL' },
  { id: 'HAND_PALM', glyph: '✋', label: 'Hand (Palm)', category: 'POLITICAL' },
  { id: 'LOTUS', glyph: '🪷', label: 'Lotus', category: 'POLITICAL' },
  { id: 'ELEPHANT_PARTY', glyph: '🐘', label: 'Elephant', category: 'POLITICAL' },
  { id: 'BICYCLE', glyph: '🚲', label: 'Bicycle', category: 'POLITICAL' },
  { id: 'RISING_SUN', glyph: '☀', label: 'Rising Sun', category: 'POLITICAL' },
  { id: 'TWO_LEAVES', glyph: '🌿', label: 'Two Leaves', category: 'POLITICAL' },
  { id: 'BROOM', glyph: '🧹', label: 'Broom', category: 'POLITICAL' },

  // Classic Strategy Emblems
  { id: 'CROWN', glyph: '👑', label: 'Crown', category: 'CULTURAL' },
  { id: 'SHIELD', glyph: '🛡', label: 'Shield', category: 'CULTURAL' },
];

export const BULLET_CATEGORIES: Array<{
  id: BulletCategory;
  label: string;
  defaultSymbol: BulletSymbolId;
}> = [
  { id: 'BULLET', label: 'Bullets', defaultSymbol: 'BULLET_ROUND' },
  { id: 'MISSILE', label: 'Missiles', defaultSymbol: 'MISSILE_ROCKET' },
  { id: 'SOLDIERS', label: 'Soldiers', defaultSymbol: 'SOLDIER_HELMET' },
  { id: 'PILGRIMS', label: 'Pilgrims', defaultSymbol: 'PILGRIM_WALKER' },
  { id: 'FOLLOWERS', label: 'Followers', defaultSymbol: 'FOLLOWER_BADGE' },
  { id: 'MONEY', label: 'Money / Funds', defaultSymbol: 'MONEY_COIN' },
  { id: 'PEACE_ENVOYS', label: 'Peace Envoys', defaultSymbol: 'PEACE_WING' },
];

export const BULLET_SYMBOLS: Array<{
  id: BulletSymbolId;
  glyph: string;
  label: string;
}> = [
  { id: 'DART', glyph: '➤', label: 'Dart Arrow' },
  { id: 'BULLET_ROUND', glyph: '🔸', label: 'Bullet' },
  { id: 'MISSILE_ROCKET', glyph: '🚀', label: 'Missile' },
  { id: 'SOLDIER_HELMET', glyph: '🪖', label: 'Soldier' },
  { id: 'PILGRIM_WALKER', glyph: '🚶', label: 'Pilgrim' },
  { id: 'FOLLOWER_BADGE', glyph: '👥', label: 'Followers' },
  { id: 'MONEY_COIN', glyph: '₹', label: 'Money / Rupee' },
  { id: 'STAR_SHOT', glyph: '★', label: 'Star' },
  { id: 'CRESCENT_SHOT', glyph: '☾', label: 'Crescent' },
  { id: 'HEART_PULSE', glyph: '♥', label: 'Heart' },
  { id: 'PEACE_WING', glyph: '🕊', label: 'Dove' },
  { id: 'LIGHTNING_BOLT', glyph: '⚡', label: 'Lightning' },
];

export const BULLET_COLOR_OPTIONS: Array<{
  value: string;
  label: string;
}> = [
  { value: 'MATCH_DISTRICT', label: 'Match District' },
  { value: '#DC2626', label: 'Crimson' },
  { value: '#2563EB', label: 'Royal Blue' },
  { value: '#16A34A', label: 'Emerald' },
  { value: '#EA580C', label: 'Saffron' },
  { value: '#D97706', label: 'Gold' },
  { value: '#7C3AED', label: 'Violet' },
  { value: '#DB2777', label: 'Magenta' },
  { value: '#0D9488', label: 'Teal' },
  { value: '#0F172A', label: 'Obsidian' },
];

export const PLAYER_COLOR_PALETTES: Record<
  PlayerColorKey,
  { label: string; baseHex: string; lightHex: string; darkHex: string; strokeHex: string }
> = {
  PEACOCK_BLUE: {
    label: 'Royal Blue',
    baseHex: '#2563EB',
    lightHex: '#93C5FD',
    darkHex: '#1D4ED8',
    strokeHex: '#1E3A8A',
  },
  EMERALD_GREEN: {
    label: 'Emerald Green',
    baseHex: '#16A34A',
    lightHex: '#86EFAC',
    darkHex: '#15803D',
    strokeHex: '#14532D',
  },
  SAFFRON_ORANGE: {
    label: 'Saffron Orange',
    baseHex: '#EA580C',
    lightHex: '#FDBA74',
    darkHex: '#C2410C',
    strokeHex: '#7C2D12',
  },
  CRIMSON_RED: {
    label: 'Crimson Red',
    baseHex: '#DC2626',
    lightHex: '#FCA5A5',
    darkHex: '#B91C1C',
    strokeHex: '#7F1D1D',
  },
  ROYAL_PURPLE: {
    label: 'Royal Purple',
    baseHex: '#7C3AED',
    lightHex: '#C4B5FD',
    darkHex: '#6D28D9',
    strokeHex: '#4C1D95',
  },
  TEAL_LAGOON: {
    label: 'Teal Lagoon',
    baseHex: '#0D9488',
    lightHex: '#5EEAD4',
    darkHex: '#0F766E',
    strokeHex: '#134E4A',
  },
  ROSE_MAGENTA: {
    label: 'Rose Magenta',
    baseHex: '#DB2777',
    lightHex: '#F9A8D4',
    darkHex: '#BE185D',
    strokeHex: '#831843',
  },
  AMBER_GOLD: {
    label: 'Amber Gold',
    baseHex: '#D97706',
    lightHex: '#FDE68A',
    darkHex: '#B45309',
    strokeHex: '#78350F',
  },
  INDIGO_NAVY: {
    label: 'Indigo Navy',
    baseHex: '#4338CA',
    lightHex: '#A5B4FC',
    darkHex: '#3730A3',
    strokeHex: '#312E81',
  },
  CHARCOAL_SLATE: {
    label: 'Charcoal Slate',
    baseHex: '#334155',
    lightHex: '#CBD5E1',
    darkHex: '#1E293B',
    strokeHex: '#0F172A',
  },
};

export interface FestiveEventMeta {
  id: FestiveEventId;
  nameKey: string;
  descKey: string;
  accentHex: string;
  glyph: string;
}

export const FESTIVE_EVENTS_META: FestiveEventMeta[] = [
  {
    id: 'EID',
    nameKey: 'eidName',
    descKey: 'eidDesc',
    accentHex: '#059669',
    glyph: '☪',
  },
  {
    id: 'CHRISTMAS',
    nameKey: 'christmasName',
    descKey: 'christmasDesc',
    accentHex: '#DC2626',
    glyph: '✝',
  },
  {
    id: 'GURPURAB',
    nameKey: 'gurpurabName',
    descKey: 'gurpurabDesc',
    accentHex: '#D97706',
    glyph: '☬',
  },
  {
    id: 'BUDDHA_PURNIMA',
    nameKey: 'buddhaName',
    descKey: 'buddhaDesc',
    accentHex: '#2563EB',
    glyph: '☸',
  },
  {
    id: 'DIWALI',
    nameKey: 'diwaliName',
    descKey: 'diwaliDesc',
    accentHex: '#EA580C',
    glyph: '🪔',
  },
  {
    id: 'HOLI',
    nameKey: 'holiName',
    descKey: 'holiDesc',
    accentHex: '#DB2777',
    glyph: '🎨',
  },
  {
    id: 'HARVEST',
    nameKey: 'harvestName',
    descKey: 'harvestDesc',
    accentHex: '#0D9488',
    glyph: '🌾',
  },
  {
    id: 'NONE',
    nameKey: 'classicName',
    descKey: 'classicDesc',
    accentHex: '#475569',
    glyph: '🇮🇳',
  },
];

export function getDistrictSymbolGlyph(symbolId: DistrictSymbolId): string {
  return DISTRICT_SYMBOLS.find((s) => s.id === symbolId)?.glyph ?? '★';
}

export function getBulletSymbolGlyph(symbolId: BulletSymbolId): string {
  return BULLET_SYMBOLS.find((s) => s.id === symbolId)?.glyph ?? '➤';
}

export function getFactionPalettes(
  profileOrColorKey:
    | PlayerProfile
    | PlayerColorKey,
  participants: MatchParticipant[] = []
): Record<FactionId, FactionPalette> {
  const isProfile = typeof profileOrColorKey !== 'string';
  const playerColorKey: PlayerColorKey = isProfile
    ? profileOrColorKey.playerColorKey
    : profileOrColorKey;

  const playerCol =
    PLAYER_COLOR_PALETTES[playerColorKey] ?? PLAYER_COLOR_PALETTES.PEACOCK_BLUE;

  const playerDistrictSym: DistrictSymbolId = isProfile
    ? profileOrColorKey.districtSymbol
    : 'STAR';
  const playerBulletSym: BulletSymbolId = isProfile
    ? profileOrColorKey.bulletSymbol
    : 'DART';
  const playerBulletColor: string =
    isProfile && profileOrColorKey.bulletColorHex !== 'MATCH_DISTRICT'
      ? profileOrColorKey.bulletColorHex
      : playerCol.darkHex;

  // Pick 3 non-clashing distinct rival palettes
  const fallbackPool: PlayerColorKey[] = [
    'ROSE_MAGENTA',
    'EMERALD_GREEN',
    'AMBER_GOLD',
    'ROYAL_PURPLE',
    'CRIMSON_RED',
    'TEAL_LAGOON',
    'PEACOCK_BLUE',
    'SAFFRON_ORANGE',
  ].filter((k) => k !== playerColorKey) as PlayerColorKey[];

  const r1Col = PLAYER_COLOR_PALETTES[fallbackPool[0]];
  const r2Col = PLAYER_COLOR_PALETTES[fallbackPool[1]];
  const r3Col = PLAYER_COLOR_PALETTES[fallbackPool[2]];

  const p1 = participants.find((p) => p.factionId === 'rival_1');
  const p2 = participants.find((p) => p.factionId === 'rival_2');
  const p3 = participants.find((p) => p.factionId === 'rival_3');

  return {
    neutral: {
      id: 'neutral',
      name: 'Neutral',
      baseHex: '#94A3B8',
      lightHex: '#CBD5E1',
      darkHex: '#475569',
      strokeHex: '#FFFFFF',
      emblem: 'FORT',
      districtSymbol: 'SHIELD',
      bulletSymbol: 'DART',
      bulletColorHex: '#475569',
      projectile: 'SPEAR_NODE',
    },
    player: {
      id: 'player',
      name: isProfile ? profileOrColorKey.displayName : 'You',
      ...playerCol,
      emblem: 'PEACOCK',
      districtSymbol: playerDistrictSym,
      bulletSymbol: playerBulletSym,
      bulletColorHex: playerBulletColor,
      projectile: 'GARUDA_DART',
    },
    rival_1: {
      id: 'rival_1',
      name: p1?.displayName ?? 'Rival 1',
      ...r1Col,
      emblem: 'TIGER',
      districtSymbol: p1?.districtSymbol ?? 'CRESCENT',
      bulletSymbol: p1?.bulletSymbol ?? 'BULLET_ROUND',
      bulletColorHex: p1?.bulletColorHex ?? r1Col.darkHex,
      projectile: 'CRESCENT_WAVE',
    },
    rival_2: {
      id: 'rival_2',
      name: p2?.displayName ?? 'Rival 2',
      ...r2Col,
      emblem: 'ELEPHANT',
      districtSymbol: p2?.districtSymbol ?? 'CROSS',
      bulletSymbol: p2?.bulletSymbol ?? 'STAR_SHOT',
      bulletColorHex: p2?.bulletColorHex ?? r2Col.darkHex,
      projectile: 'SPEAR_NODE',
    },
    rival_3: {
      id: 'rival_3',
      name: p3?.displayName ?? 'Rival 3',
      ...r3Col,
      emblem: 'LION',
      districtSymbol: p3?.districtSymbol ?? 'DHARMA_WHEEL',
      bulletSymbol: p3?.bulletSymbol ?? 'MISSILE_ROCKET',
      bulletColorHex: p3?.bulletColorHex ?? r3Col.darkHex,
      projectile: 'SURYA_ORB',
    },
  };
}

/**
 * Pluralistic Indian Historical & Regional Commanders representing India's
 * Muslims, Hindus, Christians, Sikhs, Buddhists, Parsis, and Northeast traditions.
 */
export const INDIAN_GENERALS: GeneralItem[] = [
  {
    id: 'kunjali_marakkar',
    name: 'Admiral Kunjali Marakkar',
    title: 'Malabar Coastal Guardian',
    region: 'Kozhikode, Kerala',
    rarity: 'COMMON',
    emblem: 'PEACOCK',
    bonusLabel: '+4 Starting Garrison · +8% Speed',
    garrisonBonus: 4,
    productionBonus: 0.05,
    speedBonus: 0.08,
    unlockCostCoins: 0,
    accentHex: '#0D9488',
  },
  {
    id: 'begum_hazrat',
    name: 'Begum Hazrat Mahal',
    title: 'Awadh Strategic Defender',
    region: 'Lucknow, UP',
    rarity: 'RARE',
    emblem: 'ELEPHANT',
    bonusLabel: '+0.25/s Production · +4 Garrison',
    garrisonBonus: 4,
    productionBonus: 0.25,
    speedBonus: 0.05,
    unlockCostCoins: 300,
    accentHex: '#059669',
  },
  {
    id: 'tipu_sultan',
    name: 'Tipu Sultan',
    title: 'Mysuru Rocket Pioneer',
    region: 'Srirangapatna, Karnataka',
    rarity: 'EPIC',
    emblem: 'TIGER',
    bonusLabel: '+18% Unit Speed · +4 Garrison',
    garrisonBonus: 4,
    productionBonus: 0.12,
    speedBonus: 0.18,
    unlockCostCoins: 550,
    accentHex: '#D97706',
  },
  {
    id: 'hari_singh_nalwa',
    name: 'Hari Singh Nalwa',
    title: 'Khalsa Frontier Marshal',
    region: 'Gujranwala / Punjab',
    rarity: 'EPIC',
    emblem: 'LION',
    bonusLabel: '+8 Garrison · +12% Speed',
    garrisonBonus: 8,
    productionBonus: 0.15,
    speedBonus: 0.12,
    unlockCostCoins: 650,
    accentHex: '#2563EB',
  },
  {
    id: 'emperor_ashoka',
    name: 'Emperor Ashoka',
    title: 'Dharma Chakra Strategist',
    region: 'Patliputra, Bihar',
    rarity: 'EPIC',
    emblem: 'LION',
    bonusLabel: '+0.35/s Production · +5 Garrison',
    garrisonBonus: 5,
    productionBonus: 0.35,
    speedBonus: 0.08,
    unlockCostCoins: 750,
    accentHex: '#4338CA',
  },
  {
    id: 'rani_velu_nachiyar',
    name: 'Rani Velu Nachiyar',
    title: 'Sivaganga Tactical Queen',
    region: 'Sivaganga, Tamil Nadu',
    rarity: 'RARE',
    emblem: 'PEACOCK',
    bonusLabel: '+5 Garrison · +15% Speed',
    garrisonBonus: 5,
    productionBonus: 0.1,
    speedBonus: 0.15,
    unlockCostCoins: 420,
    accentHex: '#DB2777',
  },
  {
    id: 'rani_gaidinliu',
    name: 'Rani Gaidinliu',
    title: 'Hills Vanguard Leader',
    region: 'Tamenglong, Manipur',
    rarity: 'RARE',
    emblem: 'TIGER',
    bonusLabel: '+16% Speed · +0.2/s Production',
    garrisonBonus: 3,
    productionBonus: 0.2,
    speedBonus: 0.16,
    unlockCostCoins: 480,
    accentHex: '#0F766E',
  },
  {
    id: 'veer_shivaji',
    name: 'Chhatrapati Shivaji',
    title: 'Sahyadri Hill Fort Master',
    region: 'Raigad, Maharashtra',
    rarity: 'EPIC',
    emblem: 'FORT',
    bonusLabel: '+0.35/s Production · +5 Garrison',
    garrisonBonus: 5,
    productionBonus: 0.35,
    speedBonus: 0.1,
    unlockCostCoins: 800,
    accentHex: '#EA580C',
  },
  {
    id: 'sam_manekshaw',
    name: 'Marshal Sam Manekshaw',
    title: 'Pan-India Field Marshal',
    region: 'Amritsar / Wellington',
    rarity: 'LEGENDARY',
    emblem: 'LION',
    bonusLabel: '+10 Garrison · +22% Speed',
    garrisonBonus: 10,
    productionBonus: 0.28,
    speedBonus: 0.22,
    unlockCostCoins: 1200,
    accentHex: '#1E293B',
  },
  {
    id: 'lachit_borphukan',
    name: 'Lachit Borphukan',
    title: 'Brahmaputra River Admiral',
    region: 'Guwahati, Assam',
    rarity: 'LEGENDARY',
    emblem: 'PEACOCK',
    bonusLabel: '+9 Garrison · +0.4/s Prod',
    garrisonBonus: 9,
    productionBonus: 0.4,
    speedBonus: 0.14,
    unlockCostCoins: 1400,
    accentHex: '#B91C1C',
  },
];

interface AuthenticPlayerSeed {
  name: string;
  state: string;
  district?: string;
  symbol: DistrictSymbolId;
  bullet: BulletSymbolId;
  bg: string;
}

/**
 * Rich, realistic Indian player names across all communities & naming styles:
 * - 1 & 2 letter initials at the front, middle, or back
 * - Father's name & ancestral place name variants
 * - Authentic Muslim names (Sayyid + Thangal, Thangal without Sayyid, Sayyid without Thangal,
 *   Musliyar, Hudawi, Wafi, Baqavi, plus pan-Indian Muslim names)
 * - Authentic Hindu names (Nair, Menon, Pillai, Kurup, Iyer, Reddy, Sharma, Patel, Chatterjee, etc.)
 * - Authentic Christian names (Mathew, Chacko, Kurian, D'Souza, Fernandes, Sangma, Ao, etc.)
 * - Authentic Sikh, Buddhist, Jain & Parsi names
 */
const AUTHENTIC_PLAYER_POOL: AuthenticPlayerSeed[] = [
  // Kerala & South Muslim (Sayyid / Thangal / Musliyar / Hudawi / Wafi / Baqavi / Initials / Place)
  { name: 'Sayyid Mohammed Shihab Thangal', state: 'Kerala', district: 'Malappuram', symbol: 'CRESCENT', bullet: 'STAR_SHOT', bg: '#059669' },
  { name: 'Mohammed Ali Thangal', state: 'Kerala', district: 'Kozhikode', symbol: 'CRESCENT', bullet: 'CRESCENT_SHOT', bg: '#0D9488' },
  { name: 'Sayyid Hashim', state: 'Kerala', district: 'Kannur', symbol: 'STAR', bullet: 'DART', bg: '#047857' },
  { name: 'Abubakar Musliyar', state: 'Kerala', district: 'Kasaragod', symbol: 'CRESCENT', bullet: 'PEACE_WING', bg: '#0F766E' },
  { name: 'K.T. Abdurahman Musliyar', state: 'Kerala', district: 'Palakkad', symbol: 'STAR', bullet: 'BULLET_ROUND', bg: '#15803D' },
  { name: 'Rashid Hudawi', state: 'Kerala', district: 'Malappuram', symbol: 'CRESCENT', bullet: 'STAR_SHOT', bg: '#0369A1' },
  { name: 'Nisar Wafi', state: 'Kerala', district: 'Thrissur', symbol: 'CRESCENT', bullet: 'LIGHTNING_BOLT', bg: '#1D4ED8' },
  { name: 'Muhammed Saeed Baqavi', state: 'Kerala', district: 'Thrissur', symbol: 'STAR', bullet: 'CRESCENT_SHOT', bg: '#047857' },
  { name: 'Junaid Baqavi', state: 'Tamil Nadu', district: 'Vellore', symbol: 'CRESCENT', bullet: 'DART', bg: '#0F766E' },
  { name: 'Shuhaib Wafi', state: 'Kerala', district: 'Ernakulam', symbol: 'PEACE_DOVE', bullet: 'PEACE_WING', bg: '#0284C7' },
  { name: 'Faisal Hudawi', state: 'Kerala', district: 'Wayanad', symbol: 'STAR', bullet: 'MISSILE_ROCKET', bg: '#059669' },
  { name: 'Saeed Thrissur', state: 'Kerala', district: 'Thrissur', symbol: 'CRESCENT', bullet: 'DART', bg: '#0D9488' },
  { name: 'Anwar Kozhikode', state: 'Kerala', district: 'Kozhikode', symbol: 'TWO_LEAVES', bullet: 'BULLET_ROUND', bg: '#16A34A' },
  { name: 'M.A. Kareem', state: 'Kerala', district: 'Alappuzha', symbol: 'HAMMER_SICKLE', bullet: 'STAR_SHOT', bg: '#DC2626' },
  { name: 'Fathima M.A.', state: 'Kerala', district: 'Kollam', symbol: 'CRESCENT', bullet: 'HEART_PULSE', bg: '#BE185D' },
  { name: 'Ibrahim Kutty', state: 'Kerala', district: 'Kottayam', symbol: 'HAND_PALM', bullet: 'PILGRIM_WALKER', bg: '#2563EB' },
  { name: 'Mohammed K. Ali', state: 'Telangana', district: 'Hyderabad', symbol: 'CRESCENT', bullet: 'DART', bg: '#0F766E' },

  // Pan-India Muslim
  { name: 'Syed Irfan Ali', state: 'Uttar Pradesh', district: 'Lucknow', symbol: 'CRESCENT', bullet: 'STAR_SHOT', bg: '#047857' },
  { name: 'Zoya Lucknow', state: 'Uttar Pradesh', district: 'Prayagraj', symbol: 'STAR', bullet: 'PEACE_WING', bg: '#7C3AED' },
  { name: 'Tariq Anwar', state: 'Bihar', district: 'Patna', symbol: 'HAND_PALM', bullet: 'FOLLOWER_BADGE', bg: '#2563EB' },
  { name: 'Aisha Siddiqui', state: 'Delhi', district: 'Central Delhi', symbol: 'PEACE_DOVE', bullet: 'HEART_PULSE', bg: '#DB2777' },
  { name: 'Imran Qureshi', state: 'Maharashtra', district: 'Nagpur', symbol: 'CRESCENT', bullet: 'MISSILE_ROCKET', bg: '#0D9488' },
  { name: 'Shabana Begum', state: 'Madhya Pradesh', district: 'Bhopal', symbol: 'STAR', bullet: 'MONEY_COIN', bg: '#B45309' },
  { name: 'Bilal Ansari', state: 'Uttar Pradesh', district: 'Varanasi', symbol: 'BICYCLE', bullet: 'BULLET_ROUND', bg: '#DC2626' },
  { name: 'Farooq Dar', state: 'Jammu and Kashmir', district: 'Srinagar', symbol: 'CRESCENT', bullet: 'LIGHTNING_BOLT', bg: '#0369A1' },

  // Kerala & South Hindu (Nair, Menon, Pillai, Kurup, Iyer, Reddy, Naidu + Initials front/back/middle)
  { name: 'K.P. Rajesh Nair', state: 'Kerala', district: 'Thiruvananthapuram', symbol: 'OM', bullet: 'DART', bg: '#EA580C' },
  { name: 'Kavitha Menon', state: 'Kerala', district: 'Ernakulam', symbol: 'DIYA', bullet: 'STAR_SHOT', bg: '#D97706' },
  { name: 'Arjun K.P.', state: 'Kerala', district: 'Pathanamthitta', symbol: 'LOTUS', bullet: 'SOLDIER_HELMET', bg: '#EA580C' },
  { name: 'Ramesh P. Menon', state: 'Kerala', district: 'Palakkad', symbol: 'HAMMER_SICKLE', bullet: 'STAR_SHOT', bg: '#DC2626' },
  { name: 'V.K. Pillai', state: 'Kerala', district: 'Kollam', symbol: 'OM', bullet: 'BULLET_ROUND', bg: '#B45309' },
  { name: 'Suresh Kurup', state: 'Kerala', district: 'Alappuzha', symbol: 'SHIELD', bullet: 'DART', bg: '#4338CA' },
  { name: 'Meera Madurai', state: 'Tamil Nadu', district: 'Madurai', symbol: 'RISING_SUN', bullet: 'LIGHTNING_BOLT', bg: '#DC2626' },
  { name: 'T.V. Subramanian', state: 'Tamil Nadu', district: 'Chennai', symbol: 'OM', bullet: 'STAR_SHOT', bg: '#EA580C' },
  { name: 'Karthik S.R.', state: 'Tamil Nadu', district: 'Coimbatore', symbol: 'TWO_LEAVES', bullet: 'MONEY_COIN', bg: '#16A34A' },
  { name: 'B.S. Venkatesh', state: 'Karnataka', district: 'Bengaluru Urban', symbol: 'LOTUS', bullet: 'MISSILE_ROCKET', bg: '#D97706' },
  { name: 'Raghavan Mysore', state: 'Karnataka', district: 'Mysuru', symbol: 'ELEPHANT_PARTY', bullet: 'SOLDIER_HELMET', bg: '#7C3AED' },
  { name: 'Katuri Srinivas', state: 'Andhra Pradesh', district: 'Guntur', symbol: 'BICYCLE', bullet: 'DART', bg: '#CA8A04' },
  { name: 'Ananya Reddy', state: 'Telangana', district: 'Warangal', symbol: 'OM', bullet: 'STAR_SHOT', bg: '#BE185D' },

  // Christian (Kerala, Goa, Tamil Nadu, Northeast, Mumbai)
  { name: 'A.K. Thomas', state: 'Kerala', district: 'Kottayam', symbol: 'CROSS', bullet: 'PEACE_WING', bg: '#2563EB' },
  { name: 'Joseph T.V.', state: 'Kerala', district: 'Idukki', symbol: 'CROSS', bullet: 'DART', bg: '#1D4ED8' },
  { name: 'George M. Varghese', state: 'Kerala', district: 'Ernakulam', symbol: 'HAND_PALM', bullet: 'BULLET_ROUND', bg: '#0284C7' },
  { name: 'K.J. Chacko', state: 'Kerala', district: 'Pathanamthitta', symbol: 'CROSS', bullet: 'PILGRIM_WALKER', bg: '#3730A3' },
  { name: 'Annamma Kurian', state: 'Kerala', district: 'Thrissur', symbol: 'PEACE_DOVE', bullet: 'HEART_PULSE', bg: '#4338CA' },
  { name: 'Francis D\'Souza', state: 'Goa', district: 'North Goa', symbol: 'CROSS', bullet: 'MONEY_COIN', bg: '#2563EB' },
  { name: 'Maria Fernandes', state: 'Goa', district: 'South Goa', symbol: 'CROSS', bullet: 'PEACE_WING', bg: '#0D9488' },
  { name: 'Xavier Arockiam', state: 'Tamil Nadu', district: 'Thoothukudi', symbol: 'CROSS', bullet: 'STAR_SHOT', bg: '#1E40AF' },
  { name: 'R.S. Sangma', state: 'Meghalaya', district: 'East Khasi Hills', symbol: 'CROSS', bullet: 'DART', bg: '#0F766E' },
  { name: 'Lalthangliana Sailo', state: 'Mizoram', district: 'Aizawl', symbol: 'CROSS', bullet: 'SOLDIER_HELMET', bg: '#2563EB' },
  { name: 'Neiphiu K. Ao', state: 'Nagaland', district: 'Kohima', symbol: 'SHIELD', bullet: 'MISSILE_ROCKET', bg: '#334155' },

  // Sikh (Punjab, Haryana, Chandigarh, Delhi)
  { name: 'Harpreet Singh Gill', state: 'Punjab', district: 'Amritsar', symbol: 'KHANDA', bullet: 'SOLDIER_HELMET', bg: '#D97706' },
  { name: 'Simran Kaur Sandhu', state: 'Punjab', district: 'Ludhiana', symbol: 'KHANDA', bullet: 'LIGHTNING_BOLT', bg: '#EA580C' },
  { name: 'M.S. Dhillon', state: 'Punjab', district: 'Jalandhar', symbol: 'KHANDA', bullet: 'DART', bg: '#B45309' },
  { name: 'Gurpreet Amritsar', state: 'Punjab', district: 'Patiala', symbol: 'KHANDA', bullet: 'STAR_SHOT', bg: '#2563EB' },
  { name: 'Jaswinder Singh Bajwa', state: 'Chandigarh', district: 'Chandigarh', symbol: 'BROOM', bullet: 'BULLET_ROUND', bg: '#0D9488' },

  // Buddhist (Ladakh, Sikkim, Himachal, Arunachal, Maharashtra)
  { name: 'Tenzing Darjeeling', state: 'West Bengal', district: 'Darjeeling', symbol: 'DHARMA_WHEEL', bullet: 'PEACE_WING', bg: '#4338CA' },
  { name: 'Pema Dorjee', state: 'Arunachal Pradesh', district: 'Tawang', symbol: 'DHARMA_WHEEL', bullet: 'STAR_SHOT', bg: '#0284C7' },
  { name: 'Karma Bhutia', state: 'Sikkim', district: 'Gangtok', symbol: 'DHARMA_WHEEL', bullet: 'DART', bg: '#0D9488' },
  { name: 'Rigzin Norbu', state: 'Ladakh', district: 'Leh', symbol: 'DHARMA_WHEEL', bullet: 'PILGRIM_WALKER', bg: '#1D4ED8' },
  { name: 'Siddharth Kamble', state: 'Maharashtra', district: 'Nagpur', symbol: 'DHARMA_WHEEL', bullet: 'FOLLOWER_BADGE', bg: '#2563EB' },
  { name: 'Gautam Waghmare', state: 'Maharashtra', district: 'Chhatrapati Sambhajinagar', symbol: 'ELEPHANT_PARTY', bullet: 'STAR_SHOT', bg: '#4338CA' },

  // North, West, Central, East Hindu, Jain & Parsi (Patronymics, Place names, Initials)
  { name: 'Sachin Ramesh Kulkarni', state: 'Maharashtra', district: 'Pune', symbol: 'LOTUS', bullet: 'DART', bg: '#EA580C' },
  { name: 'Rohan Pune', state: 'Maharashtra', district: 'Pune', symbol: 'SHIELD', bullet: 'MISSILE_ROCKET', bg: '#2563EB' },
  { name: 'A.P. Deshmukh', state: 'Maharashtra', district: 'Nashik', symbol: 'OM', bullet: 'BULLET_ROUND', bg: '#D97706' },
  { name: 'Cyrus Mistry', state: 'Maharashtra', district: 'Mumbai City', symbol: 'STAR', bullet: 'MONEY_COIN', bg: '#334155' },
  { name: 'Fali Irani', state: 'Gujarat', district: 'Surat', symbol: 'DIYA', bullet: 'MONEY_COIN', bg: '#475569' },
  { name: 'Rohan Sanghvi', state: 'Gujarat', district: 'Ahmedabad', symbol: 'LOTUS', bullet: 'PEACE_WING', bg: '#D97706' },
  { name: 'Nisha Jaipur', state: 'Rajasthan', district: 'Jaipur', symbol: 'CROWN', bullet: 'STAR_SHOT', bg: '#DB2777' },
  { name: 'Vikram Singh Rathore', state: 'Rajasthan', district: 'Udaipur', symbol: 'SHIELD', bullet: 'SOLDIER_HELMET', bg: '#DC2626' },
  { name: 'Pradeep Kumar Verma', state: 'Uttar Pradesh', district: 'Kanpur Nagar', symbol: 'ELEPHANT_PARTY', bullet: 'DART', bg: '#4338CA' },
  { name: 'S.K. Mishra', state: 'Uttar Pradesh', district: 'Agra', symbol: 'BICYCLE', bullet: 'BULLET_ROUND', bg: '#DC2626' },
  { name: 'Subhash Chatterjee', state: 'West Bengal', district: 'Kolkata', symbol: 'TWO_LEAVES', bullet: 'STAR_SHOT', bg: '#059669' },
  { name: 'Ananya Sen', state: 'West Bengal', district: 'Howrah', symbol: 'HAMMER_SICKLE', bullet: 'DART', bg: '#DC2626' },
  { name: 'R.K. Patnaik', state: 'Odisha', district: 'Cuttack', symbol: 'SHIELD', bullet: 'MISSILE_ROCKET', bg: '#2563EB' },
  { name: 'Himanta Gogoi', state: 'Assam', district: 'Dibrugarh', symbol: 'TWO_LEAVES', bullet: 'DART', bg: '#0D9488' },
  { name: 'Mehek Kothari', state: 'Madhya Pradesh', district: 'Indore', symbol: 'PEACE_DOVE', bullet: 'STAR_SHOT', bg: '#7C3AED' },
  { name: 'Deepak Joshi', state: 'Uttarakhand', district: 'Dehradun', symbol: 'OM', bullet: 'SOLDIER_HELMET', bg: '#EA580C' },
];

const PERSONALITIES: Array<'RUSHER' | 'FLANKER' | 'CONSOLIDATOR' | 'OPPORTUNIST'> = [
  'RUSHER',
  'FLANKER',
  'CONSOLIDATOR',
  'OPPORTUNIST',
];

const ABILITIES: ActiveAbilityType[] = ['AIRDROP', 'SPEED_SURGE', 'SHIELD'];

function computeAvatarInitials(name: string): string {
  const cleaned = name.replace(/\./g, ' ').trim().split(/\s+/);
  if (cleaned.length >= 2) {
    return (cleaned[0][0] + cleaned[cleaned.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Generates realistic Indian opponents from all communities and states,
 * prioritizing players from the user's region and never exposing bot indicators.
 */
export function generateRegionalOpponents(
  playerRegion: IndianRegionId,
  playerMmr: number,
  factionIds: FactionId[],
  excludeNames: string[] = []
): MatchParticipant[] {
  const sameRegionPool: AuthenticPlayerSeed[] = [];
  const otherRegionPool: AuthenticPlayerSeed[] = [];

  for (const seed of AUTHENTIC_PLAYER_POOL) {
    if (excludeNames.includes(seed.name)) continue;
    const st = getStateRecord(seed.state);
    if (st.regionId === playerRegion) {
      sameRegionPool.push(seed);
    } else {
      otherRegionPool.push(seed);
    }
  }

  const shuffledSame = [...sameRegionPool].sort(() => Math.random() - 0.5);
  const shuffledOther = [...otherRegionPool].sort(() => Math.random() - 0.5);

  // Mix 1-2 same-region players + diverse pan-India players
  const combined = [
    ...shuffledSame.slice(0, 2),
    ...shuffledOther.slice(0, 2),
    ...shuffledSame.slice(2),
    ...shuffledOther.slice(2),
  ];

  return factionIds.map((factionId, idx) => {
    const pick = combined[idx % combined.length];
    const st = getStateRecord(pick.state);
    const dists = getDistrictsForState(st.stateName);
    const districtName =
      pick.district && dists.includes(pick.district)
        ? pick.district
        : dists[idx % dists.length];

    const mmrVariance = Math.floor((Math.random() - 0.45) * 140);
    const validSymbol = DISTRICT_SYMBOLS.some((s) => s.id === pick.symbol)
      ? pick.symbol
      : 'STAR';

    return {
      id: `player_${factionId}_${Math.random().toString(36).slice(2, 7)}`,
      factionId,
      displayName: pick.name,
      stateName: st.stateName,
      districtName,
      regionId: st.regionId,
      avatarInitials: computeAvatarInitials(pick.name),
      avatarBg: pick.bg,
      districtSymbol: validSymbol,
      bulletSymbol: pick.bullet,
      bulletColorHex: pick.bg,
      mmr: Math.max(850, playerMmr + mmrVariance),
      stars: Math.max(12, Math.floor((playerMmr + mmrVariance) / 28)),
      equippedAbility: ABILITIES[(idx + Math.floor(Math.random() * 3)) % ABILITIES.length],
      _isAutonomous: true,
      _personality: PERSONALITIES[idx % PERSONALITIES.length],
      _reactionDelayMs: 280 + Math.floor(Math.random() * 340),
    };
  });
}

export function createInitialProfile(): PlayerProfile {
  return {
    displayName: 'A.K. Commander',
    stateName: 'Kerala',
    districtName: 'Thrissur',
    regionId: 'SOUTH',
    language: 'en',
    playerColorKey: 'PEACOCK_BLUE',
    districtSymbol: 'STAR',
    bulletCategory: 'BULLET',
    bulletSymbol: 'DART',
    bulletColorHex: 'MATCH_DISTRICT',
    foreignAidTargetMode: 'SELECTED',
    levelUnlocked: 1,
    mmr: 1050,
    stars: 34,
    coins: 360,
    gems: 40,
    upgradeTokens: 25,
    permanentUpgrades: {
      garrisonLevel: 1,
      productionLevel: 1,
      capacityLevel: 1,
    },
    equippedGeneralId: 'kunjali_marakkar',
    unlockedGeneralIds: ['kunjali_marakkar'],
    equippedAbility: 'AIRDROP',
    activeFestival: 'HARVEST',
    festivePoints: 45,
    festiveClaimedMilestones: [],
    musicEnabled: true,
    sfxEnabled: true,
    musicTheme: 'CLASSICAL_SITAR',
    lowDataMode: true,
    quests: [
      {
        id: 'q_win',
        titleKey: 'qWinMatches',
        fallbackTitle: 'Win battles in any mode',
        targetCount: 2,
        currentCount: 0,
        rewardStars: 30,
        rewardCoins: 180,
        claimed: false,
      },
      {
        id: 'q_capture',
        titleKey: 'qCaptureBases',
        fallbackTitle: 'Capture rival or neutral districts',
        targetCount: 10,
        currentCount: 0,
        rewardStars: 25,
        rewardCoins: 150,
        claimed: false,
      },
      {
        id: 'q_units',
        titleKey: 'qEliminateUnits',
        fallbackTitle: 'Defeat rival forces in battle',
        targetCount: 60,
        currentCount: 0,
        rewardStars: 20,
        rewardCoins: 120,
        claimed: false,
      },
      {
        id: 'q_arena',
        titleKey: 'qPlayRegional',
        fallbackTitle: 'Complete a 4P Regional Arena match',
        targetCount: 1,
        currentCount: 0,
        rewardStars: 35,
        rewardCoins: 240,
        claimed: false,
      },
    ],
    stats: {
      matchesWon: 0,
      matchesPlayed: 0,
      basesCaptured: 0,
      unitsEliminated: 0,
    },
  };
}
