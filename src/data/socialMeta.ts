import {
  ChatMessageItem,
  ClanInfo,
  FriendRecord,
  NotificationItem,
  PlayerProfile,
  RankTierId,
  SocialPost,
} from '../types/game';

export const CHAT_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const MIN_REPLY_DELAY_MS = 20 * 1000; // Minimum 20 seconds
export const MAX_REPLY_DELAY_MS = 5 * 60 * 60 * 1000; // Maximum 5 hours
export const MIN_LEVEL_FOR_CLAN = 3;
export const MIN_STATES_FOR_CLAN = 2;

/**
 * Generates a realistic non-instant human response delay strictly within [20 seconds, 5 hours].
 */
export function generateHumanLikeDelayMs(): number {
  const roll = Math.random();
  let delayMs: number;
  if (roll < 0.55) {
    // 20 seconds to 3 minutes
    delayMs = MIN_REPLY_DELAY_MS + Math.random() * (3 * 60 * 1000 - MIN_REPLY_DELAY_MS);
  } else if (roll < 0.85) {
    // 3 minutes to 45 minutes
    delayMs = 3 * 60 * 1000 + Math.random() * (45 * 60 * 1000 - 3 * 60 * 1000);
  } else {
    // 45 minutes to 5 hours
    delayMs = 45 * 60 * 1000 + Math.random() * (MAX_REPLY_DELAY_MS - 45 * 60 * 1000);
  }
  return Math.round(Math.max(MIN_REPLY_DELAY_MS, Math.min(MAX_REPLY_DELAY_MS, delayMs)));
}

export const DEFAULT_INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_init_chat_1',
    kind: 'CHAT',
    title: 'New message from സഈദ് തൃശ്ശൂർ',
    body: 'Hi! Ready for a quick district battle in Kerala whenever you are!',
    timestamp: Date.now() - 1000 * 60 * 18,
    read: false,
    friendId: 'friend_saeed_tsr',
    symbolGlyph: '☪️',
    colorHex: '#16A34A',
  },
  {
    id: 'notif_init_gift_1',
    kind: 'GIFT',
    title: 'Welcome Starter Treasury',
    body: 'Claimed 360 Gold, 450 Silver, 25 Tech & 1 Silver Wheel Ticket!',
    timestamp: Date.now() - 1000 * 60 * 45,
    read: true,
    symbolGlyph: '🎁',
    colorHex: '#D97706',
  },
];

export const XP_LEVEL_THRESHOLDS = [
  0, // Lv 1
  100, // Lv 2
  240, // Lv 3 (unlocks Clans once 2 states conquered)
  420, // Lv 4
  650, // Lv 5
  930, // Lv 6
  1260, // Lv 7
  1650, // Lv 8
  2100, // Lv 9
  2600, // Lv 10
];

