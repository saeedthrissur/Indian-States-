import {
  ActiveAbilityType,
  FactionId,
  FactionPalette,
  GeneralItem,
  IndianRegionId,
  LanguageCode,
  MatchParticipant,
  PlayerProfile,
} from '../types/game';

export interface IndianStateOption {
  stateName: string;
  regionId: IndianRegionId;
  regionLabel: string;
  suggestedLang: LanguageCode;
  cities: string[];
}

export const INDIAN_STATES: IndianStateOption[] = [
  { stateName: 'Kerala', regionId: 'SOUTH', regionLabel: 'South India', suggestedLang: 'ml', cities: ['Kochi', 'Kozhikode', 'Trivandrum', 'Thrissur'] },
  { stateName: 'Tamil Nadu', regionId: 'SOUTH', regionLabel: 'South India', suggestedLang: 'ta', cities: ['Chennai', 'Madurai', 'Coimbatore', 'Trichy'] },
  { stateName: 'Karnataka', regionId: 'SOUTH', regionLabel: 'South India', suggestedLang: 'en', cities: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'] },
  { stateName: 'Telangana', regionId: 'SOUTH', regionLabel: 'South India', suggestedLang: 'te', cities: ['Hyderabad', 'Warangal', 'Nizamabad'] },
  { stateName: 'Andhra Pradesh', regionId: 'SOUTH', regionLabel: 'South India', suggestedLang: 'te', cities: ['Vizag', 'Vijayawada', 'Tirupati'] },
  { stateName: 'Maharashtra', regionId: 'WEST', regionLabel: 'West India', suggestedLang: 'mr', cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'] },
  { stateName: 'Gujarat', regionId: 'WEST', regionLabel: 'West India', suggestedLang: 'hi', cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'] },
  { stateName: 'Rajasthan', regionId: 'NORTH', regionLabel: 'North India', suggestedLang: 'hi', cities: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota'] },
  { stateName: 'Uttar Pradesh', regionId: 'NORTH', regionLabel: 'North India', suggestedLang: 'hi', cities: ['Lucknow', 'Varanasi', 'Kanpur', 'Noida'] },
  { stateName: 'Delhi NCR', regionId: 'NORTH', regionLabel: 'North India', suggestedLang: 'hi', cities: ['New Delhi', 'Gurugram', 'Faridabad'] },
  { stateName: 'Punjab', regionId: 'NORTH', regionLabel: 'North India', suggestedLang: 'hi', cities: ['Chandigarh', 'Amritsar', 'Ludhiana'] },
  { stateName: 'Madhya Pradesh', regionId: 'CENTRAL', regionLabel: 'Central India', suggestedLang: 'hi', cities: ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur'] },
  { stateName: 'West Bengal', regionId: 'EAST', regionLabel: 'East India', suggestedLang: 'bn', cities: ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur'] },
  { stateName: 'Odisha', regionId: 'EAST', regionLabel: 'East India', suggestedLang: 'en', cities: ['Bhubaneswar', 'Cuttack', 'Puri'] },
  { stateName: 'Assam', regionId: 'NORTHEAST', regionLabel: 'Northeast India', suggestedLang: 'en', cities: ['Guwahati', 'Dibrugarh', 'Silchar'] },
];

export const PLAYER_COLOR_PALETTES: Record<
  PlayerProfile['playerColorKey'],
  { label: string; baseHex: string; lightHex: string; darkHex: string; strokeHex: string }
> = {
  PEACOCK_BLUE: {
    label: 'Mayura Blue',
    baseHex: '#3B95F6',
    lightHex: '#93C5FD',
    darkHex: '#1D4ED8',
    strokeHex: '#1E3A8A',
  },
  SAFFRON_GOLD: {
    label: 'Kesari Saffron',
    baseHex: '#F97316',
    lightHex: '#FDBA74',
    darkHex: '#C2410C',
    strokeHex: '#7C2D12',
  },
  CRIMSON_RED: {
    label: 'Sindoor Red',
    baseHex: '#EF4444',
    lightHex: '#FCA5A5',
    darkHex: '#B91C1C',
    strokeHex: '#7F1D1D',
  },
  EMERALD_TEAL: {
    label: 'Narmada Teal',
    baseHex: '#14B8A6',
    lightHex: '#5EEAD4',
    darkHex: '#0F766E',
    strokeHex: '#134E4A',
  },
};

export function getFactionPalettes(
  playerColorKey: PlayerProfile['playerColorKey']
): Record<FactionId, FactionPalette> {
  const playerCol = PLAYER_COLOR_PALETTES[playerColorKey];

  // Ensure rival colors never clash with player's chosen color
  const rival1 =
    playerColorKey === 'CRIMSON_RED'
      ? { baseHex: '#3B95F6', lightHex: '#93C5FD', darkHex: '#1D4ED8', strokeHex: '#1E3A8A' }
      : { baseHex: '#EC4899', lightHex: '#F9A8D4', darkHex: '#BE185D', strokeHex: '#831843' };

  const rival2 =
    playerColorKey === 'EMERALD_TEAL'
      ? { baseHex: '#8B5CF6', lightHex: '#C4B5FD', darkHex: '#6D28D9', strokeHex: '#4C1D95' }
      : { baseHex: '#22C55E', lightHex: '#86EFAC', darkHex: '#15803D', strokeHex: '#14532D' };

  const rival3 =
    playerColorKey === 'SAFFRON_GOLD'
      ? { baseHex: '#14B8A6', lightHex: '#5EEAD4', darkHex: '#0F766E', strokeHex: '#134E4A' }
      : { baseHex: '#EAB308', lightHex: '#FDE047', darkHex: '#A16207', strokeHex: '#713F12' };

  return {
    neutral: {
      id: 'neutral',
      name: 'Neutral',
      baseHex: '#A3ABB8',
      lightHex: '#CBD5E1',
      darkHex: '#64748B',
      strokeHex: '#FFFFFF',
      emblem: 'FORT',
      projectile: 'SPEAR_NODE',
    },
    player: {
      id: 'player',
      name: 'You',
      ...playerCol,
      emblem: 'PEACOCK',
      projectile: 'GARUDA_DART',
    },
    rival_1: {
      id: 'rival_1',
      name: 'Rival 1',
      ...rival1,
      emblem: 'TIGER',
      projectile: 'CRESCENT_WAVE',
    },
    rival_2: {
      id: 'rival_2',
      name: 'Rival 2',
      ...rival2,
      emblem: 'ELEPHANT',
      projectile: 'SPEAR_NODE',
    },
    rival_3: {
      id: 'rival_3',
      name: 'Rival 3',
      ...rival3,
      emblem: 'LION',
      projectile: 'SURYA_ORB',
    },
  };
}

export const INDIAN_GENERALS: GeneralItem[] = [
  {
    id: 'senapati_arjun',
    name: 'Senapati Arjun',
    title: 'Peacock Guard Captain',
    region: 'Indraprastha',
    rarity: 'COMMON',
    emblem: 'PEACOCK',
    bonusLabel: '+3 Starting Garrison',
    garrisonBonus: 3,
    productionBonus: 0,
    speedBonus: 0,
    unlockCostCoins: 0,
    accentHex: '#2563EB',
  },
  {
    id: 'raja_chola',
    name: 'Raja Chola',
    title: 'Southern Naval Sovereign',
    region: 'Thanjavur',
    rarity: 'RARE',
    emblem: 'TIGER',
    bonusLabel: '+15% Troop Speed',
    garrisonBonus: 2,
    productionBonus: 0.1,
    speedBonus: 0.15,
    unlockCostCoins: 350,
    accentHex: '#D97706',
  },
  {
    id: 'veer_shivaji',
    name: 'Veer Shivaji',
    title: 'Sahyadri Fort Master',
    region: 'Raigad',
    rarity: 'EPIC',
    emblem: 'LION',
    bonusLabel: '+0.35/s Production',
    garrisonBonus: 4,
    productionBonus: 0.35,
    speedBonus: 0.08,
    unlockCostCoins: 650,
    accentHex: '#EA580C',
  },
  {
    id: 'rani_laxmi',
    name: 'Rani Laxmi',
    title: 'Vanguard Cavalry Leader',
    region: 'Jhansi',
    rarity: 'EPIC',
    emblem: 'ELEPHANT',
    bonusLabel: '+6 Garrison · +12% Speed',
    garrisonBonus: 6,
    productionBonus: 0.15,
    speedBonus: 0.12,
    unlockCostCoins: 850,
    accentHex: '#DB2777',
  },
  {
    id: 'maharana_pratap',
    name: 'Maharana Pratap',
    title: 'Mewar Iron Defender',
    region: 'Udaipur',
    rarity: 'LEGENDARY',
    emblem: 'LION',
    bonusLabel: '+10 Garrison · +0.4/s Prod',
    garrisonBonus: 10,
    productionBonus: 0.4,
    speedBonus: 0.1,
    unlockCostCoins: 1400,
    accentHex: '#B91C1C',
  },
  {
    id: 'lachit_borphukan',
    name: 'Lachit Borphukan',
    title: 'Brahmaputra River Admiral',
    region: 'Guwahati',
    rarity: 'LEGENDARY',
    emblem: 'PEACOCK',
    bonusLabel: '+8 Garrison · +22% Speed',
    garrisonBonus: 8,
    productionBonus: 0.25,
    speedBonus: 0.22,
    unlockCostCoins: 1600,
    accentHex: '#0D9488',
  },
];

// Authentic regional handles so silent backfill feels indistinguishable from live local players
const REGIONAL_HANDLE_POOLS: Record<
  IndianRegionId,
  Array<{ handle: string; state: string; bg: string }>
> = {
  SOUTH: [
    { handle: 'MalabarKing', state: 'Kerala', bg: '#0F766E' },
    { handle: 'Arjun_KL07', state: 'Kerala', bg: '#1D4ED8' },
    { handle: 'ChennaiChola', state: 'Tamil Nadu', bg: '#B45309' },
    { handle: 'Karthik_TN', state: 'Tamil Nadu', bg: '#BE123C' },
    { handle: 'NammaBengaluru', state: 'Karnataka', bg: '#7C3AED' },
    { handle: 'DeccanNizam', state: 'Telangana', bg: '#0369A1' },
    { handle: 'KochiRider', state: 'Kerala', bg: '#047857' },
    { handle: 'MaduraiVeer', state: 'Tamil Nadu', bg: '#C2410C' },
    { handle: 'VizagWave', state: 'Andhra Pradesh', bg: '#2563EB' },
    { handle: 'Ananya_Hyd', state: 'Telangana', bg: '#9333EA' },
  ],
  NORTH: [
    { handle: 'DelhiSher', state: 'Delhi NCR', bg: '#B91C1C' },
    { handle: 'JaipurRaja', state: 'Rajasthan', bg: '#D97706' },
    { handle: 'Vikram_UP32', state: 'Uttar Pradesh', bg: '#1D4ED8' },
    { handle: 'Simran_PB', state: 'Punjab', bg: '#0F766E' },
    { handle: 'MewarFalcon', state: 'Rajasthan', bg: '#EA580C' },
    { handle: 'KashiYodha', state: 'Uttar Pradesh', bg: '#7C3AED' },
    { handle: 'ChandiAce', state: 'Punjab', bg: '#0369A1' },
    { handle: 'RohanNCR', state: 'Delhi NCR', bg: '#BE185D' },
  ],
  WEST: [
    { handle: 'PuneTiger', state: 'Maharashtra', bg: '#EA580C' },
    { handle: 'SahyadriMavla', state: 'Maharashtra', bg: '#B45309' },
    { handle: 'AmdavadLion', state: 'Gujarat', bg: '#1D4ED8' },
    { handle: 'MumbaiIndigo', state: 'Maharashtra', bg: '#0369A1' },
    { handle: 'SuratSpark', state: 'Gujarat', bg: '#0F766E' },
    { handle: 'Priya_MH12', state: 'Maharashtra', bg: '#BE185D' },
    { handle: 'KutchRunner', state: 'Gujarat', bg: '#7C3AED' },
    { handle: 'NagpurOrange', state: 'Maharashtra', bg: '#C2410C' },
  ],
  EAST: [
    { handle: 'KolkataRoyal', state: 'West Bengal', bg: '#B91C1C' },
    { handle: 'SundarbanKing', state: 'West Bengal', bg: '#047857' },
    { handle: 'KalingaHawk', state: 'Odisha', bg: '#1D4ED8' },
    { handle: 'Ritwik_WB', state: 'West Bengal', bg: '#7C3AED' },
    { handle: 'PuriChariot', state: 'Odisha', bg: '#D97706' },
    { handle: 'HowrahBridge', state: 'West Bengal', bg: '#0369A1' },
  ],
  CENTRAL: [
    { handle: 'IndorePoha', state: 'Madhya Pradesh', bg: '#EA580C' },
    { handle: 'BhopalNawab', state: 'Madhya Pradesh', bg: '#0F766E' },
    { handle: 'GwaliorFort', state: 'Madhya Pradesh', bg: '#B45309' },
    { handle: 'MalwaChief', state: 'Madhya Pradesh', bg: '#1D4ED8' },
    { handle: 'NarmadaFlow', state: 'Madhya Pradesh', bg: '#0369A1' },
  ],
  NORTHEAST: [
    { handle: 'BrahmaputraAce', state: 'Assam', bg: '#0F766E' },
    { handle: 'GuwahatiRhino', state: 'Assam', bg: '#047857' },
    { handle: 'ShillongMist', state: 'Assam', bg: '#1D4ED8' },
    { handle: 'KazirangaStar', state: 'Assam', bg: '#D97706' },
    { handle: 'AhomWarrior', state: 'Assam', bg: '#B91C1C' },
  ],
};

const PERSONALITIES: Array<'RUSHER' | 'FLANKER' | 'CONSOLIDATOR' | 'OPPORTUNIST'> = [
  'RUSHER',
  'FLANKER',
  'CONSOLIDATOR',
  'OPPORTUNIST',
];

const ABILITIES: ActiveAbilityType[] = ['AIRDROP', 'SPEED_SURGE', 'SHIELD'];

/**
 * Generates seamless regional match opponents prioritized from the player's own region
 * without any visual or UI indication that they are autonomous.
 */
export function generateRegionalOpponents(
  playerRegion: IndianRegionId,
  playerMmr: number,
  factionIds: FactionId[],
  excludeNames: string[] = []
): MatchParticipant[] {
  const sameRegionPool = [...(REGIONAL_HANDLE_POOLS[playerRegion] || REGIONAL_HANDLE_POOLS.SOUTH)];
  const otherRegions = (Object.keys(REGIONAL_HANDLE_POOLS) as IndianRegionId[]).filter(
    (r) => r !== playerRegion
  );
  const crossRegionPool = otherRegions.flatMap((r) =>
    REGIONAL_HANDLE_POOLS[r].map((item) => ({ ...item, regionId: r }))
  );

  // Shuffle same region pool first to prioritize same-region opponents (2+ from same region)
  const shuffledSame = sameRegionPool
    .map((item) => ({ ...item, regionId: playerRegion }))
    .sort(() => Math.random() - 0.5);
  const shuffledOther = crossRegionPool.sort(() => Math.random() - 0.5);

  const combined = [...shuffledSame, ...shuffledOther].filter(
    (entry) => !excludeNames.includes(entry.handle)
  );

  return factionIds.map((factionId, idx) => {
    const pick = combined[idx % combined.length];
    const mmrVariance = Math.floor((Math.random() - 0.45) * 140);
    const initials = pick.handle.slice(0, 2).toUpperCase();
    return {
      id: `commander_${factionId}_${Math.random().toString(36).slice(2, 7)}`,
      factionId,
      displayName: pick.handle,
      stateName: pick.state,
      regionId: pick.regionId,
      avatarInitials: initials,
      avatarBg: pick.bg,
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
    displayName: 'VeerBharat',
    stateName: 'Kerala',
    regionId: 'SOUTH',
    language: 'en',
    playerColorKey: 'PEACOCK_BLUE',
    levelUnlocked: 1,
    mmr: 1050,
    stars: 34,
    coins: 320,
    gems: 40,
    upgradeTokens: 25,
    permanentUpgrades: {
      garrisonLevel: 1,
      productionLevel: 1,
      capacityLevel: 1,
    },
    equippedGeneralId: 'senapati_arjun',
    unlockedGeneralIds: ['senapati_arjun'],
    equippedAbility: 'AIRDROP',
    activeFestival: 'DIWALI',
    festivePoints: 45,
    festiveClaimedMilestones: [],
    musicEnabled: true,
    sfxEnabled: true,
    musicTheme: 'CLASSICAL_SITAR',
    lowDataMode: false,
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
        fallbackTitle: 'Capture rival or neutral states',
        targetCount: 10,
        currentCount: 0,
        rewardStars: 25,
        rewardCoins: 150,
        claimed: false,
      },
      {
        id: 'q_units',
        titleKey: 'qEliminateUnits',
        fallbackTitle: 'Defeat enemy troops in battle',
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
