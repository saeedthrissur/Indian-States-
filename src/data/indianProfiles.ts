import {
  ActiveAbilityType,
  BulletCategory,
  BulletSymbolId,
  DistrictSymbolCategory,
  DistrictSymbolId,
  FactionId,
  FactionPalette,
  FestiveEventId,
  GeneralItem,
  IndianRegionId,
  MatchFormat,
  MatchParticipant,
  PlayerColorKey,
  PlayerProfile,
} from '../types/game';
import {
  ALL_INDIAN_STATES_AND_UTS,
  getDistrictsForState,
  getStateRecord,
} from './indianDistricts';
import {
  DEFAULT_INITIAL_NOTIFICATIONS,
  DEFAULT_SOCIAL_POSTS,
  DEFAULT_STARTER_FRIENDS,
} from './socialMeta';

export const INDIAN_STATES = ALL_INDIAN_STATES_AND_UTS;

export interface DistrictSymbolOption {
  id: DistrictSymbolId;
  glyph: string;
  label: string;
  category: Exclude<DistrictSymbolCategory, 'ALL'>;
}

export const DISTRICT_SYMBOLS: DistrictSymbolOption[] = [
  // Faith & Spiritual Symbols
  { id: 'CRESCENT', glyph: '☪️', label: 'Crescent', category: 'FAITH' },
  { id: 'OM', glyph: 'ॐ', label: 'Om', category: 'FAITH' },
  { id: 'CROSS', glyph: '✝️', label: 'Cross', category: 'FAITH' },
  { id: 'KHANDA', glyph: '☬', label: 'Khanda', category: 'FAITH' },
  { id: 'DHARMA_WHEEL', glyph: '☸️', label: 'Dharma', category: 'FAITH' },
  { id: 'DIYA', glyph: '🪔', label: 'Diya', category: 'FAITH' },
  { id: 'PRAYER_HANDS', glyph: '🙏', label: 'Peace', category: 'FAITH' },

  // Political & Civic Symbols
  { id: 'HAMMER_SICKLE', glyph: '☭', label: 'Communist', category: 'POLITICAL' },
  { id: 'HAND_PALM', glyph: '✋', label: 'Hand', category: 'POLITICAL' },
  { id: 'LOTUS', glyph: '🪷', label: 'Lotus', category: 'POLITICAL' },
  { id: 'ELEPHANT_PARTY', glyph: '🐘', label: 'Elephant', category: 'POLITICAL' },
  { id: 'BICYCLE', glyph: '🚲', label: 'Bicycle', category: 'POLITICAL' },
  { id: 'RISING_SUN', glyph: '☀️', label: 'Sun', category: 'POLITICAL' },
  { id: 'TWO_LEAVES', glyph: '🌿', label: 'Leaves', category: 'POLITICAL' },
  { id: 'BROOM', glyph: '🧹', label: 'Broom', category: 'POLITICAL' },
  { id: 'TORCH_FLAME', glyph: '🔥', label: 'Torch', category: 'POLITICAL' },

  // Houses & Community Building
  { id: 'HOUSE', glyph: '🏠', label: 'House', category: 'HOUSES' },
  { id: 'HOME_GARDEN', glyph: '🏡', label: 'Home', category: 'HOUSES' },
  { id: 'FORT_CASTLE', glyph: '🏰', label: 'Fort', category: 'HOUSES' },
  { id: 'CIVIC_HALL', glyph: '🏛️', label: 'Hall', category: 'HOUSES' },
  { id: 'CITY_TOWER', glyph: '🏙️', label: 'City', category: 'HOUSES' },

  // Flowers & Nature
  { id: 'HIBISCUS', glyph: '🌺', label: 'Hibiscus', category: 'FLOWERS' },
  { id: 'CHERRY_BLOSSOM', glyph: '🌸', label: 'Blossom', category: 'FLOWERS' },
  { id: 'SUNFLOWER', glyph: '🌻', label: 'Sunflower', category: 'FLOWERS' },
  { id: 'ROSE', glyph: '🌹', label: 'Rose', category: 'FLOWERS' },
  { id: 'TULIP', glyph: '🌷', label: 'Tulip', category: 'FLOWERS' },
  { id: 'BOUQUET', glyph: '💐', label: 'Bouquet', category: 'FLOWERS' },

  // Universal & Fun Icons
  { id: 'STAR', glyph: '★', label: 'Star', category: 'FUN' },
  { id: 'HEART_RED', glyph: '❤️', label: 'Heart', category: 'FUN' },
  { id: 'PEACE_DOVE', glyph: '🕊️', label: 'Dove', category: 'FUN' },
  { id: 'CROWN', glyph: '👑', label: 'Crown', category: 'FUN' },
  { id: 'SHIELD', glyph: '🛡️', label: 'Shield', category: 'FUN' },
  { id: 'TROPHY', glyph: '🏆', label: 'Trophy', category: 'FUN' },
];

export const BULLET_CATEGORIES: Array<{
  id: BulletCategory;
  label: string;
  defaultSymbol: BulletSymbolId;
}> = [
  { id: 'MISSILE', label: 'Missiles', defaultSymbol: 'MISSILE_ROCKET' },
  { id: 'BULLET', label: 'Bullets', defaultSymbol: 'BULLET_ROUND' },
  { id: 'SOLDIERS', label: 'Soldiers', defaultSymbol: 'SOLDIER_HELMET' },
  { id: 'PILGRIMS', label: 'Pilgrims', defaultSymbol: 'PILGRIM_WALKER' },
  { id: 'FOLLOWERS', label: 'Followers', defaultSymbol: 'FOLLOWER_BADGE' },
  { id: 'MONEY', label: 'Money / Funds', defaultSymbol: 'MONEY_COIN' },
  { id: 'PEACE_ENVOYS', label: 'Peace / Flowers', defaultSymbol: 'FLOWER_UNIT' },
];

