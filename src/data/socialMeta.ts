import {
  ClanInfo,
  FriendRecord,
  PlayerProfile,
  RankTierId,
  SocialPost,
} from '../types/game';

export interface RankTierMeta {
  id: RankTierId;
  label: string;
  shortBadge: string;
  minPoints: number;
  colorHex: string;
  bgHex: string;
  glyph: string;
}

export const RANK_TIERS: RankTierMeta[] = [
  { id: 'BRONZE_1', label: 'Bronze I', shortBadge: 'BR-I', minPoints: 0, colorHex: '#92400E', bgHex: '#FEF3C7', glyph: '🥉' },
  { id: 'BRONZE_2', label: 'Bronze II', shortBadge: 'BR-II', minPoints: 120, colorHex: '#92400E', bgHex: '#FEF3C7', glyph: '🥉' },
  { id: 'BRONZE_3', label: 'Bronze III', shortBadge: 'BR-III', minPoints: 260, colorHex: '#92400E', bgHex: '#FEF3C7', glyph: '🥉' },
  { id: 'SILVER_1', label: 'Silver I', shortBadge: 'SL-I', minPoints: 450, colorHex: '#334155', bgHex: '#F1F5F9', glyph: '🥈' },
  { id: 'SILVER_2', label: 'Silver II', shortBadge: 'SL-II', minPoints: 680, colorHex: '#334155', bgHex: '#F1F5F9', glyph: '🥈' },
  { id: 'SILVER_3', label: 'Silver III', shortBadge: 'SL-III', minPoints: 940, colorHex: '#334155', bgHex: '#F1F5F9', glyph: '🥈' },
  { id: 'GOLD_1', label: 'Gold I', shortBadge: 'GD-I', minPoints: 1250, colorHex: '#B45309', bgHex: '#FEF3C7', glyph: '🥇' },
  { id: 'GOLD_2', label: 'Gold II', shortBadge: 'GD-II', minPoints: 1600, colorHex: '#B45309', bgHex: '#FEF3C7', glyph: '🥇' },
  { id: 'GOLD_3', label: 'Gold III', shortBadge: 'GD-III', minPoints: 2000, colorHex: '#B45309', bgHex: '#FEF3C7', glyph: '🥇' },
  { id: 'PLATINUM_1', label: 'Platinum I', shortBadge: 'PT-I', minPoints: 2450, colorHex: '#0F766E', bgHex: '#CCFBF1', glyph: '💠' },
  { id: 'PLATINUM_2', label: 'Platinum II', shortBadge: 'PT-II', minPoints: 2950, colorHex: '#0F766E', bgHex: '#CCFBF1', glyph: '💠' },
  { id: 'DIAMOND_1', label: 'Diamond I', shortBadge: 'DM-I', minPoints: 3500, colorHex: '#1D4ED8', bgHex: '#DBEAFE', glyph: '💎' },
  { id: 'BHARAT_SAMRAT', label: 'Bharat Samrat', shortBadge: 'SAMRAT', minPoints: 4200, colorHex: '#7C2D12', bgHex: '#FFEDD5', glyph: '👑' },
];

export function computeRankTier(
  seasonPoints: number,
  conqueredCount: number,
  contestedCount: number
): RankTierMeta & { nextThreshold: number | null; nextLabel: string | null } {
  if (conqueredCount >= 36 && contestedCount === 0) {
    const samrat = RANK_TIERS[RANK_TIERS.length - 1];
    return { ...samrat, nextThreshold: null, nextLabel: null };
  }

  let current = RANK_TIERS[0];
  let next: RankTierMeta | null = RANK_TIERS[1];
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (seasonPoints >= RANK_TIERS[i].minPoints) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  return {
    ...current,
    nextThreshold: next?.minPoints ?? null,
    nextLabel: next?.label ?? null,
  };
}