export function computePlayerLevel(xp: number): {
  level: number;
  currentXp: number;
  currentFloorXp: number;
  nextLevelXp: number | null;
  progressPct: number;
} {
  let level = 1;
  for (let i = 0; i < XP_LEVEL_THRESHOLDS.length; i++) {
    if (xp >= XP_LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }
  const currentFloorXp = XP_LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXp = XP_LEVEL_THRESHOLDS[level] ?? null;
  const progressPct =
    nextLevelXp !== null
      ? Math.min(100, Math.round(((xp - currentFloorXp) / Math.max(1, nextLevelXp - currentFloorXp)) * 100))
      : 100;
  return {
    level,
    currentXp: xp,
    currentFloorXp,
    nextLevelXp,
    progressPct,
  };
}

export function pruneExpiredChatMessages(messages: ChatMessageItem[]): ChatMessageItem[] {
  const cutoff = Date.now() - CHAT_EXPIRY_MS;
  return messages.filter((m) => m.timestamp >= cutoff);
}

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
    regionLabel: 'Kerala Only',
    memberNames: ['സഈദ് തൃശ്ശൂർ', 'Rashid Hudawi', 'A.K. Thomas', 'K.P. Rajesh Nair'],
    trophies: 4820,
    wins: 142,
    motto: 'Unity from Kasaragod to Kanyakumari',
    privacy: 'PUBLIC',
    minLevel: 3,
    minConqueredStates: 2,
    allowedState: 'Kerala',
    clanRules: 'Kerala commanders Lv.3+ with 2+ states conquered. Support teammates in 2v2!',
  },
  {
    id: 'clan_sahyadri_forts',
    name: 'Sahyadri Vanguard',
    tag: 'SHV',
    symbol: 'FORT_CASTLE',
    colorKey: 'SAFFRON_ORANGE',
    regionLabel: 'Maharashtra Only',
    memberNames: ['Sachin Ramesh Kulkarni', 'Cyrus Mistry', 'Siddharth Kamble'],
    trophies: 4590,
    wins: 129,
    motto: 'Every fort held, every pass guarded',
    privacy: 'REQUEST',
    minLevel: 4,
    minConqueredStates: 3,
    allowedState: 'Maharashtra',
    clanRules: 'Approval required · Lv.4+ & 3 states conquered · Active Blitz & Clan War fighters.',
  },
  {
    id: 'clan_ganga_tigers',
    name: 'Ganga Plains Tigers',
    tag: 'GPT',
    symbol: 'LOTUS',
    colorKey: 'PEACOCK_BLUE',
    regionLabel: 'All India Open',
    memberNames: ['रवि शर्मा', 'अंकिता सिंह', 'Syed Irfan Ali', 'S.K. Mishra'],
    trophies: 4410,
    wins: 118,
    motto: 'Fast strikes across the northern heartland',
    privacy: 'PUBLIC',
    minLevel: 3,
    minConqueredStates: 2,
    allowedState: 'ALL_INDIA',
    clanRules: 'Open to all Indian states · Minimum Lv.3 & 2 states conquered.',
  },
  {
    id: 'clan_gujarat_merchants',
    name: 'Sabarmati Guild',
    tag: 'SBG',
    symbol: 'HOUSE',
    colorKey: 'AMBER_GOLD',
    regionLabel: 'Gujarat Only',
    memberNames: ['Jignesh Patel', 'Kajal Desai', 'Dhruv Mehta', 'Binal Shah'],
    trophies: 4180,
    wins: 110,
    motto: 'Steady production wins every war',
    privacy: 'REQUEST',
    minLevel: 3,
    minConqueredStates: 2,
    allowedState: 'Gujarat',
    clanRules: 'Request to join · Gujarat commanders · Share gifts and 2v2 tactics.',
  },
  {
    id: 'clan_dravidian_sun',
    name: 'Chola Horizon',
    tag: 'CHL',
    symbol: 'RISING_SUN',
    colorKey: 'CRIMSON_RED',
    regionLabel: 'All India Elite',
    memberNames: ['Meera Madurai', 'Karthik S.R.', 'B.S. Venkatesh'],
    trophies: 3970,
    wins: 96,
    motto: 'Precision artillery and coastal dominance',
    privacy: 'PRIVATE',
    minLevel: 5,
    minConqueredStates: 4,
    allowedState: 'ALL_INDIA',
    clanRules: 'Private Invite Clan · Code: CHOLA5 · Lv.5+ veterans only.',
    inviteCode: 'CHOLA5',
  },
  {
    id: 'clan_himalayan_peaks',
    name: 'Himalayan Guardians',
    tag: 'HMG',
    symbol: 'KHANDA',
    colorKey: 'INDIGO_NAVY',
    regionLabel: 'All India Open',
    memberNames: ['Harpreet Singh Gill', 'Simran Kaur Sandhu', 'Farooq Dar', 'Rigzin Norbu'],
    trophies: 4290,
    wins: 115,
    motto: 'Unbroken from Ladakh to Amritsar',
    privacy: 'PUBLIC',
    minLevel: 3,
    minConqueredStates: 2,
    allowedState: 'ALL_INDIA',
    clanRules: 'Public Clan · Respectful quick-chat · Minimum Lv.3 & 2 states.',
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
        text: 'Hi! Ready for a quick district battle in Kerala whenever you are!',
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
        text: 'Great matches this season! Which state are you conquering next?',
        timestamp: Date.now() - 1000 * 60 * 52,
      },
    ],
  },
];

export interface SafeChatPreset {
  id: string;
  kind: 'QUESTION' | 'REPLY';
  text: string;
  autoReplyPool: string[];
}