export const BULLET_SYMBOLS: Array<{
  id: BulletSymbolId;
  glyph: string;
  label: string;
}> = [
  { id: 'MISSILE_ROCKET', glyph: '🚀', label: 'Missile' },
  { id: 'DART', glyph: '➤', label: 'Arrow' },
  { id: 'BULLET_ROUND', glyph: '🔸', label: 'Bullet' },
  { id: 'SOLDIER_HELMET', glyph: '🪖', label: 'Soldier' },
  { id: 'PILGRIM_WALKER', glyph: '🚶', label: 'Pilgrim' },
  { id: 'FOLLOWER_BADGE', glyph: '👥', label: 'Followers' },
  { id: 'MONEY_COIN', glyph: '₹', label: 'Rupee' },
  { id: 'HOUSE_UNIT', glyph: '🏠', label: 'House' },
  { id: 'FLOWER_UNIT', glyph: '🌸', label: 'Flower' },
  { id: 'ROSE_UNIT', glyph: '🌹', label: 'Rose' },
  { id: 'STAR_SHOT', glyph: '★', label: 'Star' },
  { id: 'CRESCENT_SHOT', glyph: '☪️', label: 'Crescent' },
  { id: 'HEART_PULSE', glyph: '❤️', label: 'Heart' },
  { id: 'PEACE_WING', glyph: '🕊️', label: 'Dove' },
  { id: 'LIGHTNING_BOLT', glyph: '⚡', label: 'Bolt' },
  { id: 'FLAME_UNIT', glyph: '🔥', label: 'Flame' },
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
  { id: 'EID', nameKey: 'eidName', descKey: 'eidDesc', accentHex: '#059669', glyph: '☪️' },
  { id: 'CHRISTMAS', nameKey: 'christmasName', descKey: 'christmasDesc', accentHex: '#DC2626', glyph: '✝️' },
  { id: 'GURPURAB', nameKey: 'gurpurabName', descKey: 'gurpurabDesc', accentHex: '#D97706', glyph: '☬' },
  { id: 'BUDDHA_PURNIMA', nameKey: 'buddhaName', descKey: 'buddhaDesc', accentHex: '#2563EB', glyph: '☸️' },
  { id: 'DIWALI', nameKey: 'diwaliName', descKey: 'diwaliDesc', accentHex: '#EA580C', glyph: '🪔' },
  { id: 'HOLI', nameKey: 'holiName', descKey: 'holiDesc', accentHex: '#DB2777', glyph: '🎨' },
  { id: 'HARVEST', nameKey: 'harvestName', descKey: 'harvestDesc', accentHex: '#0D9488', glyph: '🌾' },
  { id: 'NONE', nameKey: 'classicName', descKey: 'classicDesc', accentHex: '#475569', glyph: '🇮🇳' },
];

export function getDistrictSymbolGlyph(
  symbolId: DistrictSymbolId,
  customEmoji?: string
): string {
  if (customEmoji && customEmoji.trim().length > 0) return customEmoji.trim();
  return DISTRICT_SYMBOLS.find((s) => s.id === symbolId)?.glyph ?? '★';
}

export function getBulletSymbolGlyph(
  symbolId: BulletSymbolId,
  customEmoji?: string
): string {
  if (customEmoji && customEmoji.trim().length > 0) return customEmoji.trim();
  return BULLET_SYMBOLS.find((s) => s.id === symbolId)?.glyph ?? '🚀';
}

/**
 * Resolves effective Team IDs so any players sharing the SAME Symbol + Color
 * automatically become teammates!
 */
export function computeSymbolColorSignature(p: {
  districtSymbol: DistrictSymbolId;
  customDistrictEmoji?: string;
  colorKey: PlayerColorKey;
}): string {
  const glyph = getDistrictSymbolGlyph(p.districtSymbol, p.customDistrictEmoji);
  return `${glyph}::${p.colorKey}`;
}