export const DEFAULT_CLANS: ClanInfo[] = [
  {
    id: 'clan_malabar_lions',
    name: 'Malabar Coastal Lions',
    tag: 'MCL',
    symbol: 'CRESCENT',
    colorKey: 'EMERALD_GREEN',
    regionLabel: 'Kerala & Coastal South',
    memberNames: ['സഈദ് തൃശ്ശൂർ', 'Rashid Hudawi', 'A.K. Thomas', 'K.P. Rajesh Nair'],
    trophies: 4820,
    wins: 142,
    motto: 'Unity from Kasaragod to Kanyakumari',
  },
  {
    id: 'clan_sahyadri_forts',
    name: 'Sahyadri Vanguard',
    tag: 'SHV',
    symbol: 'FORT_CASTLE',
    colorKey: 'SAFFRON_ORANGE',
    regionLabel: 'Maharashtra & Konkan',
    memberNames: ['Sachin Ramesh Kulkarni', 'Cyrus Mistry', 'Siddharth Kamble'],
    trophies: 4590,
    wins: 129,
    motto: 'Every fort held, every pass guarded',
  },
  {
    id: 'clan_ganga_tigers',
    name: 'Ganga Plains Tigers',
    tag: 'GPT',
    symbol: 'LOTUS',
    colorKey: 'PEACOCK_BLUE',
    regionLabel: 'Uttar Pradesh & Bihar',
    memberNames: ['रवि शर्मा', 'अंकिता सिंह', 'Syed Irfan Ali', 'S.K. Mishra'],
    trophies: 4410,
    wins: 118,
    motto: 'Fast strikes across the northern heartland',
  },
  {
    id: 'clan_gujarat_merchants',
    name: 'Sabarmati Guild',
    tag: 'SBG',
    symbol: 'HOUSE',
    colorKey: 'AMBER_GOLD',
    regionLabel: 'Gujarat & West',
    memberNames: ['Jignesh Patel', 'Kajal Desai', 'Dhruv Mehta', 'Binal Shah'],
    trophies: 4180,
    wins: 110,
    motto: 'Steady production wins every war',
  },
  {
    id: 'clan_dravidian_sun',
    name: 'Chola Horizon',
    tag: 'CHL',
    symbol: 'RISING_SUN',
    colorKey: 'CRIMSON_RED',
    regionLabel: 'Tamil Nadu & Puducherry',
    memberNames: ['Meera Madurai', 'Karthik S.R.', 'B.S. Venkatesh'],
    trophies: 3970,
    wins: 96,
    motto: 'Precision artillery and coastal dominance',
  },
  {
    id: 'clan_himalayan_peaks',
    name: 'Himalayan Guardians',
    tag: 'HMG',
    symbol: 'KHANDA',
    colorKey: 'INDIGO_NAVY',
    regionLabel: 'Punjab, J&K & Ladakh',
    memberNames: ['Harpreet Singh Gill', 'Simran Kaur Sandhu', 'Farooq Dar', 'Rigzin Norbu'],
    trophies: 4290,
    wins: 115,
    motto: 'Unbroken from Ladakh to Amritsar',
  },
];

export const DEFAULT_STARTER_FRIENDS: FriendRecord[] = [
  {
    id: 'friend_saeed_tsr',
    displayName: 'സഈദ് തൃശ്ശൂർ',
    stateName: 'Kerala',
    districtName: 'Thrissur',
    regionId: 'SOUTH',
    districtSymbol: 'CRESCENT',
    colorKey: 'EMERALD_GREEN',
    bulletSymbol: 'CRESCENT_SHOT',
    mmr: 1180,
    stars: 48,
    unreadCount: 1,
    messages: [
      {
        id: 'm_init_1',
        sender: 'FRIEND',
        text: 'Hi! Ready for a quick district battle whenever you are!',
        timestamp: Date.now() - 1000 * 60 * 18,
      },
    ],
  },
  {
    id: 'friend_ravi_up',
    displayName: 'रवि शर्मा',
    stateName: 'Uttar Pradesh',
    districtName: 'Lucknow',
    regionId: 'NORTH',
    districtSymbol: 'HOUSE',
    colorKey: 'SAFFRON_ORANGE',
    bulletSymbol: 'HOUSE_UNIT',
    mmr: 1120,
    stars: 41,
    unreadCount: 0,
    messages: [
      {
        id: 'm_init_2',
        sender: 'FRIEND',
        text: 'Great matches this season! Challenge me anytime for 1v1 or 2v2.',
        timestamp: Date.now() - 1000 * 60 * 52,
      },
    ],
  },
];

export interface SafeChatPreset {
  id: string;
  text: string;
  autoReplyPool: string[];
}