export const SAFE_CHAT_PRESETS: SafeChatPreset[] = [
  // Questions
  {
    id: 'q_hi',
    kind: 'QUESTION',
    text: 'Hi! How is your conquest going today?',
    autoReplyPool: [
      'Hi! Just captured two frontier districts — ready to squad up!',
      'Hello! Climbing the State Leaderboard steadily today!',
    ],
  },
  {
    id: 'q_which_state',
    kind: 'QUESTION',
    text: 'Which state or map are you playing next?',
    autoReplyPool: [
      'Playing Kerala 5-Min Blitz next — join me!',
      'Heading into Maharashtra & Gujarat to earn Season XP!',
    ],
  },
  {
    id: 'q_rematch',
    kind: 'QUESTION',
    text: 'Ready for a 1v1 or 2v2 rematch now?',
    autoReplyPool: [
      'Yes! Send the match invite from the + button!',
      'Always ready! Pick any state and launch the battle!',
    ],
  },
  {
    id: 'q_clan',
    kind: 'QUESTION',
    text: 'Do you want to join our Clan for 2v2 Wars?',
    autoReplyPool: [
      'Count me in once we hit Lv.3 and 2 conquered states!',
      'Awesome! Send the Clan Invite via the + menu!',
    ],
  },
  {
    id: 'q_wheel',
    kind: 'QUESTION',
    text: 'Did you win anything good on the Lucky Wheel?',
    autoReplyPool: [
      'Yes! Got Tech Tokens and Gold Coins today!',
      'Won a Silver Ticket and 150 Gold Coins! Try your spin!',
    ],
  },
  // Replies
  {
    id: 'r_ready',
    kind: 'REPLY',
    text: 'Yes, I am ready! Send the match invite!',
    autoReplyPool: [
      'Awesome, launching our battlefield right away!',
      'Great! Let us capture the center hubs first!',
    ],
  },
  {
    id: 'r_gg',
    kind: 'REPLY',
    text: 'Great match! Well played!',
    autoReplyPool: [
      'Thank you! That mid-map Slow Zone defense was intense!',
      'GG! Your missile dispatches were super clean!',
    ],
  },
  {
    id: 'r_thanks_gift',
    kind: 'REPLY',
    text: 'Thank you so much for the gift!',
    autoReplyPool: [
      'You are welcome! Happy to help a fellow commander!',
      'Anytime! Good luck unlocking your next level!',
    ],
  },
  {
    id: 'r_focus_xp',
    kind: 'REPLY',
    text: 'I am grinding XP to unlock the next tier!',
    autoReplyPool: [
      'Nice! 5-Min Blitz and State Conquests give great XP!',
      'Keep going! Let us team up for 2v2 bonus XP!',
    ],
  },
  {
    id: 'r_good_luck',
    kind: 'REPLY',
    text: 'Good luck climbing to Bharat Samrat!',
    autoReplyPool: [
      'Thanks! See you at the top of the Season Leaderboard!',
      'Same to you! Wishing you big victories today!',
    ],
  },
];

export function getContextSuggestedReplies(lastFriendMessage?: ChatMessageItem): SafeChatPreset[] {
  const replies = SAFE_CHAT_PRESETS.filter((p) => p.kind === 'REPLY');
  if (!lastFriendMessage) return replies;
  const txt = lastFriendMessage.text.toLowerCase();
  const prioritized: SafeChatPreset[] = [];
  if (txt.includes('gift') || txt.includes('gold') || txt.includes('silver') || txt.includes('tech')) {
    const t = replies.find((r) => r.id === 'r_thanks_gift');
    if (t) prioritized.push(t);
  }
  if (txt.includes('ready') || txt.includes('battle') || txt.includes('rematch') || txt.includes('state') || txt.includes('next')) {
    const r = replies.find((p) => p.id === 'r_ready');
    if (r) prioritized.push(r);
  }
  for (const r of replies) {
    if (!prioritized.some((p) => p.id === r.id)) prioritized.push(r);
  }
  return prioritized;
}

export interface WheelSliceDef {
  id: string;
  label: string;
  shortLabel: string;
  colorHex: string;
  rewardType: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS' | 'FESTIVE' | 'SILVER_TICKET' | 'GOLD_TICKET';
  amount: number;
}