export function getFactionPalettes(
  profileOrColorKey: PlayerProfile | PlayerColorKey,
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
    : 'MISSILE_ROCKET';
  const playerBulletColor: string =
    isProfile && profileOrColorKey.bulletColorHex !== 'MATCH_DISTRICT'
      ? profileOrColorKey.bulletColorHex
      : playerCol.darkHex;

  const fallbackPool: PlayerColorKey[] = (
    Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[]
  ).filter((k) => k !== playerColorKey);

  const buildRivalPalette = (
    fid: 'rival_1' | 'rival_2' | 'rival_3',
    fallbackIdx: number,
    defaultSym: DistrictSymbolId,
    defaultBullet: BulletSymbolId,
    defaultEmblem: FactionPalette['emblem'],
    defaultProjectile: FactionPalette['projectile']
  ): FactionPalette => {
    const part = participants.find((p) => p.factionId === fid);
    const colKey = part?.colorKey ?? fallbackPool[fallbackIdx];
    const col = PLAYER_COLOR_PALETTES[colKey] ?? PLAYER_COLOR_PALETTES[fallbackPool[fallbackIdx]];
    return {
      id: fid,
      name: part?.displayName ?? fid,
      teamId: part?.teamId ?? `team_${fid}`,
      ...col,
      emblem: defaultEmblem,
      districtSymbol: part?.districtSymbol ?? defaultSym,
      customDistrictEmoji: part?.customDistrictEmoji,
      bulletSymbol: part?.bulletSymbol ?? defaultBullet,
      customBulletEmoji: part?.customBulletEmoji,
      bulletColorHex: part?.bulletColorHex ?? col.darkHex,
      projectile: defaultProjectile,
    };
  };

  const pSelf = participants.find((p) => p.factionId === 'player');

  return {
    neutral: {
      id: 'neutral',
      name: 'Neutral',
      teamId: 'team_neutral',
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
      teamId: pSelf?.teamId ?? 'team_player',
      ...playerCol,
      emblem: 'PEACOCK',
      districtSymbol: playerDistrictSym,
      customDistrictEmoji: isProfile ? profileOrColorKey.customDistrictEmoji : undefined,
      bulletSymbol: playerBulletSym,
      customBulletEmoji: isProfile ? profileOrColorKey.customBulletEmoji : undefined,
      bulletColorHex: playerBulletColor,
      projectile: 'GARUDA_DART',
    },
    rival_1: buildRivalPalette('rival_1', 0, 'CRESCENT', 'BULLET_ROUND', 'TIGER', 'CRESCENT_WAVE'),
    rival_2: buildRivalPalette('rival_2', 1, 'HOUSE', 'HOUSE_UNIT', 'ELEPHANT', 'SPEAR_NODE'),
    rival_3: buildRivalPalette('rival_3', 2, 'HIBISCUS', 'FLOWER_UNIT', 'LION', 'SURYA_ORB'),
  };
}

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
  colorKey: PlayerColorKey;
  bullet: BulletSymbolId;
}

/**
 * Diverse pan-India player pool across all states & scripts:
 * - Hindi names in English AND Devanagari
 * - Gujarati names (Patel, Desai, Shah, Jadeja, Mehta)
 * - Malayalam names in English AND Malayalam script
 * - Authentic Muslim names (Sayyid + Thangal, Thangal, Musliyar, Hudawi, Wafi, Baqavi, pan-India)
 * - Hindu, Christian, Sikh, Buddhist, Parsi, Jain & Northeast names with front/mid/back initials
 */