export const SAFE_CHAT_PRESETS: SafeChatPreset[] = [
  {
    id: 'preset_hi',
    text: 'Hi! How is your conquest going?',
    autoReplyPool: [
      'Hi! Just captured two frontier districts — ready to squad up!',
      'Hello! Going strong in the State Leaderboard today!',
    ],
  },
  {
    id: 'preset_rematch',
    text: 'Ready for a rematch?',
    autoReplyPool: [
      'Yes! Send the rematch invite — let us battle now!',
      'Always ready! Pick the state and launch the match!',
    ],
  },
  {
    id: 'preset_gg',
    text: 'Great match! Well played!',
    autoReplyPool: [
      'Thank you! That mid-map Slow Zone defense was intense!',
      'GG! Let us team up with matching Symbol + Color next round!',
    ],
  },
  {
    id: 'preset_clan',
    text: 'Let us fight together in a Clan War!',
    autoReplyPool: [
      'Count me in! Matching your symbol and color now!',
      'Awesome idea — let us climb the Clan Trophy board!',
    ],
  },
  {
    id: 'preset_luck',
    text: 'Good luck climbing to Bharat Samrat!',
    autoReplyPool: [
      'Thanks! Wishing you a big Lucky Wheel jackpot today too!',
      'Same to you! See you at the top of this month’s Season!',
    ],
  },
];

export interface WheelSliceDef {
  id: string;
  label: string;
  shortLabel: string;
  colorHex: string;
  rewardType: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS' | 'FESTIVE' | 'TICKET';
  amount: number;
}

export const LUCKY_WHEEL_SLICES: WheelSliceDef[] = [
  { id: 'w1', label: '150 Gold Coins', shortLabel: '150 Gold', colorHex: '#F59E0B', rewardType: 'GOLD', amount: 150 },
  { id: 'w2', label: '350 Silver Coins', shortLabel: '350 Silver', colorHex: '#64748B', rewardType: 'SILVER', amount: 350 },
  { id: 'w3', label: '18 Tech Tokens', shortLabel: '18 Tech', colorHex: '#2563EB', rewardType: 'TECH', amount: 18 },
  { id: 'w4', label: '100 Gold Coins', shortLabel: '100 Gold', colorHex: '#EA580C', rewardType: 'GOLD', amount: 100 },
  { id: 'w5', label: '25 Gems', shortLabel: '25 Gems', colorHex: '#7C3AED', rewardType: 'GEMS', amount: 25 },
  { id: 'w6', label: '40 Utsav Pts', shortLabel: '40 Utsav', colorHex: '#059669', rewardType: 'FESTIVE', amount: 40 },
  { id: 'w7', label: '500 Gold Jackpot', shortLabel: '500 GOLD', colorHex: '#DC2626', rewardType: 'GOLD', amount: 500 },
  { id: 'w8', label: '+2 Wheel Tickets', shortLabel: '2 Tickets', colorHex: '#0D9488', rewardType: 'TICKET', amount: 2 },
];

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  currency: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS';
  cost: number;
  rewardSummary: string;
  badgeText: string;
  accentHex: string;
  grant: (p: PlayerProfile) => Partial<PlayerProfile>;
}

export const MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    id: 'mkt_silver_to_gold',
    title: 'Silver -> Gold Exchange',
    description: 'Trade 300 Silver Coins for 140 Gold Coins',
    currency: 'SILVER',
    cost: 300,
    rewardSummary: '+140 Gold Coins',
    badgeText: 'EXCHANGE',
    accentHex: '#D97706',
    grant: (p) => ({ coins: p.coins + 140 }),
  },
  {
    id: 'mkt_silver_to_tech',
    title: 'Silver -> Tech Crate',
    description: 'Convert 250 Silver Coins into 16 Tech Tokens',
    currency: 'SILVER',
    cost: 250,
    rewardSummary: '+16 Tech Tokens',
    badgeText: 'TECH',
    accentHex: '#2563EB',
    grant: (p) => ({ upgradeTokens: p.upgradeTokens + 16 }),
  },
  {
    id: 'mkt_tech_garrison',
    title: 'Tech Garrison Boost',
    description: 'Upgrade starting district garrison (+1 level)',
    currency: 'TECH',
    cost: 25,
    rewardSummary: '+1 Garrison Lv',
    badgeText: 'UPGRADE',
    accentHex: '#059669',
    grant: (p) => ({
      permanentUpgrades: {
        ...p.permanentUpgrades,
        garrisonLevel: p.permanentUpgrades.garrisonLevel + 1,
      },
    }),
  },
  {
    id: 'mkt_tech_prod',
    title: 'Tech Production Boost',
    description: 'Upgrade district troop generation (+1 level)',
    currency: 'TECH',
    cost: 30,
    rewardSummary: '+1 Production Lv',
    badgeText: 'UPGRADE',
    accentHex: '#0D9488',
    grant: (p) => ({
      permanentUpgrades: {
        ...p.permanentUpgrades,
        productionLevel: p.permanentUpgrades.productionLevel + 1,
      },
    }),
  },
  {
    id: 'mkt_wheel_ticket_pack',
    title: '3x Lucky Wheel Tickets',
    description: 'Spin the Daily Lucky Wheel extra times anytime',
    currency: 'GOLD',
    cost: 180,
    rewardSummary: '+3 Wheel Tickets',
    badgeText: 'WHEEL',
    accentHex: '#EA580C',
    grant: (p) => ({ extraWheelTickets: p.extraWheelTickets + 3 }),
  },
  {
    id: 'mkt_gem_treasure',
    title: 'Royal Treasury Bundle',
    description: 'Exchange 25 Gems for Gold, Silver & Tech Tokens',
    currency: 'GEMS',
    cost: 25,
    rewardSummary: '+300 Gold · +400 Silver · +15 Tech',
    badgeText: 'BUNDLE',
    accentHex: '#7C3AED',
    grant: (p) => ({
      coins: p.coins + 300,
      silverCoins: p.silverCoins + 400,
      upgradeTokens: p.upgradeTokens + 15,
    }),
  },
];