export const LUCKY_WHEEL_SLICES: WheelSliceDef[] = [
  { id: 'w1', label: '150 Gold Coins', shortLabel: '150 Gold', colorHex: '#F59E0B', rewardType: 'GOLD', amount: 150 },
  { id: 'w2', label: '350 Silver Coins', shortLabel: '350 Silver', colorHex: '#64748B', rewardType: 'SILVER', amount: 350 },
  { id: 'w3', label: '18 Tech Tokens', shortLabel: '18 Tech', colorHex: '#2563EB', rewardType: 'TECH', amount: 18 },
  { id: 'w4', label: '+1 Silver Ticket', shortLabel: '1x Silver Tkt', colorHex: '#0D9488', rewardType: 'SILVER_TICKET', amount: 1 },
  { id: 'w5', label: '25 Gems', shortLabel: '25 Gems', colorHex: '#7C3AED', rewardType: 'GEMS', amount: 25 },
  { id: 'w6', label: '40 Utsav Pts', shortLabel: '40 Utsav', colorHex: '#059669', rewardType: 'FESTIVE', amount: 40 },
  { id: 'w7', label: '500 Gold Jackpot', shortLabel: '500 GOLD', colorHex: '#DC2626', rewardType: 'GOLD', amount: 500 },
  { id: 'w8', label: '+1 Gold Ticket', shortLabel: '1x Gold Tkt', colorHex: '#EA580C', rewardType: 'GOLD_TICKET', amount: 1 },
];

export type WheelTicketTier = 'FREE_DAILY' | 'SILVER_TICKET' | 'GOLD_TICKET' | 'ROYAL_TICKET';

export const WHEEL_TICKET_MULTIPLIERS: Record<
  WheelTicketTier,
  { label: string; multiplier: number; bonusGems: number; accentHex: string }
> = {
  FREE_DAILY: { label: 'Free Daily Spin (1x)', multiplier: 1, bonusGems: 0, accentHex: '#059669' },
  SILVER_TICKET: { label: 'Silver Ticket (1.5x)', multiplier: 1.5, bonusGems: 5, accentHex: '#475569' },
  GOLD_TICKET: { label: 'Gold Ticket (2.5x)', multiplier: 2.5, bonusGems: 15, accentHex: '#D97706' },
  ROYAL_TICKET: { label: 'Royal Ticket (4x)', multiplier: 4, bonusGems: 35, accentHex: '#7C3AED' },
};

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  currency: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS';
  cost: number;
  minLevel: number;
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
    minLevel: 1,
    rewardSummary: '+140 Gold Coins',
    badgeText: 'Lv.1+',
    accentHex: '#D97706',
    grant: (p) => ({ coins: p.coins + 140 }),
  },
  {
    id: 'mkt_silver_ticket',
    title: '2x Silver Wheel Tickets',
    description: 'Spin the Lucky Wheel with 1.5x rewards',
    currency: 'SILVER',
    cost: 220,
    minLevel: 1,
    rewardSummary: '+2 Silver Tickets',
    badgeText: 'TICKET',
    accentHex: '#475569',
    grant: (p) => ({ silverTickets: (p.silverTickets ?? 0) + 2 }),
  },
  {
    id: 'mkt_silver_to_tech',
    title: 'Silver -> Tech Crate',
    description: 'Convert 250 Silver Coins into 16 Tech Tokens',
    currency: 'SILVER',
    cost: 250,
    minLevel: 2,
    rewardSummary: '+16 Tech Tokens',
    badgeText: 'Lv.2+',
    accentHex: '#2563EB',
    grant: (p) => ({ upgradeTokens: p.upgradeTokens + 16 }),
  },
  {
    id: 'mkt_gold_ticket_pack',
    title: '2x Gold Wheel Tickets',
    description: 'Unlock 2.5x Lucky Wheel jackpot spins',
    currency: 'GOLD',
    cost: 220,
    minLevel: 2,
    rewardSummary: '+2 Gold Tickets',
    badgeText: 'Lv.2+',
    accentHex: '#EA580C',
    grant: (p) => ({ goldTickets: (p.goldTickets ?? 0) + 2 }),
  },
  {
    id: 'mkt_tech_garrison',
    title: 'Tech Garrison Boost',
    description: 'Upgrade starting district garrison (+1 level)',
    currency: 'TECH',
    cost: 25,
    minLevel: 3,
    rewardSummary: '+1 Garrison Lv',
    badgeText: 'Lv.3+',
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
    minLevel: 3,
    rewardSummary: '+1 Production Lv',
    badgeText: 'Lv.3+',
    accentHex: '#0D9488',
    grant: (p) => ({
      permanentUpgrades: {
        ...p.permanentUpgrades,
        productionLevel: p.permanentUpgrades.productionLevel + 1,
      },
    }),
  },
  {
    id: 'mkt_royal_ticket',
    title: 'Royal 4x Wheel Ticket',
    description: '4x rewards + 35 bonus Gems per Lucky Wheel spin',
    currency: 'GEMS',
    cost: 20,
    minLevel: 4,
    rewardSummary: '+1 Royal Ticket',
    badgeText: 'Lv.4+',
    accentHex: '#7C3AED',
    grant: (p) => ({ royalTickets: (p.royalTickets ?? 0) + 1 }),
  },
  {
    id: 'mkt_gem_treasure',
    title: 'Royal Treasury Bundle',
    description: 'Exchange 25 Gems for Gold, Silver & Tech Tokens',
    currency: 'GEMS',
    cost: 25,
    minLevel: 4,
    rewardSummary: '+300 Gold · +400 Silver · +15 Tech',
    badgeText: 'Lv.4+',
    accentHex: '#7C3AED',
    grant: (p) => ({
      coins: p.coins + 300,
      silverCoins: p.silverCoins + 400,
      upgradeTokens: p.upgradeTokens + 15,
    }),
  },
];