const AUTHENTIC_PLAYER_POOL: AuthenticPlayerSeed[] = [
  // Hindi / North India (English + Devanagari)
  { name: 'रवि शर्मा', state: 'Uttar Pradesh', district: 'Lucknow', symbol: 'HOUSE', colorKey: 'SAFFRON_ORANGE', bullet: 'HOUSE_UNIT' },
  { name: 'अंकिता सिंह', state: 'Bihar', district: 'Patna', symbol: 'CHERRY_BLOSSOM', colorKey: 'ROSE_MAGENTA', bullet: 'FLOWER_UNIT' },
  { name: 'अमित गुप्ता', state: 'Delhi', district: 'New Delhi', symbol: 'BROOM', colorKey: 'PEACOCK_BLUE', bullet: 'MISSILE_ROCKET' },
  { name: 'दीपक यादव', state: 'Uttar Pradesh', district: 'Varanasi', symbol: 'BICYCLE', colorKey: 'CRIMSON_RED', bullet: 'BULLET_ROUND' },
  { name: 'प्रिया वर्मा', state: 'Madhya Pradesh', district: 'Bhopal', symbol: 'ROSE', colorKey: 'ROYAL_PURPLE', bullet: 'ROSE_UNIT' },
  { name: 'Aarav Sharma', state: 'Uttarakhand', district: 'Dehradun', symbol: 'OM', colorKey: 'SAFFRON_ORANGE', bullet: 'FLAME_UNIT' },
  { name: 'S.K. Mishra', state: 'Uttar Pradesh', district: 'Agra', symbol: 'LOTUS', colorKey: 'AMBER_GOLD', bullet: 'MISSILE_ROCKET' },
  { name: 'Neha Tiwari', state: 'Madhya Pradesh', district: 'Indore', symbol: 'SUNFLOWER', colorKey: 'EMERALD_GREEN', bullet: 'FLOWER_UNIT' },
  { name: 'Pradeep Kumar Verma', state: 'Uttar Pradesh', district: 'Kanpur Nagar', symbol: 'ELEPHANT_PARTY', colorKey: 'INDIGO_NAVY', bullet: 'DART' },
  { name: 'Vikram Singh Rathore', state: 'Rajasthan', district: 'Udaipur', symbol: 'FORT_CASTLE', colorKey: 'CRIMSON_RED', bullet: 'SOLDIER_HELMET' },
  { name: 'Nisha Jaipur', state: 'Rajasthan', district: 'Jaipur', symbol: 'CROWN', colorKey: 'ROSE_MAGENTA', bullet: 'STAR_SHOT' },

  // Gujarati Names
  { name: 'Jignesh Patel', state: 'Gujarat', district: 'Ahmedabad', symbol: 'HOUSE', colorKey: 'AMBER_GOLD', bullet: 'HOUSE_UNIT' },
  { name: 'Kajal Desai', state: 'Gujarat', district: 'Surat', symbol: 'HIBISCUS', colorKey: 'ROSE_MAGENTA', bullet: 'FLOWER_UNIT' },
  { name: 'Harshvardhan Jadeja', state: 'Gujarat', district: 'Rajkot', symbol: 'SHIELD', colorKey: 'CRIMSON_RED', bullet: 'MISSILE_ROCKET' },
  { name: 'Dhruv Mehta', state: 'Gujarat', district: 'Vadodara', symbol: 'CIVIC_HALL', colorKey: 'TEAL_LAGOON', bullet: 'MONEY_COIN' },
  { name: 'Binal Shah', state: 'Gujarat', district: 'Gandhinagar', symbol: 'PEACE_DOVE', colorKey: 'PEACOCK_BLUE', bullet: 'PEACE_WING' },

  // Malayalam Script & Kerala / South Muslim & Diverse Names
  { name: 'സഈദ് തൃശ്ശൂർ', state: 'Kerala', district: 'Thrissur', symbol: 'CRESCENT', colorKey: 'EMERALD_GREEN', bullet: 'CRESCENT_SHOT' },
  { name: 'രാഹുൽ നായർ', state: 'Kerala', district: 'Ernakulam', symbol: 'HAMMER_SICKLE', colorKey: 'CRIMSON_RED', bullet: 'STAR_SHOT' },
  { name: 'ഫാത്തിമ എം.എ.', state: 'Kerala', district: 'Malappuram', symbol: 'HIBISCUS', colorKey: 'ROSE_MAGENTA', bullet: 'FLOWER_UNIT' },
  { name: 'ആഷിഖ് വാഫി', state: 'Kerala', district: 'Kozhikode', symbol: 'HOUSE', colorKey: 'TEAL_LAGOON', bullet: 'HOUSE_UNIT' },
  { name: 'Sayyid Mohammed Shihab Thangal', state: 'Kerala', district: 'Malappuram', symbol: 'CRESCENT', colorKey: 'EMERALD_GREEN', bullet: 'CRESCENT_SHOT' },
  { name: 'Mohammed Ali Thangal', state: 'Kerala', district: 'Kozhikode', symbol: 'TWO_LEAVES', colorKey: 'EMERALD_GREEN', bullet: 'STAR_SHOT' },
  { name: 'Sayyid Hashim', state: 'Kerala', district: 'Kannur', symbol: 'STAR', colorKey: 'TEAL_LAGOON', bullet: 'MISSILE_ROCKET' },
  { name: 'Abubakar Musliyar', state: 'Kerala', district: 'Kasaragod', symbol: 'CRESCENT', colorKey: 'EMERALD_GREEN', bullet: 'PEACE_WING' },
  { name: 'K.T. Abdurahman Musliyar', state: 'Kerala', district: 'Palakkad', symbol: 'HOME_GARDEN', colorKey: 'TEAL_LAGOON', bullet: 'HOUSE_UNIT' },
  { name: 'Rashid Hudawi', state: 'Kerala', district: 'Malappuram', symbol: 'CRESCENT', colorKey: 'PEACOCK_BLUE', bullet: 'STAR_SHOT' },
  { name: 'Nisar Wafi', state: 'Kerala', district: 'Thrissur', symbol: 'TORCH_FLAME', colorKey: 'INDIGO_NAVY', bullet: 'LIGHTNING_BOLT' },
  { name: 'Muhammed Saeed Baqavi', state: 'Kerala', district: 'Thrissur', symbol: 'PEACE_DOVE', colorKey: 'EMERALD_GREEN', bullet: 'PEACE_WING' },
  { name: 'K.P. Rajesh Nair', state: 'Kerala', district: 'Thiruvananthapuram', symbol: 'OM', colorKey: 'SAFFRON_ORANGE', bullet: 'MISSILE_ROCKET' },
  { name: 'Ramesh P. Menon', state: 'Kerala', district: 'Palakkad', symbol: 'HAMMER_SICKLE', colorKey: 'CRIMSON_RED', bullet: 'FLAME_UNIT' },
  { name: 'Arjun K.P.', state: 'Kerala', district: 'Pathanamthitta', symbol: 'HOUSE', colorKey: 'PEACOCK_BLUE', bullet: 'HOUSE_UNIT' },
  { name: 'A.K. Thomas', state: 'Kerala', district: 'Kottayam', symbol: 'CROSS', colorKey: 'PEACOCK_BLUE', bullet: 'PEACE_WING' },
  { name: 'Annamma Kurian', state: 'Kerala', district: 'Thrissur', symbol: 'TULIP', colorKey: 'ROSE_MAGENTA', bullet: 'FLOWER_UNIT' },

  // Pan-India Muslim, Christian, Sikh, Buddhist, Marathi, Tamil, Telugu, Bengali, Northeast, Parsi
  { name: 'Syed Irfan Ali', state: 'Uttar Pradesh', district: 'Prayagraj', symbol: 'CRESCENT', colorKey: 'EMERALD_GREEN', bullet: 'STAR_SHOT' },
  { name: 'Aisha Siddiqui', state: 'Delhi', district: 'Central Delhi', symbol: 'HEART_RED', colorKey: 'ROSE_MAGENTA', bullet: 'HEART_PULSE' },
  { name: 'Imran Qureshi', state: 'Maharashtra', district: 'Nagpur', symbol: 'CRESCENT', colorKey: 'TEAL_LAGOON', bullet: 'MISSILE_ROCKET' },
  { name: 'Farooq Dar', state: 'Jammu and Kashmir', district: 'Srinagar', symbol: 'CHERRY_BLOSSOM', colorKey: 'ROYAL_PURPLE', bullet: 'FLOWER_UNIT' },
  { name: 'Meera Madurai', state: 'Tamil Nadu', district: 'Madurai', symbol: 'RISING_SUN', colorKey: 'CRIMSON_RED', bullet: 'LIGHTNING_BOLT' },
  { name: 'Karthik S.R.', state: 'Tamil Nadu', district: 'Coimbatore', symbol: 'TWO_LEAVES', colorKey: 'EMERALD_GREEN', bullet: 'MONEY_COIN' },
  { name: 'B.S. Venkatesh', state: 'Karnataka', district: 'Bengaluru Urban', symbol: 'CITY_TOWER', colorKey: 'INDIGO_NAVY', bullet: 'MISSILE_ROCKET' },
  { name: 'Ananya Reddy', state: 'Telangana', district: 'Hyderabad', symbol: 'BOUQUET', colorKey: 'ROSE_MAGENTA', bullet: 'FLOWER_UNIT' },
  { name: 'Sachin Ramesh Kulkarni', state: 'Maharashtra', district: 'Pune', symbol: 'FORT_CASTLE', colorKey: 'SAFFRON_ORANGE', bullet: 'DART' },
  { name: 'Cyrus Mistry', state: 'Maharashtra', district: 'Mumbai City', symbol: 'CITY_TOWER', colorKey: 'CHARCOAL_SLATE', bullet: 'MONEY_COIN' },
  { name: 'Francis D\'Souza', state: 'Goa', district: 'North Goa', symbol: 'CROSS', colorKey: 'PEACOCK_BLUE', bullet: 'PEACE_WING' },
  { name: 'Harpreet Singh Gill', state: 'Punjab', district: 'Amritsar', symbol: 'KHANDA', colorKey: 'AMBER_GOLD', bullet: 'SOLDIER_HELMET' },
  { name: 'Simran Kaur Sandhu', state: 'Punjab', district: 'Ludhiana', symbol: 'KHANDA', colorKey: 'SAFFRON_ORANGE', bullet: 'LIGHTNING_BOLT' },
  { name: 'Subhash Chatterjee', state: 'West Bengal', district: 'Kolkata', symbol: 'TWO_LEAVES', colorKey: 'EMERALD_GREEN', bullet: 'STAR_SHOT' },
  { name: 'Ananya Sen', state: 'West Bengal', district: 'Howrah', symbol: 'HAMMER_SICKLE', colorKey: 'CRIMSON_RED', bullet: 'FLAME_UNIT' },
  { name: 'R.K. Patnaik', state: 'Odisha', district: 'Cuttack', symbol: 'SHIELD', colorKey: 'PEACOCK_BLUE', bullet: 'MISSILE_ROCKET' },
  { name: 'Himanta Gogoi', state: 'Assam', district: 'Guwahati', symbol: 'SUNFLOWER', colorKey: 'TEAL_LAGOON', bullet: 'FLOWER_UNIT' },
  { name: 'R.S. Sangma', state: 'Meghalaya', district: 'East Khasi Hills', symbol: 'CROSS', colorKey: 'TEAL_LAGOON', bullet: 'PEACE_WING' },
  { name: 'Pema Dorjee', state: 'Arunachal Pradesh', district: 'Tawang', symbol: 'DHARMA_WHEEL', colorKey: 'PEACOCK_BLUE', bullet: 'STAR_SHOT' },
  { name: 'Rigzin Norbu', state: 'Ladakh', district: 'Leh', symbol: 'DHARMA_WHEEL', colorKey: 'INDIGO_NAVY', bullet: 'PILGRIM_WALKER' },
  { name: 'Siddharth Kamble', state: 'Maharashtra', district: 'Nagpur', symbol: 'DHARMA_WHEEL', colorKey: 'ROYAL_PURPLE', bullet: 'FOLLOWER_BADGE' },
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
    return (Array.from(cleaned[0])[0] + Array.from(cleaned[cleaned.length - 1])[0]).toUpperCase();
  }
  return Array.from(name).slice(0, 2).join('').toUpperCase();
}