export const DEFAULT_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'post_seed_1',
    authorName: 'സഈദ് തൃശ്ശൂർ',
    authorPlace: 'Thrissur, Kerala',
    authorSymbolGlyph: '☪️',
    authorColorHex: '#16A34A',
    badgeLabel: 'Gold II',
    content: 'Just conquered all 14 districts of Kerala in Quick State mode! Who wants a 2v2 Clan match?',
    likes: 24,
    giftReceivedCount: 3,
    createdAt: Date.now() - 1000 * 60 * 35,
  },
  {
    id: 'post_seed_2',
    authorName: 'Jignesh Patel',
    authorPlace: 'Ahmedabad, Gujarat',
    authorSymbolGlyph: '🏠',
    authorColorHex: '#D97706',
    badgeLabel: 'Platinum I',
    content: 'Hit 500 Gold Coins on the Daily Lucky Wheel! Upgraded Sabarmati Guild fort capacity!',
    likes: 19,
    giftReceivedCount: 2,
    createdAt: Date.now() - 1000 * 60 * 80,
  },
  {
    id: 'post_seed_3',
    authorName: 'Meera Madurai',
    authorPlace: 'Madurai, Tamil Nadu',
    authorSymbolGlyph: '☀️',
    authorColorHex: '#DC2626',
    badgeLabel: 'Silver III',
    content: '5-Minute Blitz mode on Tamil Nadu districts is super thrilling! Saved my comeback in the final 15 seconds.',
    likes: 15,
    giftReceivedCount: 1,
    createdAt: Date.now() - 1000 * 60 * 140,
  },
];

export const SOCIAL_POST_PRESETS: string[] = [
  'Ready for a state conquest or 5-Min Blitz! Send a challenge!',
  'Teaming up with matching Symbol + Color works wonders in 4P Arena!',
  'Climbing the Monthly All-India Season ladder step by step!',
  'Sending gifts and good luck to all fellow commanders across India!',
];

export interface LeaderboardRow {
  rank: number;
  name: string;
  place: string;
  symbolGlyph: string;
  colorHex: string;
  tierLabel: string;
  tierGlyph: string;
  score: number;
  wins: number;
  isSelf?: boolean;
}

const STATE_RIVAL_NAMES = [
  'Aarav Sharma',
  'Sayyid Shihab Thangal',
  'K.P. Rajesh Nair',
  'Jignesh Patel',
  'Meera Madurai',
  'रवि शर्मा',
  'Harpreet Singh Gill',
  'Ananya Reddy',
  'Sachin Kulkarni',
  'Subhash Chatterjee',
  'Rashid Hudawi',
  'Ramesh Menon',
];

const GLYPH_POOL = ['★', '☪️', 'ॐ', '✝️', '🪷', '🏠', '🌺', '☀️', '☬', '☸️', '🌹', '🏰'];
const COLOR_POOL = ['#2563EB', '#16A34A', '#EA580C', '#DC2626', '#7C3AED', '#0D9488', '#D97706', '#DB2777'];