export interface SuggestedSocialPost {
  id: string;
  content: string;
}

export const SOCIAL_POST_SUGGESTIONS: SuggestedSocialPost[] = [
  {
    id: 'sp_ready_conquest',
    content: 'Ready for a State Conquest or 5-Min Blitz! Send a challenge!',
  },
  {
    id: 'sp_team_symbol',
    content: 'Teaming up with matching Symbol + Color works wonders in 4P Arena!',
  },
  {
    id: 'sp_season_climb',
    content: 'Climbing the Monthly All-India Season ladder step by step!',
  },
  {
    id: 'sp_send_gifts',
    content: 'Sending gifts and good luck to all fellow commanders across India!',
  },
  {
    id: 'sp_clan_recruiting',
    content: 'Looking for experienced commanders (2+ states conquered) for 2v2 Clan Wars!',
  },
  {
    id: 'sp_lucky_wheel',
    content: 'Spun the Daily Lucky Wheel today — awesome Gold & Ticket rewards!',
  },
  {
    id: 'sp_slow_zone',
    content: 'Tip: Watch out for red Slow Zones and use Speed Surge at the right moment!',
  },
  {
    id: 'sp_peace_unity',
    content: 'Celebrating unity across all 36 Indian states and Union Territories!',
  },
];

export const SOCIAL_COMMENT_PRESETS: string[] = [
  'Congratulations commander! Well played!',
  'Let us play a 2v2 match together soon!',
  'Awesome strategy! Sent a like!',
  'Keep climbing toward Bharat Samrat!',
];

export const SOCIAL_REPLY_PRESETS: string[] = [
  'Thank you so much!',
  'Sure! Send me a match invite anytime!',
  'Let us team up in the next Season battle!',
];