export function getEffectiveCommanders(
  profile: Pick<PlayerProfile, 'customCommanders' | 'customCommanderNames'>,
  isOnlineMultiplayer = false
): GeneralItem[] {
  const base = INDIAN_GENERALS.map((g) => {
    const customName = !isOnlineMultiplayer ? profile.customCommanderNames?.[g.id]?.trim() : '';
    return customName ? { ...g, name: customName } : g;
  });
  if (isOnlineMultiplayer || !profile.customCommanders?.length) {
    return base;
  }
  return [...base, ...profile.customCommanders];
}

/**
 * Generates diverse pan-Indian players and assigns Team IDs:
 * - When preferredStateName is set (e.g. a user picks Kerala for a 4P match), prioritizes
 *   local players from that state alongside pan-India rivals!
 * - Players who share the SAME District Symbol + Color automatically become Teammates!
 * - In TEAM_2V2, guarantees an allied partner matching your Symbol + Color vs rival squad.
 */
export function generateRegionalOpponents(
  playerRegion: IndianRegionId,
  playerMmr: number,
  factionIds: FactionId[],
  excludeNames: string[] = [],
  playerProfile?: Pick<
    PlayerProfile,
    'playerColorKey' | 'districtSymbol' | 'customDistrictEmoji'
  >,
  matchFormat: MatchFormat = 'ARENA_4P',
  preferredStateName?: string
): MatchParticipant[] {
  const sameStatePool: AuthenticPlayerSeed[] = [];
  const sameRegionPool: AuthenticPlayerSeed[] = [];
  const otherRegionPool: AuthenticPlayerSeed[] = [];

  for (const seed of AUTHENTIC_PLAYER_POOL) {
    if (excludeNames.includes(seed.name)) continue;
    const st = getStateRecord(seed.state);
    if (preferredStateName && st.stateName.toLowerCase() === preferredStateName.toLowerCase()) {
      sameStatePool.push(seed);
    } else if (st.regionId === playerRegion) {
      sameRegionPool.push(seed);
    } else {
      otherRegionPool.push(seed);
    }
  }

  const shuffledState = [...sameStatePool].sort(() => Math.random() - 0.5);
  const shuffledSame = [...sameRegionPool].sort(() => Math.random() - 0.5);
  const shuffledOther = [...otherRegionPool].sort(() => Math.random() - 0.5);

  // If a specific state was chosen, fill 1-2 slots from that state first + diverse pan-India players!
  const combined =
    shuffledState.length > 0
      ? [
          ...shuffledState.slice(0, 2),
          ...shuffledOther.slice(0, 1),
          ...shuffledSame.slice(0, 1),
          ...shuffledState.slice(2),
          ...shuffledOther.slice(1),
          ...shuffledSame.slice(1),
        ]
      : [
          ...shuffledOther.slice(0, 2),
          ...shuffledSame.slice(0, 2),
          ...shuffledOther.slice(2),
          ...shuffledSame.slice(2),
        ];

  const playerSig = playerProfile
    ? computeSymbolColorSignature({
        districtSymbol: playerProfile.districtSymbol,
        customDistrictEmoji: playerProfile.customDistrictEmoji,
        colorKey: playerProfile.playerColorKey,
      })
    : null;

  const fallbackColorPool = (
    Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[]
  ).filter((k) => k !== playerProfile?.playerColorKey);

  // In 2v2 Team mode, rival_1 is player's allied squadmate; in 1v1 and 4P Arena, all opponents are distinct!
  const autoAllyFaction: FactionId | null =
    matchFormat === 'TEAM_2V2' && factionIds.includes('rival_1') ? 'rival_1' : null;

  const generated = factionIds.map((factionId, idx) => {
    const pick = combined[idx % combined.length];
    const st = getStateRecord(pick.state);
    const dists = getDistrictsForState(st.stateName);
    const districtName =
      pick.district && dists.includes(pick.district)
        ? pick.district
        : dists[idx % dists.length];

    const isForcedAlly = Boolean(playerProfile && factionId === autoAllyFaction);
    const isRivalSquadMate =
      matchFormat === 'TEAM_2V2' && (factionId === 'rival_2' || factionId === 'rival_3');

    const chosenColorKey: PlayerColorKey = isForcedAlly
      ? playerProfile!.playerColorKey
      : isRivalSquadMate
        ? fallbackColorPool[0]
        : pick.colorKey === playerProfile?.playerColorKey
          ? fallbackColorPool[idx % fallbackColorPool.length]
          : pick.colorKey;

    const chosenSymbol: DistrictSymbolId = isForcedAlly
      ? playerProfile!.districtSymbol
      : isRivalSquadMate
        ? 'SHIELD'
        : pick.symbol === playerProfile?.districtSymbol
          ? 'TROPHY'
          : pick.symbol;

    const chosenCustomEmoji = isForcedAlly ? playerProfile!.customDistrictEmoji : undefined;

    const colPalette = PLAYER_COLOR_PALETTES[chosenColorKey] ?? PLAYER_COLOR_PALETTES.PEACOCK_BLUE;
    const mmrVariance = Math.floor((Math.random() - 0.45) * 140);

    const sig = computeSymbolColorSignature({
      districtSymbol: chosenSymbol,
      customDistrictEmoji: chosenCustomEmoji,
      colorKey: chosenColorKey,
    });

    const teamId =
      isForcedAlly && playerSig && sig === playerSig
        ? 'team_player'
        : isRivalSquadMate
          ? 'team_beta'
          : `team_${factionId}_${sig}`;

    return {
      id: `player_${factionId}_${Math.random().toString(36).slice(2, 7)}`,
      factionId,
      teamId,
      displayName: pick.name,
      stateName: st.stateName,
      districtName,
      regionId: st.regionId,
      avatarInitials: computeAvatarInitials(pick.name),
      avatarBg: colPalette.baseHex,
      colorKey: chosenColorKey,
      districtSymbol: chosenSymbol,
      customDistrictEmoji: chosenCustomEmoji,
      bulletSymbol: pick.bullet,
      bulletColorHex: colPalette.darkHex,
      mmr: Math.max(850, playerMmr + mmrVariance),
      stars: Math.max(12, Math.floor((playerMmr + mmrVariance) / 28)),
      equippedAbility: ABILITIES[(idx + Math.floor(Math.random() * 3)) % ABILITIES.length],
      _isAutonomous: true,
      _personality: PERSONALITIES[idx % PERSONALITIES.length],
      _reactionDelayMs: 280 + Math.floor(Math.random() * 340),
    };
  });

  // Guarantee zero visual/name collisions against player or other opponents
  if (playerProfile) {
    const pseudoSelf: MatchParticipant = {
      id: 'local_self',
      factionId: 'player',
      teamId: 'team_player',
      displayName: excludeNames[0] ?? 'Player',
      stateName: '',
      regionId: playerRegion,
      avatarInitials: 'IN',
      avatarBg: PLAYER_COLOR_PALETTES[playerProfile.playerColorKey].baseHex,
      colorKey: playerProfile.playerColorKey,
      districtSymbol: playerProfile.districtSymbol,
      customDistrictEmoji: playerProfile.customDistrictEmoji,
      bulletSymbol: 'MISSILE_ROCKET',
      bulletColorHex: PLAYER_COLOR_PALETTES[playerProfile.playerColorKey].darkHex,
      mmr: playerMmr,
      stars: 0,
      equippedAbility: 'AIRDROP',
      _isAutonomous: false,
    };
    return ensureDistinctMatchVisuals(pseudoSelf, generated);
  }

  return generated;
}