export function buildStateLeaderboard(
  stateName: string,
  profile: PlayerProfile,
  selfGlyph: string,
  selfColorHex: string
): LeaderboardRow[] {
  const seed = stateName.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rows: Omit<LeaderboardRow, 'rank'>[] = [];

  for (let i = 0; i < 8; i++) {
    const idx = (seed + i * 5) % STATE_RIVAL_NAMES.length;
    const score = 950 + ((seed * (i + 3)) % 1400) + (8 - i) * 140;
    const tier = computeRankTier(score, Math.min(35, 3 + i * 2), 0);
    rows.push({
      name: STATE_RIVAL_NAMES[idx],
      place: stateName,
      symbolGlyph: GLYPH_POOL[(seed + i) % GLYPH_POOL.length],
      colorHex: COLOR_POOL[(seed + i) % COLOR_POOL.length],
      tierLabel: tier.label,
      tierGlyph: tier.glyph,
      score,
      wins: 14 + ((seed + i * 7) % 45),
    });
  }

  const selfTier = computeRankTier(
    profile.seasonPoints,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );
  const selfStateScore =
    profile.conqueredStates.includes(stateName)
      ? Math.max(1350, profile.seasonPoints + profile.mmr)
      : Math.round(profile.seasonPoints * 0.7 + profile.stats.matchesWon * 85 + 780);

  rows.push({
    name: profile.displayName || 'You',
    place: `${profile.districtName}, ${profile.stateName}`,
    symbolGlyph: selfGlyph,
    colorHex: selfColorHex,
    tierLabel: selfTier.label,
    tierGlyph: selfTier.glyph,
    score: selfStateScore,
    wins: profile.stats.matchesWon,
    isSelf: true,
  });

  return rows
    .sort((a, b) => b.score - a.score)
    .map((r, idx) => ({ ...r, rank: idx + 1 }));
}

export function buildSeasonLeaderboard(
  profile: PlayerProfile,
  selfGlyph: string,
  selfColorHex: string
): LeaderboardRow[] {
  const entries: Omit<LeaderboardRow, 'rank'>[] = [
    { name: 'Harpreet Singh Gill', place: 'Amritsar, Punjab', symbolGlyph: '☬', colorHex: '#D97706', tierLabel: 'Diamond I', tierGlyph: '💎', score: 3720, wins: 84 },
    { name: 'Sayyid Shihab Thangal', place: 'Malappuram, Kerala', symbolGlyph: '☪️', colorHex: '#16A34A', tierLabel: 'Platinum II', tierGlyph: '💠', score: 3180, wins: 71 },
    { name: 'Jignesh Patel', place: 'Ahmedabad, Gujarat', symbolGlyph: '🏠', colorHex: '#D97706', tierLabel: 'Platinum I', tierGlyph: '💠', score: 2640, wins: 62 },
    { name: 'अंकिता सिंह', place: 'Patna, Bihar', symbolGlyph: '🌸', colorHex: '#DB2777', tierLabel: 'Gold III', tierGlyph: '🥇', score: 2150, wins: 51 },
    { name: 'Sachin Kulkarni', place: 'Pune, Maharashtra', symbolGlyph: '🏰', colorHex: '#EA580C', tierLabel: 'Gold II', tierGlyph: '🥇', score: 1760, wins: 43 },
    { name: 'Meera Madurai', place: 'Madurai, Tamil Nadu', symbolGlyph: '☀️', colorHex: '#DC2626', tierLabel: 'Gold I', tierGlyph: '🥇', score: 1380, wins: 34 },
    { name: 'Ananya Reddy', place: 'Hyderabad, Telangana', symbolGlyph: '💐', colorHex: '#7C3AED', tierLabel: 'Silver III', tierGlyph: '🥈', score: 980, wins: 25 },
    { name: 'Subhash Chatterjee', place: 'Kolkata, West Bengal', symbolGlyph: '🌿', colorHex: '#16A34A', tierLabel: 'Silver I', tierGlyph: '🥈', score: 540, wins: 15 },
  ];

  const selfTier = computeRankTier(
    profile.seasonPoints,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );

  entries.push({
    name: profile.displayName || 'You',
    place: `${profile.districtName}, ${profile.stateName}`,
    symbolGlyph: selfGlyph,
    colorHex: selfColorHex,
    tierLabel: selfTier.label,
    tierGlyph: selfTier.glyph,
    score: profile.seasonPoints,
    wins: profile.stats.matchesWon,
    isSelf: true,
  });

  return entries
    .sort((a, b) => b.score - a.score)
    .map((r, idx) => ({ ...r, rank: idx + 1 }));
}