export const DEFAULT_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'post_seed_1',
    authorId: 'friend_saeed_tsr',
    authorName: 'സഈദ് തൃശ്ശൂർ',
    authorPlace: 'Thrissur, Kerala',
    stateName: 'Kerala',
    districtName: 'Thrissur',
    authorSymbolGlyph: '☪️',
    authorColorHex: '#16A34A',
    badgeLabel: 'Gold II',
    content: 'Just conquered all 14 districts of Kerala in Quick State mode! Who wants a 2v2 Clan match?',
    likes: 24,
    likedByNames: ['Rashid Hudawi', 'A.K. Thomas', 'Jignesh Patel', 'Meera Madurai', 'रवि शर्मा'],
    reactions: { fire: 9, clap: 12 },
    reshares: 4,
    comments: [
      {
        id: 'cmt_seed_1',
        authorName: 'Rashid Hudawi',
        authorPlace: 'Malappuram, Kerala',
        authorGlyph: '☪️',
        authorColorHex: '#2563EB',
        text: 'Congratulations commander! Well played!',
        createdAt: Date.now() - 1000 * 60 * 24,
        replies: [
          {
            id: 'rep_seed_1',
            authorName: 'സഈദ് തൃശ്ശൂർ',
            authorPlace: 'Thrissur, Kerala',
            authorGlyph: '☪️',
            authorColorHex: '#16A34A',
            text: 'Thank you so much!',
            createdAt: Date.now() - 1000 * 60 * 19,
          },
        ],
      },
    ],
    giftReceivedCount: 3,
    createdAt: Date.now() - 1000 * 60 * 35,
  },
  {
    id: 'post_seed_2',
    authorName: 'Jignesh Patel',
    authorPlace: 'Ahmedabad, Gujarat',
    stateName: 'Gujarat',
    districtName: 'Ahmedabad',
    authorSymbolGlyph: '🏠',
    authorColorHex: '#D97706',
    badgeLabel: 'Platinum I',
    content: 'Hit 500 Gold Coins on the Daily Lucky Wheel! Upgraded Sabarmati Guild fort capacity!',
    likes: 19,
    likedByNames: ['Kajal Desai', 'Dhruv Mehta', 'Binal Shah', 'Sachin Ramesh Kulkarni'],
    reactions: { fire: 7, clap: 8 },
    reshares: 2,
    comments: [],
    giftReceivedCount: 2,
    createdAt: Date.now() - 1000 * 60 * 80,
  },
  {
    id: 'post_seed_3',
    authorName: 'Meera Madurai',
    authorPlace: 'Madurai, Tamil Nadu',
    stateName: 'Tamil Nadu',
    districtName: 'Madurai',
    authorSymbolGlyph: '☀️',
    authorColorHex: '#DC2626',
    badgeLabel: 'Silver III',
    content: '5-Minute Blitz mode on Tamil Nadu districts is super thrilling! Saved my comeback in the final 15 seconds.',
    likes: 15,
    likedByNames: ['Karthik S.R.', 'B.S. Venkatesh', 'Ananya Reddy'],
    reactions: { fire: 6, clap: 5 },
    reshares: 3,
    comments: [],
    giftReceivedCount: 1,
    createdAt: Date.now() - 1000 * 60 * 140,
  },
];

export interface LeaderboardRow {
  rank: number;
  name: string;
  place: string;
  stateName: string;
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
      stateName,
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
    stateName: profile.stateName,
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
    { name: 'Harpreet Singh Gill', place: 'Amritsar, Punjab', stateName: 'Punjab', symbolGlyph: '☬', colorHex: '#D97706', tierLabel: 'Diamond I', tierGlyph: '💎', score: 3720, wins: 84 },
    { name: 'Sayyid Shihab Thangal', place: 'Malappuram, Kerala', stateName: 'Kerala', symbolGlyph: '☪️', colorHex: '#16A34A', tierLabel: 'Platinum II', tierGlyph: '💠', score: 3180, wins: 71 },
    { name: 'Jignesh Patel', place: 'Ahmedabad, Gujarat', stateName: 'Gujarat', symbolGlyph: '🏠', colorHex: '#D97706', tierLabel: 'Platinum I', tierGlyph: '💠', score: 2640, wins: 62 },
    { name: 'अंकिता सिंह', place: 'Patna, Bihar', stateName: 'Bihar', symbolGlyph: '🌸', colorHex: '#DB2777', tierLabel: 'Gold III', tierGlyph: '🥇', score: 2150, wins: 51 },
    { name: 'Sachin Kulkarni', place: 'Pune, Maharashtra', stateName: 'Maharashtra', symbolGlyph: '🏰', colorHex: '#EA580C', tierLabel: 'Gold II', tierGlyph: '🥇', score: 1760, wins: 43 },
    { name: 'Meera Madurai', place: 'Madurai, Tamil Nadu', stateName: 'Tamil Nadu', symbolGlyph: '☀️', colorHex: '#DC2626', tierLabel: 'Gold I', tierGlyph: '🥇', score: 1380, wins: 34 },
    { name: 'Ananya Reddy', place: 'Hyderabad, Telangana', stateName: 'Telangana', symbolGlyph: '💐', colorHex: '#7C3AED', tierLabel: 'Silver III', tierGlyph: '🥈', score: 980, wins: 25 },
    { name: 'Subhash Chatterjee', place: 'Kolkata, West Bengal', stateName: 'West Bengal', symbolGlyph: '🌿', colorHex: '#16A34A', tierLabel: 'Silver I', tierGlyph: '🥈', score: 540, wins: 15 },
  ];

  const selfTier = computeRankTier(
    profile.seasonPoints,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );

  entries.push({
    name: profile.displayName || 'You',
    place: `${profile.districtName}, ${profile.stateName}`,
    stateName: profile.stateName,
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