/**
 * Ensures NO opposing participant (offline OR online) shares the local player's
 * or another opponent's display color, district symbol, or display name.
 * Preserves intentional 2v2 / Clan War allies (teamId === 'team_player').
 */
export function ensureDistinctMatchVisuals(
  localSelf: MatchParticipant,
  allParticipants: MatchParticipant[]
): MatchParticipant[] {
  const allColorKeys = Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[];
  const allSymbolIds: DistrictSymbolId[] = DISTRICT_SYMBOLS.map((s) => s.id);

  const usedOpponentColors = new Set<PlayerColorKey>([localSelf.colorKey]);
  const usedOpponentSymbols = new Set<DistrictSymbolId>([localSelf.districtSymbol]);
  const usedNames = new Set<string>([localSelf.displayName.trim().toLowerCase()]);
  const localEmoji = (localSelf.customDistrictEmoji ?? '').trim();

  return allParticipants.map((p) => {
    if (p.id === localSelf.id || p.factionId === localSelf.factionId) {
      return p;
    }

    const isAllied = p.teamId === localSelf.teamId;

    // 1. Unique Name (never duplicate player name or another participant name)
    let nextName = p.displayName.trim() || 'Commander';
    if (usedNames.has(nextName.toLowerCase())) {
      const placeTag = p.districtName ?? p.stateName;
      const candidate = `${nextName} (${placeTag})`;
      nextName = usedNames.has(candidate.toLowerCase())
        ? `${nextName} · ${p.stateName.slice(0, 3).toUpperCase()}`
        : candidate;
    }
    usedNames.add(nextName.toLowerCase());

    if (isAllied) {
      return {
        ...p,
        displayName: nextName,
        avatarInitials: computeAvatarInitials(nextName),
      };
    }

    // 2. Opponents MUST have a distinct color from player & other opponents
    let nextColorKey = p.colorKey;
    if (usedOpponentColors.has(nextColorKey)) {
      const freeColor = allColorKeys.find((ck) => !usedOpponentColors.has(ck));
      if (freeColor) nextColorKey = freeColor;
    }
    usedOpponentColors.add(nextColorKey);
    const pal = PLAYER_COLOR_PALETTES[nextColorKey] ?? PLAYER_COLOR_PALETTES.CRIMSON_RED;

    // 3. Opponents MUST have a distinct symbol (and never match player's custom emoji)
    let nextSymbol = p.districtSymbol;
    let nextCustomEmoji = p.customDistrictEmoji;
    if (localEmoji && nextCustomEmoji && nextCustomEmoji.trim() === localEmoji) {
      nextCustomEmoji = undefined;
    }
    if (usedOpponentSymbols.has(nextSymbol)) {
      const freeSym = allSymbolIds.find((sym) => !usedOpponentSymbols.has(sym));
      if (freeSym) {
        nextSymbol = freeSym;
        nextCustomEmoji = undefined;
      }
    }
    usedOpponentSymbols.add(nextSymbol);

    return {
      ...p,
      displayName: nextName,
      avatarInitials: computeAvatarInitials(nextName),
      colorKey: nextColorKey,
      avatarBg: pal.baseHex,
      bulletColorHex:
        p.bulletColorHex === localSelf.bulletColorHex ? pal.darkHex : p.bulletColorHex,
      districtSymbol: nextSymbol,
      customDistrictEmoji: nextCustomEmoji,
    };
  });
}

export interface DiscoverablePlayer {
  id: string;
  displayName: string;
  stateName: string;
  districtName: string;
  regionId: IndianRegionId;
  districtSymbol: DistrictSymbolId;
  colorKey: PlayerColorKey;
  bulletSymbol: BulletSymbolId;
  mmr: number;
  stars: number;
  level: number;
  conqueredCount: number;
}

const REGIONAL_SURNAME_BANK: Record<IndianRegionId, string[]> = {
  SOUTH: ['Nair', 'Menon', 'Hudawi', 'Thangal', 'Reddy', 'Krishnan', 'Thomas', 'Rao'],
  NORTH: ['Sharma', 'Verma', 'Gill', 'Kaur', 'Mishra', 'Dar', 'Siddiqui', 'Rathore'],
  WEST: ['Patel', 'Desai', 'Shah', 'Kulkarni', 'Mehta', 'Jadeja', 'Mistry', 'Joshi'],
  EAST: ['Chatterjee', 'Sen', 'Patnaik', 'Singh', 'Das', 'Kumar', 'Bose', 'Mohanty'],
  CENTRAL: ['Tiwari', 'Dubey', 'Chouhan', 'Patel', 'Thakur', 'Baghel'],
  NORTHEAST: ['Gogoi', 'Sangma', 'Dorjee', 'Devi', 'Jamir', 'Lalthanga', 'Boro'],
};

const REGIONAL_FIRST_BANK = [
  'Arjun', 'Fathima', 'Vikram', 'Ananya', 'Rashid', 'Kiran', 'Sneha', 'Imran',
  'Deepak', 'Meera', 'Harpreet', 'Lakshmi', 'Nikhil', 'Ayesha', 'Rohan', 'Priya',
];

export function discoverPlayersByRegion(
  stateFilter: string,
  searchQuery: string,
  blockedNames: string[] = []
): DiscoverablePlayer[] {
  const blockedSet = new Set(blockedNames.map((b) => b.toLowerCase()));
  const q = searchQuery.trim().toLowerCase();

  const poolResults: DiscoverablePlayer[] = AUTHENTIC_PLAYER_POOL.filter((seed) => {
    if (blockedSet.has(seed.name.toLowerCase())) return false;
    const st = getStateRecord(seed.state);
    if (stateFilter !== 'ALL' && st.stateName !== stateFilter) return false;
    if (!q) return true;
    return (
      seed.name.toLowerCase().includes(q) ||
      st.stateName.toLowerCase().includes(q) ||
      (seed.district ?? '').toLowerCase().includes(q)
    );
  }).map((seed, idx) => {
    const st = getStateRecord(seed.state);
    const dist = seed.district ?? st.capital;
    return {
      id: `dir_${st.stateName.replace(/\s+/g, '_').toLowerCase()}_${idx}_${seed.name.slice(0, 4)}`,
      displayName: seed.name,
      stateName: st.stateName,
      districtName: dist,
      regionId: st.regionId,
      districtSymbol: seed.symbol,
      colorKey: seed.colorKey,
      bulletSymbol: seed.bullet,
      mmr: 1020 + ((idx * 37) % 340),
      stars: 28 + ((idx * 9) % 45),
      level: 2 + (idx % 6),
      conqueredCount: 2 + (idx % 12),
    };
  });

  // Guarantee rich district players exist for every selected Indian state (or search match)
  const statesToFill =
    stateFilter === 'ALL'
      ? ALL_INDIAN_STATES_AND_UTS.filter((s) =>
          q
            ? s.stateName.toLowerCase().includes(q) ||
              s.districts.some((d) => d.toLowerCase().includes(q))
            : false
        ).slice(0, 4)
      : [getStateRecord(stateFilter)];

  const colorKeys = Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[];
  const symIds: DistrictSymbolId[] = [
    'STAR', 'CRESCENT', 'OM', 'CROSS', 'LOTUS', 'HOUSE', 'FORT_CASTLE', 'SUNFLOWER', 'KHANDA',
  ];

  const existingNames = new Set(poolResults.map((r) => r.displayName.toLowerCase()));

  for (const st of statesToFill) {
    const surnames = REGIONAL_SURNAME_BANK[st.regionId] ?? REGIONAL_SURNAME_BANK.NORTH;
    const seedNum = st.stateName.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const matchingDistricts = q
      ? st.districts.filter((d) => d.toLowerCase().includes(q))
      : st.districts;
    const distList = matchingDistricts.length > 0 ? matchingDistricts : st.districts;

    for (let i = 0; i < Math.min(6, distList.length); i++) {
      const distName = distList[i];
      const fn = REGIONAL_FIRST_BANK[(seedNum + i * 3) % REGIONAL_FIRST_BANK.length];
      const ln = surnames[(seedNum + i * 5) % surnames.length];
      const displayName = `${fn} ${ln}`;
      if (blockedSet.has(displayName.toLowerCase()) || existingNames.has(displayName.toLowerCase())) {
        continue;
      }
      if (
        q &&
        !displayName.toLowerCase().includes(q) &&
        !distName.toLowerCase().includes(q) &&
        !st.stateName.toLowerCase().includes(q)
      ) {
        continue;
      }
      existingNames.add(displayName.toLowerCase());
      poolResults.push({
        id: `dir_gen_${st.stateName.replace(/\s+/g, '_').toLowerCase()}_${i}`,
        displayName,
        stateName: st.stateName,
        districtName: distName,
        regionId: st.regionId,
        districtSymbol: symIds[(seedNum + i) % symIds.length],
        colorKey: colorKeys[(seedNum + i * 2) % colorKeys.length],
        bulletSymbol: 'MISSILE_ROCKET',
        mmr: 980 + ((seedNum + i * 41) % 360),
        stars: 22 + ((seedNum + i * 7) % 40),
        level: 2 + ((seedNum + i) % 5),
        conqueredCount: 2 + ((seedNum + i) % 10),
      });
    }
  }

  return poolResults.slice(0, 24);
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
    customDistrictEmoji: '',
    bulletCategory: 'MISSILE',
    bulletSymbol: 'MISSILE_ROCKET',
    customBulletEmoji: '',
    bulletColorHex: 'MATCH_DISTRICT',
    foreignAidTargetMode: 'SELECTED',
    conqueredStates: [],
    contestedStates: [],
    totalIndiaWins: 0,
    xp: 0,
    playerLevel: 1,
    seasonId: 1,
    seasonPoints: 0,
    rankTier: 'BRONZE_1',
    levelUnlocked: 1,
    mmr: 1050,
    stars: 34,
    coins: 360,
    silverCoins: 450,
    gems: 40,
    upgradeTokens: 25,
    ownedCosmeticIds: [],
    extraWheelTickets: 1,
    silverTickets: 1,
    goldTickets: 0,
    royalTickets: 0,
    lastWheelSpinDate: '',
    clanId: null,
    pendingClanRequestIds: [],
    customClans: [],
    friends: DEFAULT_STARTER_FRIENDS,
    socialPosts: DEFAULT_SOCIAL_POSTS,
    postedSocialPresetIds: [],
    blockedPlayerNames: [],
    reportedPostIds: [],
    notifications: DEFAULT_INITIAL_NOTIFICATIONS,
    scheduledEvents: [],
    darkMode: false,
    customCommanders: [],
    customCommanderNames: {},
    customFestivals: [],
    activeCustomFestivalId: null,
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
