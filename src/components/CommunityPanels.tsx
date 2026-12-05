import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Ban,
  Check,
  Coins,
  Copy,
  Cpu,
  Flag,
  Flame,
  Gem,
  Gift,
  Heart,
  Lock,
  MessageCircle,
  MessageSquare,
  Plus,
  Repeat2,
  Search,
  Send,
  Share2,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { localizePlaceLabel, localizeStateName, t } from '../data/i18n';
import { ALL_INDIAN_STATES_AND_UTS } from '../data/indianDistricts';
import {
  discoverPlayersByRegion,
  DISTRICT_SYMBOLS,
  getDistrictSymbolGlyph,
  PLAYER_COLOR_PALETTES,
} from '../data/indianProfiles';
import {
  buildSeasonLeaderboard,
  buildStateLeaderboard,
  computePlayerLevel,
  computeRankTier,
  DEFAULT_CLANS,
  generateHumanLikeDelayMs,
  getContextSuggestedReplies,
  LUCKY_WHEEL_SLICES,
  MARKETPLACE_ITEMS,
  MIN_LEVEL_FOR_CLAN,
  MIN_STATES_FOR_CLAN,
  pruneExpiredChatMessages,
  SAFE_CHAT_PRESETS,
  SOCIAL_COMMENT_PRESETS,
  SOCIAL_POST_SUGGESTIONS,
  SOCIAL_REPLY_PRESETS,
  WHEEL_TICKET_MULTIPLIERS,
  WheelSliceDef,
  WheelTicketTier,
} from '../data/socialMeta';
import { indianAudio } from '../engine/indianAudio';
import {
  ChatActionKind,
  ClanInfo,
  ClanPrivacyType,
  DistrictSymbolId,
  FriendRecord,
  MatchFormat,
  PlayerColorKey,
  PlayerProfile,
  ScheduledIncomingEvent,
  SocialComment,
  SocialPost,
} from '../types/game';
import { InspectedPlayerSummary } from './PlayerProfileModal';

export type CommunityModalTab =
  | null
  | 'CLANS'
  | 'LEADERBOARD'
  | 'FRIENDS'
  | 'WHEEL'
  | 'MARKET'
  | 'SOCIAL';

interface CommunityPanelsProps {
  activeTab: CommunityModalTab;
  profile: PlayerProfile;
  preferredFriendId?: string | null;
  onSelectTab: (tab: CommunityModalTab) => void;
  onClose: () => void;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onLaunchClanWar: (clan: ClanInfo) => void;
  onLaunchFriendRematch: (friend: FriendRecord, stateName: string, format: MatchFormat) => void;
  onInspectPlayer: (player: InspectedPlayerSummary) => void;
}

const CLAN_SYMBOL_CHOICES: DistrictSymbolId[] = [
  'STAR',
  'CRESCENT',
  'OM',
  'CROSS',
  'KHANDA',
  'DHARMA_WHEEL',
  'LOTUS',
  'HAMMER_SICKLE',
  'HAND_PALM',
  'FORT_CASTLE',
  'HOUSE',
  'CROWN',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildWheelSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export const CommunityPanels: React.FC<CommunityPanelsProps> = ({
  activeTab,
  profile,
  preferredFriendId,
  onSelectTab,
  onClose,
  onUpdateProfile,
  onLaunchClanWar,
  onLaunchFriendRematch,
  onInspectPlayer,
}) => {
  const lang = profile.language;

  // Clans state
  const [showCreateClan, setShowCreateClan] = useState(false);
  const [newClanName, setNewClanName] = useState('');
  const [newClanTag, setNewClanTag] = useState('');
  const [newClanMotto, setNewClanMotto] = useState('');
  const [newClanRules, setNewClanRules] = useState('');
  const [newClanPrivacy, setNewClanPrivacy] = useState<ClanPrivacyType>('PUBLIC');
  const [newClanAllowedState, setNewClanAllowedState] = useState<string>('ALL_INDIA');
  const [newClanMinLevel, setNewClanMinLevel] = useState<number>(MIN_LEVEL_FOR_CLAN);
  const [newClanMinStates, setNewClanMinStates] = useState<number>(MIN_STATES_FOR_CLAN);
  const [newClanInviteCode, setNewClanInviteCode] = useState<string>('IND2025');
  const [newClanSymbol, setNewClanSymbol] = useState<DistrictSymbolId>('STAR');
  const [newClanColor, setNewClanColor] = useState<PlayerColorKey>('PEACOCK_BLUE');
  const [privateJoinTargetId, setPrivateJoinTargetId] = useState<string | null>(null);
  const [privateCodeInput, setPrivateCodeInput] = useState('');
  const [clanNote, setClanNote] = useState<string | null>(null);

  // Leaderboard state
  const [lbSubTab, setLbSubTab] = useState<'STATE' | 'SEASON' | 'CLANS'>('STATE');
  const [lbStateName, setLbStateName] = useState<string>(profile.stateName);

  // Friends, Discover Players & Chat state
  const [friendsSubTab, setFriendsSubTab] = useState<'CHAT' | 'DISCOVER'>('CHAT');
  const [discoverStateFilter, setDiscoverStateFilter] = useState<string>('ALL');
  const [discoverQuery, setDiscoverQuery] = useState<string>('');
  const [selectedFriendId, setSelectedFriendId] = useState<string>(
    profile.friends?.[0]?.id ?? ''
  );
  const [rematchState, setRematchState] = useState<string>(profile.stateName);
  const [rematchFmt, setRematchFmt] = useState<MatchFormat>('DUEL_1V1');
  const [giftBanner, setGiftBanner] = useState<string | null>(null);
  const [chatActionTrayOpen, setChatActionTrayOpen] = useState(false);
  const chatTimersRef = useRef<number[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Lucky Wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelOutcome, setWheelOutcome] = useState<{
    slice: WheelSliceDef;
    tier: WheelTicketTier;
    finalAmount: number;
    bonusGems: number;
  } | null>(null);
  const [selectedWheelTier, setSelectedWheelTier] = useState<WheelTicketTier>('FREE_DAILY');
  const wheelAngleRef = useRef(0);
  const wheelAnimRef = useRef<number | null>(null);

  // Market feedback
  const [marketNote, setMarketNote] = useState<string | null>(null);

  // Social Wall interaction states
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [replyingCommentId, setReplyingCommentId] = useState<string | null>(null);
  const [likersPopoverPostId, setLikersPopoverPostId] = useState<string | null>(null);
  const [sharePopoverPostId, setSharePopoverPostId] = useState<string | null>(null);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);

  useEffect(() => {
    setLbStateName(profile.stateName);
    setRematchState(profile.stateName);
  }, [profile.stateName]);

  useEffect(() => {
    if (preferredFriendId && (profile.friends ?? []).some((f) => f.id === preferredFriendId)) {
      setSelectedFriendId(preferredFriendId);
      setFriendsSubTab('CHAT');
    }
  }, [preferredFriendId, profile.friends]);

  useEffect(() => {
    if (profile.friends?.length > 0 && !profile.friends.some((f) => f.id === selectedFriendId)) {
      setSelectedFriendId(profile.friends[0].id);
    }
  }, [profile.friends, selectedFriendId]);

  useEffect(() => {
    return () => {
      for (const id of chatTimersRef.current) clearTimeout(id);
      if (longPressTimerRef.current !== null) clearTimeout(longPressTimerRef.current);
      if (wheelAnimRef.current !== null) cancelAnimationFrame(wheelAnimRef.current);
    };
  }, []);

  const lvlInfo = computePlayerLevel(profile.xp ?? 0);
  const playerLevel = lvlInfo.level;
  const conqueredCount = profile.conqueredStates.length;
  const clanFeatureUnlocked =
    playerLevel >= MIN_LEVEL_FOR_CLAN && conqueredCount >= MIN_STATES_FOR_CLAN;

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const hasFreeDailySpin = profile.lastWheelSpinDate !== todayDateStr;
  const silverTix = (profile.silverTickets ?? 0) + (profile.extraWheelTickets ?? 0);
  const goldTix = profile.goldTickets ?? 0;
  const royalTix = profile.royalTickets ?? 0;

  useEffect(() => {
    if (selectedWheelTier === 'FREE_DAILY' && !hasFreeDailySpin) {
      if (royalTix > 0) setSelectedWheelTier('ROYAL_TICKET');
      else if (goldTix > 0) setSelectedWheelTier('GOLD_TICKET');
      else if (silverTix > 0) setSelectedWheelTier('SILVER_TICKET');
    }
  }, [hasFreeDailySpin, silverTix, goldTix, royalTix, selectedWheelTier]);

  const discoveredPlayers = useMemo(
    () =>
      discoverPlayersByRegion(
        discoverStateFilter,
        discoverQuery,
        profile.blockedPlayerNames ?? []
      ),
    [discoverStateFilter, discoverQuery, profile.blockedPlayerNames]
  );

  if (!activeTab) return null;

  const selfGlyph = getDistrictSymbolGlyph(profile.districtSymbol, profile.customDistrictEmoji);
  const selfColorHex = PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex;
  const rankTier = computeRankTier(
    profile.seasonPoints ?? 0,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );

  const allClans: ClanInfo[] = [...(profile.customClans ?? []), ...DEFAULT_CLANS];
  const myClan = allClans.find((c) => c.id === profile.clanId) ?? null;

  const blockedSet = new Set((profile.blockedPlayerNames ?? []).map((b) => b.toLowerCase()));
  const reportedSet = new Set(profile.reportedPostIds ?? []);

  const visibleFriends = (profile.friends ?? []).filter(
    (f) => !blockedSet.has(f.displayName.toLowerCase())
  );
  const selectedFriend =
    visibleFriends.find((f) => f.id === selectedFriendId) ?? visibleFriends[0] ?? null;

  const activeMessages = selectedFriend
    ? pruneExpiredChatMessages(selectedFriend.messages)
    : [];
  const lastFriendMessage = [...activeMessages].reverse().find((m) => m.sender === 'FRIEND');
  const questionPresets = SAFE_CHAT_PRESETS.filter((p) => p.kind === 'QUESTION');
  const suggestedReplies = getContextSuggestedReplies(lastFriendMessage);

  const canSpinSelectedTier =
    !isSpinning &&
    ((selectedWheelTier === 'FREE_DAILY' && hasFreeDailySpin) ||
      (selectedWheelTier === 'SILVER_TICKET' && silverTix > 0) ||
      (selectedWheelTier === 'GOLD_TICKET' && goldTix > 0) ||
      (selectedWheelTier === 'ROYAL_TICKET' && royalTix > 0));

  // =========================================================================
  // CLANS ACTIONS (LEVEL + CONQUERED STATES + PRIVACY + STATE RULES)
  // =========================================================================
  const handleCreateClan = () => {
    if (!clanFeatureUnlocked) return;
    const cleanName = newClanName.trim();
    if (!cleanName) return;
    const tag = (newClanTag.trim() || cleanName.slice(0, 3)).toUpperCase().slice(0, 4);
    const id = `clan_custom_${Date.now().toString(36)}`;
    const regionLabel =
      newClanAllowedState === 'ALL_INDIA' ? 'All India' : `${newClanAllowedState} Only`;

    const created: ClanInfo = {
      id,
      name: cleanName,
      tag,
      symbol: newClanSymbol,
      colorKey: newClanColor,
      regionLabel,
      memberNames: [profile.displayName || 'Commander'],
      trophies: Math.max(850, profile.seasonPoints + profile.mmr),
      wins: profile.stats.matchesWon,
      motto: newClanMotto.trim() || 'Stronger together across every district',
      privacy: newClanPrivacy,
      minLevel: Math.max(MIN_LEVEL_FOR_CLAN, newClanMinLevel),
      minConqueredStates: Math.max(MIN_STATES_FOR_CLAN, newClanMinStates),
      allowedState: newClanAllowedState,
      clanRules:
        newClanRules.trim() ||
        `${regionLabel} · Lv.${newClanMinLevel}+ · ${newClanMinStates}+ states · Respectful squad play`,
      inviteCode:
        newClanPrivacy === 'PRIVATE'
          ? newClanInviteCode.trim().toUpperCase() || 'IND2025'
          : undefined,
    };

    onUpdateProfile((prev) => ({
      ...prev,
      customClans: [created, ...(prev.customClans ?? [])],
      clanId: id,
    }));
    setNewClanName('');
    setNewClanTag('');
    setNewClanMotto('');
    setNewClanRules('');
    setShowCreateClan(false);
    setClanNote(`Created and joined [${created.tag}] ${created.name}!`);
  };

  const checkClanEligibility = (clan: ClanInfo): { ok: boolean; reason?: string } => {
    if (!clanFeatureUnlocked) {
      return {
        ok: false,
        reason: `Unlock Clans at Lv.${MIN_LEVEL_FOR_CLAN} & ${MIN_STATES_FOR_CLAN} states conquered`,
      };
    }
    const reqLvl = clan.minLevel ?? MIN_LEVEL_FOR_CLAN;
    const reqStates = clan.minConqueredStates ?? MIN_STATES_FOR_CLAN;
    if (playerLevel < reqLvl) {
      return { ok: false, reason: `Requires Lv.${reqLvl}+` };
    }
    if (conqueredCount < reqStates) {
      return { ok: false, reason: `Requires ${reqStates}+ conquered states` };
    }
    if (
      clan.allowedState &&
      clan.allowedState !== 'ALL_INDIA' &&
      clan.allowedState !== profile.stateName
    ) {
      return {
        ok: false,
        reason: `${clan.allowedState} players only (your state: ${profile.stateName})`,
      };
    }
    return { ok: true };
  };

  const handleJoinClanClick = (clan: ClanInfo) => {
    const isMember = profile.clanId === clan.id;
    if (isMember) {
      onUpdateProfile((p) => ({ ...p, clanId: null }));
      setClanNote(`Left [${clan.tag}] ${clan.name}.`);
      return;
    }

    const elig = checkClanEligibility(clan);
    if (!elig.ok) {
      setClanNote(elig.reason ?? 'Requirements not yet met.');
      return;
    }

    const privacy = clan.privacy ?? 'PUBLIC';
    if (privacy === 'PUBLIC') {
      onUpdateProfile((p) => ({ ...p, clanId: clan.id }));
      setClanNote(`Joined [${clan.tag}] ${clan.name}!`);
      return;
    }

    if (privacy === 'REQUEST') {
      const pending = profile.pendingClanRequestIds ?? [];
      if (pending.includes(clan.id)) {
        setClanNote(
          `Request to [${clan.tag}] ${clan.name} is still pending Clan Leader review.`
        );
        return;
      }

      const approvalEvent: ScheduledIncomingEvent = {
        id: `evt_clan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'CLAN_APPROVAL',
        deliverAt: Date.now() + generateHumanLikeDelayMs(),
        clanId: clan.id,
        clanName: `[${clan.tag}] ${clan.name}`,
        text: `Clan Leader approved your join request for [${clan.tag}] ${clan.name}!`,
      };

      onUpdateProfile((p) => ({
        ...p,
        pendingClanRequestIds: [...(p.pendingClanRequestIds ?? []), clan.id],
        scheduledEvents: [...(p.scheduledEvents ?? []), approvalEvent],
      }));
      setClanNote(
        `Join request sent to [${clan.tag}] ${clan.name}. Clan Leader will review and notify you later.`
      );
      return;
    }

    // PRIVATE clan -> prompt for invite code inline
    setPrivateJoinTargetId(clan.id);
    setPrivateCodeInput('');
  };

  // =========================================================================
  // DISCOVER & ADD FRIEND HELPERS
  // =========================================================================
  const handleAddFriendFromDiscovery = (
    name: string,
    stateName: string,
    districtName: string,
    regionId: FriendRecord['regionId'],
    districtSymbol: DistrictSymbolId,
    colorKey: PlayerColorKey,
    bulletSymbol: FriendRecord['bulletSymbol'],
    mmr: number,
    stars: number
  ) => {
    onUpdateProfile((prev) => {
      const existing = prev.friends ?? [];
      if (existing.some((f) => f.displayName.toLowerCase() === name.toLowerCase())) return prev;
      const nf: FriendRecord = {
        id: `fr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        displayName: name,
        stateName,
        districtName,
        regionId,
        districtSymbol,
        colorKey,
        bulletSymbol,
        mmr,
        stars,
        unreadCount: 1,
        messages: [
          {
            id: `m_add_${Date.now()}`,
            sender: 'FRIEND',
            text: `Namaste! Added from ${districtName}, ${stateName}. Ready for battles or trades anytime!`,
            timestamp: Date.now(),
          },
        ],
      };
      return { ...prev, friends: [nf, ...existing] };
    });
    setGiftBanner(`Added ${name} (${districtName}, ${stateName}) to Friends!`);
  };

  // =========================================================================
  // CHAT HELPERS (QUESTIONS, SUGGESTED REPLIES, + ACTION TRAY, 30-DAY PRUNING)
  // =========================================================================
  const handleSendPresetChat = (presetId: string) => {
    if (!selectedFriend) return;
    const preset = SAFE_CHAT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    const friendId = selectedFriend.id;
    const friendName = selectedFriend.displayName;
    const replyText =
      preset.autoReplyPool[Math.floor(Math.random() * preset.autoReplyPool.length)];

    const replyEvent: ScheduledIncomingEvent = {
      id: `evt_chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'CHAT_REPLY',
      deliverAt: Date.now() + generateHumanLikeDelayMs(),
      friendId,
      friendName,
      text: replyText,
    };

    onUpdateProfile((prev) => ({
      ...prev,
      friends: (prev.friends ?? []).map((f) =>
        f.id === friendId
          ? {
              ...f,
              unreadCount: 0,
              messages: pruneExpiredChatMessages([
                ...f.messages,
                {
                  id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  sender: 'SELF',
                  text: preset.text,
                  timestamp: Date.now(),
                },
              ]),
            }
          : f
      ),
      scheduledEvents: [...(prev.scheduledEvents ?? []), replyEvent],
    }));

    requestAnimationFrame(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleSendFriendGift = (kind: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS') => {
    if (!selectedFriend) return;
    const cost = kind === 'GOLD' ? 50 : kind === 'SILVER' ? 100 : kind === 'TECH' ? 5 : 5;
    if (kind === 'GOLD' && profile.coins < cost) return;
    if (kind === 'SILVER' && (profile.silverCoins ?? 0) < cost) return;
    if (kind === 'TECH' && (profile.upgradeTokens ?? 0) < cost) return;
    if (kind === 'GEMS' && profile.gems < cost) return;

    const friendId = selectedFriend.id;
    const friendName = selectedFriend.displayName;
    const label =
      kind === 'GOLD'
        ? '50 Gold Coins'
        : kind === 'SILVER'
          ? '100 Silver Coins'
          : kind === 'TECH'
            ? '5 Tech Tokens'
            : '5 Gems';

    const returnPool = [
      { type: 'SILVER' as const, amt: 60, text: 'Thank you! Sent back +60 Silver Coins for your upgrades!' },
      { type: 'TECH' as const, amt: 4, text: 'Appreciated! Here are +4 Tech Tokens in return!' },
      { type: 'GOLD' as const, amt: 30, text: 'Thanks friend! Sending +30 Gold Coins back to you!' },
    ];
    const ret = returnPool[Math.floor(Math.random() * returnPool.length)];
    const giftReturnEvent: ScheduledIncomingEvent = {
      id: `evt_gift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'GIFT_RETURN',
      deliverAt: Date.now() + generateHumanLikeDelayMs(),
      friendId,
      friendName,
      text: ret.text,
      giftNote: `+${ret.amt} ${ret.type}`,
      rewardCurrency: ret.type,
      rewardAmount: ret.amt,
    };

    onUpdateProfile((prev) => ({
      ...prev,
      coins: kind === 'GOLD' ? prev.coins - cost : prev.coins,
      silverCoins: kind === 'SILVER' ? Math.max(0, (prev.silverCoins ?? 0) - cost) : prev.silverCoins,
      upgradeTokens:
        kind === 'TECH' ? Math.max(0, (prev.upgradeTokens ?? 0) - cost) : prev.upgradeTokens,
      gems: kind === 'GEMS' ? Math.max(0, prev.gems - cost) : prev.gems,
      seasonPoints: (prev.seasonPoints ?? 0) + 15,
      friends: (prev.friends ?? []).map((f) =>
        f.id === friendId
          ? {
              ...f,
              messages: pruneExpiredChatMessages([
                ...f.messages,
                {
                  id: `gift_${Date.now()}`,
                  sender: 'SELF',
                  text: `Sent you a gift: ${label}!`,
                  actionKind: 'GIFT',
                  actionPayload: { currency: kind, amount: cost },
                  giftNote: label,
                  timestamp: Date.now(),
                },
              ]),
            }
          : f
      ),
      scheduledEvents: [...(prev.scheduledEvents ?? []), giftReturnEvent],
    }));

    setGiftBanner(`Sent ${label} to ${friendName}! (+15 Season pts)`);
    setChatActionTrayOpen(false);
    requestAnimationFrame(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleChatPlusAction = (
    kind: ChatActionKind,
    opts?: { currency?: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS'; amount?: number }
  ) => {
    if (!selectedFriend) return;
    const friendId = selectedFriend.id;
    const friendName = selectedFriend.displayName;
    setChatActionTrayOpen(false);

    if (kind === 'REQUEST_CURRENCY') {
      const currency = opts?.currency ?? 'GOLD';
      const amount = opts?.amount ?? 40;
      const grantAmt = Math.max(2, Math.round(amount * 0.75));
      const grantEvent: ScheduledIncomingEvent = {
        id: `evt_grant_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'RESOURCE_GRANT',
        deliverAt: Date.now() + generateHumanLikeDelayMs(),
        friendId,
        friendName,
        text: `Happy to help! Sent you +${grantAmt} ${currency}!`,
        giftNote: `+${grantAmt} ${currency}`,
        rewardCurrency: currency,
        rewardAmount: grantAmt,
      };

      onUpdateProfile((prev) => ({
        ...prev,
        friends: (prev.friends ?? []).map((f) =>
          f.id === friendId
            ? {
                ...f,
                messages: pruneExpiredChatMessages([
                  ...f.messages,
                  {
                    id: `req_${Date.now()}`,
                    sender: 'SELF',
                    text: `Could you spare ${amount} ${currency} for my next upgrade?`,
                    actionKind: 'REQUEST_CURRENCY',
                    actionPayload: { currency, amount },
                    timestamp: Date.now(),
                  },
                ]),
              }
            : f
        ),
        scheduledEvents: [...(prev.scheduledEvents ?? []), grantEvent],
      }));

      setGiftBanner(`Requested ${amount} ${currency} from ${friendName}. You will be notified when they reply.`);
      return;
    }

    if (kind === 'MATCH_INVITE') {
      const inviteReplyEvent: ScheduledIncomingEvent = {
        id: `evt_minv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'CHAT_REPLY',
        deliverAt: Date.now() + generateHumanLikeDelayMs(),
        friendId,
        friendName,
        text: `Saw your ${rematchState} match invite! I am ready — tap Rematch whenever you launch!`,
      };
      onUpdateProfile((prev) => ({
        ...prev,
        friends: (prev.friends ?? []).map((f) =>
          f.id === friendId
            ? {
                ...f,
                messages: pruneExpiredChatMessages([
                  ...f.messages,
                  {
                    id: `inv_m_${Date.now()}`,
                    sender: 'SELF',
                    text: `Match Invite: Join me in ${rematchState} (${rematchFmt.replace('_', ' ')})!`,
                    actionKind: 'MATCH_INVITE',
                    actionPayload: { stateName: rematchState, format: rematchFmt },
                    timestamp: Date.now(),
                  },
                ]),
              }
            : f
        ),
        scheduledEvents: [...(prev.scheduledEvents ?? []), inviteReplyEvent],
      }));
      setGiftBanner(`Sent Match Invite in ${rematchState} to ${friendName}!`);
      return;
    }

    if (kind === 'CLAN_INVITE' && myClan) {
      const clanReplyEvent: ScheduledIncomingEvent = {
        id: `evt_cinv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: 'CHAT_REPLY',
        deliverAt: Date.now() + generateHumanLikeDelayMs(),
        friendId,
        friendName,
        text: `Thanks for inviting me to [${myClan.tag}] ${myClan.name}! Looking forward to 2v2 Clan Wars!`,
      };
      onUpdateProfile((prev) => ({
        ...prev,
        friends: (prev.friends ?? []).map((f) =>
          f.id === friendId
            ? {
                ...f,
                messages: pruneExpiredChatMessages([
                  ...f.messages,
                  {
                    id: `inv_c_${Date.now()}`,
                    sender: 'SELF',
                    text: `Clan Invite: Join [${myClan.tag}] ${myClan.name} for 2v2 Clan Wars!`,
                    actionKind: 'CLAN_INVITE',
                    actionPayload: { clanId: myClan.id, clanName: myClan.name },
                    timestamp: Date.now(),
                  },
                ]),
              }
            : f
        ),
        scheduledEvents: [...(prev.scheduledEvents ?? []), clanReplyEvent],
      }));
      setGiftBanner(`Sent [${myClan.tag}] Clan Invite to ${friendName}!`);
    }
  };

  // =========================================================================
  // TIERED LUCKY WHEEL ("tik-tik-tik" + Silver / Gold / Royal Tickets)
  // =========================================================================
  const handleSpinWheel = () => {
    if (!canSpinSelectedTier) return;
    indianAudio.unlockAndStartMusic();
    setWheelOutcome(null);
    setIsSpinning(true);

    const activeTier = selectedWheelTier;
    const tierMeta = WHEEL_TICKET_MULTIPLIERS[activeTier];
    const n = LUCKY_WHEEL_SLICES.length;
    const sliceDeg = 360 / n;
    const targetIdx = Math.floor(Math.random() * n);
    const chosenSlice = LUCKY_WHEEL_SLICES[targetIdx];

    const sliceCenterAngle = (targetIdx + 0.5) * sliceDeg;
    const desiredMod = (360 - sliceCenterAngle + 360) % 360;
    const currentAngle = wheelAngleRef.current;
    const currentMod = ((currentAngle % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const jitter = (Math.random() - 0.5) * (sliceDeg * 0.45);
    const extraSpins = 360 * 5;
    const targetAngle = currentAngle + extraSpins + deltaMod + jitter;

    const startTime = performance.now();
    const durationMs = 3200;
    let lastPegIndex = Math.floor(currentAngle / sliceDeg);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const tNorm = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - tNorm, 3);
      const angle = currentAngle + (targetAngle - currentAngle) * eased;

      const currentPegIndex = Math.floor(angle / sliceDeg);
      if (currentPegIndex !== lastPegIndex) {
        lastPegIndex = currentPegIndex;
        indianAudio.playWheelTick();
      }

      wheelAngleRef.current = angle;
      setWheelAngle(angle);

      if (tNorm < 1) {
        wheelAnimRef.current = requestAnimationFrame(step);
      } else {
        setIsSpinning(false);
        const scaledAmount =
          chosenSlice.rewardType === 'SILVER_TICKET' || chosenSlice.rewardType === 'GOLD_TICKET'
            ? chosenSlice.amount
            : Math.round(chosenSlice.amount * tierMeta.multiplier);

        setWheelOutcome({
          slice: chosenSlice,
          tier: activeTier,
          finalAmount: scaledAmount,
          bonusGems: tierMeta.bonusGems,
        });
        indianAudio.playJackpot();

        onUpdateProfile((prev) => {
          let nextSilverTix = (prev.silverTickets ?? 0) + (prev.extraWheelTickets ?? 0);
          let nextGoldTix = prev.goldTickets ?? 0;
          let nextRoyalTix = prev.royalTickets ?? 0;

          if (activeTier === 'SILVER_TICKET') nextSilverTix = Math.max(0, nextSilverTix - 1);
          if (activeTier === 'GOLD_TICKET') nextGoldTix = Math.max(0, nextGoldTix - 1);
          if (activeTier === 'ROYAL_TICKET') nextRoyalTix = Math.max(0, nextRoyalTix - 1);

          if (chosenSlice.rewardType === 'SILVER_TICKET') nextSilverTix += scaledAmount;
          if (chosenSlice.rewardType === 'GOLD_TICKET') nextGoldTix += scaledAmount;

          return {
            ...prev,
            lastWheelSpinDate:
              activeTier === 'FREE_DAILY' ? todayDateStr : prev.lastWheelSpinDate,
            extraWheelTickets: 0,
            silverTickets: nextSilverTix,
            goldTickets: nextGoldTix,
            royalTickets: nextRoyalTix,
            coins: chosenSlice.rewardType === 'GOLD' ? prev.coins + scaledAmount : prev.coins,
            silverCoins:
              chosenSlice.rewardType === 'SILVER'
                ? (prev.silverCoins ?? 0) + scaledAmount
                : prev.silverCoins,
            upgradeTokens:
              chosenSlice.rewardType === 'TECH'
                ? (prev.upgradeTokens ?? 0) + scaledAmount
                : prev.upgradeTokens,
            gems:
              prev.gems +
              (chosenSlice.rewardType === 'GEMS' ? scaledAmount : 0) +
              tierMeta.bonusGems,
            festivePoints:
              chosenSlice.rewardType === 'FESTIVE'
                ? prev.festivePoints + scaledAmount
                : prev.festivePoints,
          };
        });
      }
    };

    wheelAnimRef.current = requestAnimationFrame(step);
  };

  // =========================================================================
  // SOCIAL WALL HELPERS (ONE-TIME SUGGESTIONS, COMMENTS/REPLIES, REACTIONS, SHARE, BLOCK/REPORT)
  // =========================================================================
  const rankMilestonePresetId = `milestone_rank_${rankTier.id}_${conqueredCount}`;
  const socialSuggestions = [
    {
      id: rankMilestonePresetId,
      content: `Reached ${rankTier.label} (Lv.${playerLevel}) with ${conqueredCount}/36 states conquered!`,
    },
    ...SOCIAL_POST_SUGGESTIONS,
  ];
  const postedSuggestionIds = new Set(profile.postedSocialPresetIds ?? []);

  const handlePostSuggestedUpdate = (presetId: string, content: string) => {
    if (postedSuggestionIds.has(presetId)) return;
    const newPost: SocialPost = {
      id: `post_${Date.now().toString(36)}`,
      authorName: profile.displayName || 'Commander',
      authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
      stateName: profile.stateName,
      districtName: profile.districtName,
      authorSymbolGlyph: selfGlyph,
      authorColorHex: selfColorHex,
      badgeLabel: `${rankTier.label} · Lv.${playerLevel}`,
      content,
      likes: 1,
      likedBySelf: true,
      likedByNames: [profile.displayName || 'You'],
      reactions: { fire: 0, clap: 0 },
      reshares: 0,
      comments: [],
      giftReceivedCount: 0,
      createdAt: Date.now(),
    };
    onUpdateProfile((prev) => ({
      ...prev,
      postedSocialPresetIds: [...(prev.postedSocialPresetIds ?? []), presetId],
      socialPosts: [newPost, ...(prev.socialPosts ?? [])].slice(0, 40),
    }));
  };

  const handleToggleLikePost = (postId: string) => {
    const myName = profile.displayName || 'You';
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: (prev.socialPosts ?? []).map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedBySelf;
        const prevNames = p.likedByNames ?? [];
        const nextNames = liked
          ? prevNames.includes(myName)
            ? prevNames
            : [myName, ...prevNames]
          : prevNames.filter((n) => n !== myName);
        return {
          ...p,
          likedBySelf: liked,
          likedByNames: nextNames,
          likes: Math.max(0, p.likes + (liked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleToggleReaction = (postId: string, kind: 'fire' | 'clap') => {
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: (prev.socialPosts ?? []).map((p) => {
        if (p.id !== postId) return p;
        const already = p.reactedBySelf === kind;
        const curFire = p.reactions?.fire ?? 0;
        const curClap = p.reactions?.clap ?? 0;
        const nextFire =
          kind === 'fire'
            ? Math.max(0, curFire + (already ? -1 : 1))
            : p.reactedBySelf === 'fire'
              ? Math.max(0, curFire - 1)
              : curFire;
        const nextClap =
          kind === 'clap'
            ? Math.max(0, curClap + (already ? -1 : 1))
            : p.reactedBySelf === 'clap'
              ? Math.max(0, curClap - 1)
              : curClap;
        return {
          ...p,
          reactedBySelf: already ? null : kind,
          reactions: { fire: nextFire, clap: nextClap },
        };
      }),
    }));
  };

  const handleResharePost = (post: SocialPost) => {
    if (post.resharedBySelf) return;
    const reshared: SocialPost = {
      id: `post_re_${Date.now().toString(36)}`,
      authorName: profile.displayName || 'Commander',
      authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
      stateName: profile.stateName,
      districtName: profile.districtName,
      authorSymbolGlyph: selfGlyph,
      authorColorHex: selfColorHex,
      badgeLabel: `${rankTier.label} · Reshare`,
      content: `🔁 Reshared from ${post.authorName}: "${post.content}"`,
      likes: 1,
      likedBySelf: true,
      likedByNames: [profile.displayName || 'You'],
      reactions: { fire: 0, clap: 0 },
      reshares: 0,
      comments: [],
      giftReceivedCount: 0,
      createdAt: Date.now(),
    };
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: [
        reshared,
        ...(prev.socialPosts ?? []).map((p) =>
          p.id === post.id ? { ...p, reshares: (p.reshares ?? 0) + 1, resharedBySelf: true } : p
        ),
      ].slice(0, 40),
    }));
  };

  const handleAddComment = (postId: string, text: string) => {
    const newCmt: SocialComment = {
      id: `cmt_${Date.now().toString(36)}`,
      authorName: profile.displayName || 'Commander',
      authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
      authorGlyph: selfGlyph,
      authorColorHex: selfColorHex,
      text,
      createdAt: Date.now(),
      replies: [],
    };
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: (prev.socialPosts ?? []).map((p) =>
        p.id === postId ? { ...p, comments: [...(p.comments ?? []), newCmt] } : p
      ),
    }));
  };

  const handleAddReply = (postId: string, commentId: string, text: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: (prev.socialPosts ?? []).map((p) =>
        p.id !== postId
          ? p
          : {
              ...p,
              comments: (p.comments ?? []).map((c) =>
                c.id !== commentId
                  ? c
                  : {
                      ...c,
                      replies: [
                        ...(c.replies ?? []),
                        {
                          id: `rep_${Date.now().toString(36)}`,
                          authorName: profile.displayName || 'Commander',
                          authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
                          authorGlyph: selfGlyph,
                          authorColorHex: selfColorHex,
                          text,
                          createdAt: Date.now(),
                        },
                      ],
                    }
              ),
            }
      ),
    }));
    setReplyingCommentId(null);
  };

  const handleGiftSocialPost = (postId: string) => {
    if ((profile.silverCoins ?? 0) < 25) return;
    onUpdateProfile((prev) => ({
      ...prev,
      silverCoins: Math.max(0, (prev.silverCoins ?? 0) - 25),
      seasonPoints: (prev.seasonPoints ?? 0) + 10,
      socialPosts: (prev.socialPosts ?? []).map((p) =>
        p.id === postId ? { ...p, giftReceivedCount: p.giftReceivedCount + 1 } : p
      ),
    }));
  };

  const handleShareExternal = async (post: SocialPost) => {
    const shareText = `${post.authorName} (${post.authorPlace}) in Indian-States.io: "${post.content}"`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Indian-States.io Social Wall',
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or unsupported inside iframe — fall back to inline share sheet
      }
    }
    setSharePopoverPostId((prev) => (prev === post.id ? null : post.id));
  };

  const handleReportPost = (postId: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      reportedPostIds: [...(prev.reportedPostIds ?? []), postId],
    }));
  };

  const handleBlockAuthor = (authorName: string) => {
    if (authorName === profile.displayName) return;
    onUpdateProfile((prev) => ({
      ...prev,
      blockedPlayerNames: Array.from(new Set([...(prev.blockedPlayerNames ?? []), authorName])),
    }));
  };

  const NAV_TABS: Array<{
    id: Exclude<CommunityModalTab, null>;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'CLANS', label: t(lang, 'clans'), Icon: Shield },
    { id: 'LEADERBOARD', label: t(lang, 'leaderboard'), Icon: Trophy },
    { id: 'FRIENDS', label: t(lang, 'friendsChat'), Icon: MessageSquare },
    { id: 'WHEEL', label: t(lang, 'luckyWheel'), Icon: Sparkles },
    { id: 'MARKET', label: t(lang, 'marketplace'), Icon: ShoppingBag },
    { id: 'SOCIAL', label: t(lang, 'socialWall'), Icon: Flame },
  ];

  const stateLbRows = buildStateLeaderboard(lbStateName, profile, selfGlyph, selfColorHex);
  const seasonLbRows = buildSeasonLeaderboard(profile, selfGlyph, selfColorHex);
  const rankedClans = [...allClans].sort((a, b) => b.trophies - a.trophies);
  const visibleSocialPosts = (profile.socialPosts ?? []).filter(
    (p) => !reportedSet.has(p.id) && !blockedSet.has(p.authorName.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Top Modal Header + Back Button + Multi-Currency + Level Strip */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-2 overflow-x-auto min-w-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'CLANS' && showCreateClan) {
                  setShowCreateClan(false);
                } else if (activeTab === 'FRIENDS' && friendsSubTab === 'DISCOVER') {
                  setFriendsSubTab('CHAT');
                } else {
                  onClose();
                }
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'back')}</span>
            </button>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {NAV_TABS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectTab(id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums">
              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                Lv.{playerLevel}
              </span>
              <span className="flex items-center gap-1 text-amber-700" title={t(lang, 'goldCoins')}>
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                {profile.coins}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-600" title={t(lang, 'silverCoins')}>
                {profile.silverCoins ?? 0} Ag
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-blue-700" title={t(lang, 'techTokens')}>
                <Cpu className="w-3.5 h-3.5 text-blue-500" />
                {profile.upgradeTokens ?? 0}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-violet-700" title="Gems">
                <Gem className="w-3.5 h-3.5 text-violet-500" />
                {profile.gems}
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label={t(lang, 'close')}
              className="w-8 h-8 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* ============================================================== */}
          {/* 1. CLANS (LEVEL 3+, 2+ CONQUERED STATES, PRIVACY & RULES)      */}
          {/* ============================================================== */}
          {activeTab === 'CLANS' && (
            <div className="space-y-4">
              {!clanFeatureUnlocked && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-extrabold text-amber-950">
                      Clans Unlock at Level {MIN_LEVEL_FOR_CLAN}+ & {MIN_STATES_FOR_CLAN}+ Conquered States
                    </div>
                    <p className="text-amber-800">
                      Your Progress: <strong>Lv.{playerLevel}/{MIN_LEVEL_FOR_CLAN}</strong> ·{' '}
                      <strong>{conqueredCount}/{MIN_STATES_FOR_CLAN} States Conquered</strong>. Win State Conquests or 5-Min Blitz matches to gain XP and conquer states!
                    </p>
                  </div>
                </div>
              )}

              {clanNote && (
                <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900">
                  {clanNote}
                </div>
              )}

              {myClan ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border border-white/30"
                        style={{ backgroundColor: PLAYER_COLOR_PALETTES[myClan.colorKey].baseHex }}
                      >
                        {getDistrictSymbolGlyph(myClan.symbol, myClan.customEmoji)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg font-extrabold font-display truncate">
                            [{myClan.tag}] {myClan.name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold uppercase">
                            {myClan.privacy ?? 'PUBLIC'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5 truncate">{myClan.motto}</p>
                        <div className="text-xs text-amber-300 font-bold mt-1 tabular-nums">
                          🏆 {myClan.trophies} Trophies · {myClan.wins} Wins · {myClan.memberNames.length} Members
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLaunchClanWar(myClan)}
                        className="px-4 py-2.5 rounded-xl btn-tactile-saffron text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Swords className="w-4 h-4" />
                        <span>Clan War (2v2)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateProfile((p) => ({ ...p, clanId: null }))}
                        className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                      >
                        Leave
                      </button>
                    </div>
                  </div>
                  {myClan.clanRules && (
                    <div className="px-3 py-2 rounded-xl bg-white/10 text-[11px] text-slate-200">
                      <strong>{t(lang, 'clanRulesLabel')}:</strong> {myClan.clanRules}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-blue-950">Join or Form an Indian Clan</div>
                    <p className="text-xs text-blue-800 mt-0.5">
                      Choose Public, Request-to-Join, or Private Clans. Team up in 2v2 Clan Wars under your Clan emblem!
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!clanFeatureUnlocked}
                    onClick={() => setShowCreateClan((v) => !v)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Clan</span>
                  </button>
                </div>
              )}

              {showCreateClan && clanFeatureUnlocked && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-extrabold text-slate-800">Create New Clan</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      maxLength={28}
                      placeholder="Clan Name (e.g. Thrissur Royals)"
                      value={newClanName}
                      onChange={(e) => setNewClanName(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                    />
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="Tag (3-4 letters)"
                      value={newClanTag}
                      onChange={(e) => setNewClanTag(e.target.value.toUpperCase())}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold uppercase text-slate-900"
                    />
                    <input
                      type="text"
                      maxLength={48}
                      placeholder="Clan Motto"
                      value={newClanMotto}
                      onChange={(e) => setNewClanMotto(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                    />
                  </div>

                  {/* Privacy, State Scope, Min Level, Min Conquered States */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Privacy</label>
                      <select
                        value={newClanPrivacy}
                        onChange={(e) => setNewClanPrivacy(e.target.value as ClanPrivacyType)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      >
                        <option value="PUBLIC">{t(lang, 'clanPrivacyPublic')}</option>
                        <option value="REQUEST">{t(lang, 'clanPrivacyRequest')}</option>
                        <option value="PRIVATE">{t(lang, 'clanPrivacyPrivate')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Allowed State</label>
                      <select
                        value={newClanAllowedState}
                        onChange={(e) => setNewClanAllowedState(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      >
                        <option value="ALL_INDIA">All India</option>
                        {ALL_INDIAN_STATES_AND_UTS.map((s) => (
                          <option key={s.stateName} value={s.stateName}>
                            {s.stateName} Only
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Min Level</label>
                      <input
                        type="number"
                        min={3}
                        max={10}
                        value={newClanMinLevel}
                        onChange={(e) => setNewClanMinLevel(Math.max(3, Number(e.target.value) || 3))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Min States Won</label>
                      <input
                        type="number"
                        min={2}
                        max={36}
                        value={newClanMinStates}
                        onChange={(e) => setNewClanMinStates(Math.max(2, Number(e.target.value) || 2))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={90}
                      placeholder="Clan Rules (e.g. Active 2v2 warriors, gift teammates weekly)"
                      value={newClanRules}
                      onChange={(e) => setNewClanRules(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                    />
                    {newClanPrivacy === 'PRIVATE' && (
                      <input
                        type="text"
                        maxLength={12}
                        placeholder="Invite Code (e.g. IND2025)"
                        value={newClanInviteCode}
                        onChange={(e) => setNewClanInviteCode(e.target.value.toUpperCase())}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold uppercase text-slate-900"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {CLAN_SYMBOL_CHOICES.map((sym) => {
                        const opt = DISTRICT_SYMBOLS.find((d) => d.id === sym);
                        return (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => setNewClanSymbol(sym)}
                            className={`w-8 h-8 rounded-lg border text-sm flex items-center justify-center cursor-pointer ${
                              newClanSymbol === sym
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            {opt?.glyph ?? '★'}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[]).slice(0, 7).map((ck) => (
                        <button
                          key={ck}
                          type="button"
                          onClick={() => setNewClanColor(ck)}
                          className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                            newClanColor === ck ? 'border-slate-900 scale-110' : 'border-white'
                          }`}
                          style={{ backgroundColor: PLAYER_COLOR_PALETTES[ck].baseHex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateClan(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      {t(lang, 'cancel')}
                    </button>
                    <button
                      type="button"
                      disabled={!newClanName.trim()}
                      onClick={handleCreateClan}
                      className="px-4 py-1.5 rounded-lg btn-tactile-green text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      Create & Join
                    </button>
                  </div>
                </div>
              )}

              {/* Clan Directory */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Active Regional & Pan-India Clans</h3>
                  {myClan && clanFeatureUnlocked && (
                    <button
                      type="button"
                      onClick={() => setShowCreateClan((v) => !v)}
                      className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                    >
                      + Create New Clan
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allClans.map((clan) => {
                    const isMember = profile.clanId === clan.id;
                    const isPending = (profile.pendingClanRequestIds ?? []).includes(clan.id);
                    const cHex = PLAYER_COLOR_PALETTES[clan.colorKey].baseHex;
                    const privacy = clan.privacy ?? 'PUBLIC';
                    const elig = checkClanEligibility(clan);

                    return (
                      <div
                        key={clan.id}
                        className={`p-3.5 rounded-xl border space-y-2 ${
                          isMember ? 'border-blue-500 bg-blue-50/40' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg text-white shrink-0"
                              style={{ backgroundColor: cHex }}
                            >
                              {getDistrictSymbolGlyph(clan.symbol, clan.customEmoji)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-slate-900 truncate">
                                  [{clan.tag}] {clan.name}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 ${
                                    privacy === 'PUBLIC'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : privacy === 'REQUEST'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {privacy}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {clan.regionLabel} · Lv.{clan.minLevel ?? 3}+ · {clan.minConqueredStates ?? 2}+ States · 🏆 {clan.trophies}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isPending || (!isMember && !elig.ok)}
                            onClick={() => handleJoinClanClick(clan)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                              isMember
                                ? 'bg-blue-600 text-white cursor-pointer'
                                : isPending
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300 cursor-not-allowed'
                                  : elig.ok
                                    ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {isMember
                              ? 'Joined'
                              : isPending
                                ? 'Pending'
                                : privacy === 'REQUEST'
                                  ? 'Request'
                                  : privacy === 'PRIVATE'
                                    ? 'Enter Code'
                                    : 'Join'}
                          </button>
                        </div>

                        {clan.clanRules && (
                          <div className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5">
                            {clan.clanRules}
                          </div>
                        )}

                        {privateJoinTargetId === clan.id && (
                          <div className="flex items-center gap-1.5 pt-1">
                            <input
                              type="text"
                              value={privateCodeInput}
                              onChange={(e) => setPrivateCodeInput(e.target.value.toUpperCase())}
                              placeholder={`Code (hint: ${clan.inviteCode ?? 'CHOLA5'})`}
                              className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold uppercase"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  privateCodeInput.trim().toUpperCase() ===
                                  (clan.inviteCode ?? 'CHOLA5').toUpperCase()
                                ) {
                                  onUpdateProfile((p) => ({ ...p, clanId: clan.id }));
                                  setPrivateJoinTargetId(null);
                                  setClanNote(`Joined private clan [${clan.tag}] ${clan.name}!`);
                                } else {
                                  setClanNote('Incorrect private clan invite code.');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Verify
                            </button>
                          </div>
                        )}

                        {/* Clickable Clan Members -> Profile Page */}
                        <div className="flex items-center gap-1 flex-wrap pt-0.5">
                          <span className="text-[10px] font-bold text-slate-400 mr-1">Members:</span>
                          {clan.memberNames.slice(0, 3).map((mName) => (
                            <button
                              key={mName}
                              type="button"
                              onClick={() =>
                                onInspectPlayer({
                                  id: `clan_mem_${mName}`,
                                  displayName: mName,
                                  stateName:
                                    clan.allowedState && clan.allowedState !== 'ALL_INDIA'
                                      ? clan.allowedState
                                      : profile.stateName,
                                  symbolGlyph: getDistrictSymbolGlyph(clan.symbol, clan.customEmoji),
                                  colorKey: clan.colorKey,
                                  colorHex: cHex,
                                  clanName: clan.name,
                                  level: Math.max(clan.minLevel ?? 3, 3),
                                })
                              }
                              className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
                            >
                              {mName}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 2. LEADERBOARDS (CLICKABLE ROWS -> PROFILE PAGE)               */}
          {/* ============================================================== */}
          {activeTab === 'LEADERBOARD' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {(
                    [
                      { id: 'STATE' as const, label: 'State Rank' },
                      { id: 'SEASON' as const, label: `Season ${profile.seasonId ?? 1}` },
                      { id: 'CLANS' as const, label: 'Clan Trophies' },
                    ]
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setLbSubTab(st.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        lbSubTab === st.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {lbSubTab === 'STATE' && (
                  <select
                    value={lbStateName}
                    onChange={(e) => setLbStateName(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                  >
                    {ALL_INDIAN_STATES_AND_UTS.map((s) => (
                      <option key={s.stateName} value={s.stateName}>
                        {localizeStateName(s.stateName, lang)}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {lbSubTab === 'SEASON' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-white border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{rankTier.glyph}</span>
                      <span className="text-base font-extrabold text-slate-900 font-display">
                        {rankTier.label}
                      </span>
                      <span className="text-xs font-bold text-amber-800 tabular-nums">
                        · {profile.seasonPoints ?? 0} Season Pts · {profile.conqueredStates.length}/36 States
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {rankTier.nextLabel && rankTier.nextThreshold
                        ? `Next Tier: ${rankTier.nextLabel} (${rankTier.nextThreshold} pts) — or conquer 36/36 States for Bharat Samrat!`
                        : 'Top Tier Unlocked: Bharat Samrat!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProfile((prev) => ({
                        ...prev,
                        seasonId: (prev.seasonId ?? 1) + 1,
                        seasonPoints: 0,
                        conqueredStates: [],
                        contestedStates: [],
                        rankTier: 'BRONZE_1',
                        coins: prev.coins + 250,
                        silverCoins: (prev.silverCoins ?? 0) + 400,
                      }));
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t(lang, 'newSeason')} (+250 Gold)
                  </button>
                </div>
              )}

              {lbSubTab !== 'CLANS' ? (
                <div className="space-y-2">
                  {(lbSubTab === 'STATE' ? stateLbRows : seasonLbRows).map((row) => (
                    <button
                      key={`${row.rank}_${row.name}`}
                      type="button"
                      onClick={() =>
                        onInspectPlayer({
                          id: `lb_${row.rank}_${row.name}`,
                          displayName: row.name,
                          stateName: row.stateName,
                          symbolGlyph: row.symbolGlyph,
                          colorHex: row.colorHex,
                          badgeLabel: `${row.tierGlyph} ${row.tierLabel}`,
                          mmr: row.score,
                          stars: row.wins * 2,
                          isSelf: row.isSelf,
                        })
                      }
                      className={`w-full text-left px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition cursor-pointer ${
                        row.isSelf
                          ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-300'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 text-sm font-extrabold text-slate-500 tabular-nums shrink-0">
                          #{row.rank}
                        </span>
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm shrink-0"
                          style={{ backgroundColor: row.colorHex }}
                        >
                          {row.symbolGlyph}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {row.name} {row.isSelf ? '(You)' : ''}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{row.place}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-extrabold text-slate-800 tabular-nums">
                          {row.tierGlyph} {row.tierLabel} · {row.score} pts
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {row.wins} wins · View →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {rankedClans.map((clan, idx) => (
                    <div
                      key={clan.id}
                      className={`px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 ${
                        profile.clanId === clan.id
                          ? 'bg-blue-50 border-blue-400'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 text-sm font-extrabold text-slate-500 tabular-nums shrink-0">
                          #{idx + 1}
                        </span>
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm shrink-0"
                          style={{ backgroundColor: PLAYER_COLOR_PALETTES[clan.colorKey].baseHex }}
                        >
                          {getDistrictSymbolGlyph(clan.symbol, clan.customEmoji)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            [{clan.tag}] {clan.name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{clan.regionLabel}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xs font-extrabold text-amber-700">
                          🏆 {clan.trophies}
                        </div>
                        <div className="text-[11px] text-slate-500">{clan.wins} wins</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* 3. FRIENDS, DISCOVER BY STATE/DISTRICT & 30-DAY CHAT            */}
          {/* ============================================================== */}
          {activeTab === 'FRIENDS' && (
            <div className="space-y-4">
              {/* Sub-tab Switch: My Friends & Chat vs Find Players by State/District */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFriendsSubTab('CHAT')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      friendsSubTab === 'CHAT'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>My Friends ({visibleFriends.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFriendsSubTab('DISCOVER')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      friendsSubTab === 'DISCOVER'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{t(lang, 'discoverPlayers')}</span>
                  </button>
                </div>

                {friendsSubTab === 'CHAT' && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    ⏳ {t(lang, 'chatDisappearingNotice')}
                  </span>
                )}
              </div>

              {friendsSubTab === 'DISCOVER' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-5">
                      <select
                        value={discoverStateFilter}
                        onChange={(e) => setDiscoverStateFilter(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                      >
                        <option value="ALL">All 36 Indian States & UTs</option>
                        {ALL_INDIAN_STATES_AND_UTS.map((s) => (
                          <option key={s.stateName} value={s.stateName}>
                            {localizeStateName(s.stateName, lang)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-7 relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={discoverQuery}
                        onChange={(e) => setDiscoverQuery(e.target.value)}
                        placeholder="Search by district, city or player name (e.g. Thrissur, Pune)..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                      />
                    </div>
                  </div>

                  {giftBanner && (
                    <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                      {giftBanner}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto">
                    {discoveredPlayers.map((dp) => {
                      const alreadyFriend = visibleFriends.some(
                        (f) => f.displayName.toLowerCase() === dp.displayName.toLowerCase()
                      );
                      const cHex = PLAYER_COLOR_PALETTES[dp.colorKey]?.baseHex ?? '#2563EB';
                      const sym = getDistrictSymbolGlyph(dp.districtSymbol);
                      return (
                        <div
                          key={dp.id}
                          className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-2.5"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onInspectPlayer({
                                id: dp.id,
                                displayName: dp.displayName,
                                stateName: dp.stateName,
                                districtName: dp.districtName,
                                districtSymbol: dp.districtSymbol,
                                colorKey: dp.colorKey,
                                colorHex: cHex,
                                level: dp.level,
                                mmr: dp.mmr,
                                stars: dp.stars,
                                conqueredCount: dp.conqueredCount,
                              })
                            }
                            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                          >
                            <span
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base shrink-0"
                              style={{ backgroundColor: cHex }}
                            >
                              {sym}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate hover:text-blue-700">
                                {dp.displayName}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {localizePlaceLabel(dp.districtName, dp.stateName, lang)} · Lv.{dp.level}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            disabled={alreadyFriend}
                            onClick={() =>
                              handleAddFriendFromDiscovery(
                                dp.displayName,
                                dp.stateName,
                                dp.districtName,
                                dp.regionId,
                                dp.districtSymbol,
                                dp.colorKey,
                                dp.bulletSymbol,
                                dp.mmr,
                                dp.stars
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                              alreadyFriend
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {alreadyFriend ? <Check className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                            <span>{alreadyFriend ? 'Friend' : 'Add'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[380px]">
                  {/* Left Friends List */}
                  <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-slate-200 pb-3 md:pb-0 md:pr-3">
                    <div className="space-y-1.5 max-h-[350px] overflow-y-auto">
                      {visibleFriends.map((f) => {
                        const active = selectedFriend?.id === f.id;
                        const hex = PLAYER_COLOR_PALETTES[f.colorKey]?.baseHex ?? '#2563EB';
                        return (
                          <div
                            key={f.id}
                            className={`p-2 rounded-xl border flex items-center gap-2 transition ${
                              active
                                ? 'bg-blue-50 border-blue-500'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                onInspectPlayer({
                                  id: f.id,
                                  displayName: f.displayName,
                                  stateName: f.stateName,
                                  districtName: f.districtName,
                                  districtSymbol: f.districtSymbol,
                                  colorKey: f.colorKey,
                                  colorHex: hex,
                                  mmr: f.mmr,
                                  stars: f.stars,
                                })
                              }
                              title="View Player Profile"
                              className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm shrink-0 cursor-pointer hover:brightness-110"
                              style={{ backgroundColor: hex }}
                            >
                              {getDistrictSymbolGlyph(f.districtSymbol, f.customDistrictEmoji)}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFriendId(f.id);
                                setGiftBanner(null);
                              }}
                              className="min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <div className="text-xs font-bold text-slate-900 truncate">
                                {f.displayName}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {localizePlaceLabel(f.districtName, f.stateName, lang)}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Chat, + Action Menu, Questions & Context Replies */}
                  <div className="md:col-span-8 flex flex-col justify-between gap-2.5">
                    {selectedFriend ? (
                      <>
                        {/* Friend Header & Rematch Bar */}
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onInspectPlayer({
                                id: selectedFriend.id,
                                displayName: selectedFriend.displayName,
                                stateName: selectedFriend.stateName,
                                districtName: selectedFriend.districtName,
                                districtSymbol: selectedFriend.districtSymbol,
                                colorKey: selectedFriend.colorKey,
                                mmr: selectedFriend.mmr,
                                stars: selectedFriend.stars,
                              })
                            }
                            className="text-xs font-bold text-slate-900 hover:text-blue-700 cursor-pointer"
                          >
                            {selectedFriend.displayName}{' '}
                            <span className="text-slate-500 font-medium">
                              · {selectedFriend.mmr} MMR (Profile)
                            </span>
                          </button>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={rematchState}
                              onChange={(e) => setRematchState(e.target.value)}
                              className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-800 max-w-[125px]"
                            >
                              {ALL_INDIAN_STATES_AND_UTS.map((s) => (
                                <option key={s.stateName} value={s.stateName}>
                                  {s.stateName}
                                </option>
                              ))}
                            </select>
                            <select
                              value={rematchFmt}
                              onChange={(e) => setRematchFmt(e.target.value as MatchFormat)}
                              className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-800"
                            >
                              <option value="DUEL_1V1">1v1</option>
                              <option value="TEAM_2V2">2v2 Ally</option>
                              <option value="ARENA_4P">4P Arena</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onLaunchFriendRematch(selectedFriend, rematchState, rematchFmt)
                              }
                              className="px-2.5 py-1.5 rounded-lg btn-tactile-green text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Swords className="w-3.5 h-3.5" />
                              <span>{t(lang, 'challengeRematch')}</span>
                            </button>
                          </div>
                        </div>

                        {giftBanner && (
                          <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                            {giftBanner}
                          </div>
                        )}

                        {/* 30-Day Disappearing Chat Thread */}
                        <div className="flex-1 min-h-[150px] max-h-[200px] overflow-y-auto space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                          {activeMessages.map((m) => (
                            <div
                              key={m.id}
                              className={`flex ${m.sender === 'SELF' ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[82%] px-3 py-2 rounded-xl text-xs font-medium ${
                                  m.sender === 'SELF'
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white border border-slate-200 text-slate-800'
                                }`}
                              >
                                {m.giftNote && (
                                  <div className="text-[10px] font-extrabold text-amber-400 mb-0.5 flex items-center gap-1">
                                    <Gift className="w-3 h-3" /> {m.giftNote}
                                  </div>
                                )}
                                <span>{m.text}</span>
                              </div>
                            </div>
                          ))}
                          <div ref={chatEndRef} />
                        </div>

                        {/* + Action Bar & Gift Quick Row */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setChatActionTrayOpen((v) => !v)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                                chatActionTrayOpen
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100'
                              }`}
                            >
                              <Plus className="w-4 h-4" />
                              <span>Request / Invite / Gift</span>
                            </button>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                type="button"
                                disabled={profile.coins < 50}
                                onClick={() => handleSendFriendGift('GOLD')}
                                className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
                              >
                                🎁 50 Gold
                              </button>
                              <button
                                type="button"
                                disabled={(profile.silverCoins ?? 0) < 100}
                                onClick={() => handleSendFriendGift('SILVER')}
                                className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-bold hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                              >
                                🎁 100 Silver
                              </button>
                              <button
                                type="button"
                                disabled={(profile.upgradeTokens ?? 0) < 5}
                                onClick={() => handleSendFriendGift('TECH')}
                                className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold hover:bg-blue-100 disabled:opacity-40 cursor-pointer"
                              >
                                🎁 5 Tech
                              </button>
                            </div>
                          </div>

                          {chatActionTrayOpen && (
                            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleChatPlusAction('REQUEST_CURRENCY', {
                                    currency: 'GOLD',
                                    amount: 40,
                                  })
                                }
                                className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-amber-400 text-[11px] font-bold text-slate-800 cursor-pointer"
                              >
                                🙏 Request Gold
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleChatPlusAction('REQUEST_CURRENCY', {
                                    currency: 'SILVER',
                                    amount: 80,
                                  })
                                }
                                className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-[11px] font-bold text-slate-800 cursor-pointer"
                              >
                                🙏 Request Silver
                              </button>
                              <button
                                type="button"
                                onClick={() => handleChatPlusAction('MATCH_INVITE')}
                                className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-[11px] font-bold text-slate-800 cursor-pointer"
                              >
                                ⚔️ Invite to Match
                              </button>
                              <button
                                type="button"
                                disabled={!myClan}
                                onClick={() => handleChatPlusAction('CLAN_INVITE')}
                                className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 text-[11px] font-bold text-slate-800 disabled:opacity-40 cursor-pointer"
                              >
                                🛡️ {myClan ? `Invite [${myClan.tag}]` : 'Join Clan First'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Context-Aware Suggested Replies & Questions */}
                        <div className="space-y-2">
                          <div>
                            <div className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider mb-1">
                              Suggested Replies
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {suggestedReplies.slice(0, 4).map((preset) => (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => handleSendPresetChat(preset.id)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-semibold text-emerald-900 flex items-center gap-1 transition cursor-pointer"
                                >
                                  <Send className="w-3 h-3 text-emerald-600" />
                                  <span>{preset.text}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                              Ask a Question
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {questionPresets.map((preset) => (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => handleSendPresetChat(preset.id)}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-[11px] font-semibold text-slate-700 flex items-center gap-1 transition cursor-pointer"
                                >
                                  <Send className="w-3 h-3 text-blue-600" />
                                  <span>{preset.text}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-sm text-slate-500 p-6 text-center">
                        Use "Find Players" to search districts across India and add friends to chat and trade!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. TIERED LUCKY WHEEL (FREE DAILY + SILVER / GOLD / ROYAL TIX)  */}
          {/* ============================================================== */}
          {activeTab === 'WHEEL' && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-2">
              {/* Wheel SVG */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 shrink-0">
                <div
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-slate-900 drop-shadow"
                  aria-hidden="true"
                />
                <svg
                  viewBox="0 0 240 240"
                  className="w-full h-full drop-shadow-md"
                  style={{ transform: `rotate(${wheelAngle}deg)` }}
                >
                  <circle cx="120" cy="120" r="116" fill="#0F172A" />
                  {LUCKY_WHEEL_SLICES.map((slice, idx) => {
                    const seg = 360 / LUCKY_WHEEL_SLICES.length;
                    const startAngle = idx * seg;
                    const endAngle = startAngle + seg;
                    const midAngle = startAngle + seg / 2;
                    const labelPos = polarToCartesian(120, 120, 76, midAngle);
                    return (
                      <g key={slice.id}>
                        <path
                          d={buildWheelSlicePath(120, 120, 110, startAngle, endAngle)}
                          fill={slice.colorHex}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {slice.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="120" cy="120" r="20" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                  <text
                    x="120"
                    y="121"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    fontWeight="900"
                    fill="#0F172A"
                  >
                    SPIN
                  </text>
                </svg>
              </div>

              {/* Ticket Tier Selector & Controls */}
              <div className="flex-1 max-w-md space-y-4">
                <div>
                  <h3 className="text-xl font-extrabold font-display text-slate-900">
                    Tiered Lucky Wheel
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Use Silver (1.5x), Gold (2.5x), or Royal (4x + Bonus Gems) tickets to multiply wheel payouts!
                  </p>
                </div>

                {/* Ticket Tiers */}
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        tier: 'FREE_DAILY' as WheelTicketTier,
                        countLabel: hasFreeDailySpin ? '1 Ready' : 'Used Today',
                        enabled: hasFreeDailySpin,
                      },
                      {
                        tier: 'SILVER_TICKET' as WheelTicketTier,
                        countLabel: `${silverTix} Available`,
                        enabled: silverTix > 0,
                      },
                      {
                        tier: 'GOLD_TICKET' as WheelTicketTier,
                        countLabel: `${goldTix} Available`,
                        enabled: goldTix > 0,
                      },
                      {
                        tier: 'ROYAL_TICKET' as WheelTicketTier,
                        countLabel: `${royalTix} Available`,
                        enabled: royalTix > 0,
                      },
                    ]
                  ).map(({ tier, countLabel, enabled }) => {
                    const meta = WHEEL_TICKET_MULTIPLIERS[tier];
                    const active = selectedWheelTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        disabled={isSpinning}
                        onClick={() => setSelectedWheelTier(tier)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : enabled
                              ? 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                              : 'border-slate-200 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
                          <span className="truncate">{meta.label}</span>
                          <Ticket className="w-3.5 h-3.5 shrink-0" />
                        </div>
                        <div className={`text-[11px] mt-0.5 ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                          {countLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!canSpinSelectedTier}
                  onClick={handleSpinWheel}
                  className="w-full py-3.5 px-6 rounded-xl btn-tactile-saffron text-white font-extrabold text-base disabled:opacity-45 cursor-pointer"
                >
                  {isSpinning
                    ? 'Spinning...'
                    : canSpinSelectedTier
                      ? `Spin (${WHEEL_TICKET_MULTIPLIERS[selectedWheelTier].label})`
                      : 'Get More Tickets in Marketplace'}
                </button>

                {wheelOutcome && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                    <div className="text-sm font-extrabold text-emerald-800 flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      <span>
                        Won {wheelOutcome.finalAmount}{' '}
                        {wheelOutcome.slice.rewardType.replace('_', ' ')}
                        {wheelOutcome.bonusGems > 0 ? ` + ${wheelOutcome.bonusGems} Bonus Gems!` : '!'}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-700">
                      Reward credited automatically to your treasury!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 5. LEVEL-GATED MARKETPLACE                                     */}
          {/* ============================================================== */}
          {activeTab === 'MARKET' && (
            <div className="space-y-4">
              {marketNote && (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  {marketNote}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {MARKETPLACE_ITEMS.map((item) => {
                  const balance =
                    item.currency === 'GOLD'
                      ? profile.coins
                      : item.currency === 'SILVER'
                        ? profile.silverCoins ?? 0
                        : item.currency === 'TECH'
                          ? profile.upgradeTokens ?? 0
                          : profile.gems;
                  const levelOk = playerLevel >= item.minLevel;
                  const canAfford = balance >= item.cost;
                  const canBuy = levelOk && canAfford;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        levelOk ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900">{item.title}</span>
                          <span
                            className="text-[10px] font-extrabold px-2 py-0.5 rounded-md text-white"
                            style={{ backgroundColor: item.accentHex }}
                          >
                            {item.badgeText}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                        <div className="text-xs font-extrabold text-emerald-700 mt-2">
                          {item.rewardSummary}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          onUpdateProfile((prev) => {
                            const patch = item.grant(prev);
                            return {
                              ...prev,
                              ...patch,
                              coins:
                                item.currency === 'GOLD'
                                  ? Math.max(0, (patch.coins ?? prev.coins) - item.cost)
                                  : patch.coins ?? prev.coins,
                              silverCoins:
                                item.currency === 'SILVER'
                                  ? Math.max(0, (patch.silverCoins ?? prev.silverCoins ?? 0) - item.cost)
                                  : patch.silverCoins ?? prev.silverCoins,
                              upgradeTokens:
                                item.currency === 'TECH'
                                  ? Math.max(0, (patch.upgradeTokens ?? prev.upgradeTokens ?? 0) - item.cost)
                                  : patch.upgradeTokens ?? prev.upgradeTokens,
                              gems:
                                item.currency === 'GEMS'
                                  ? Math.max(0, (patch.gems ?? prev.gems) - item.cost)
                                  : patch.gems ?? prev.gems,
                            };
                          });
                          setMarketNote(`Purchased ${item.title} (${item.rewardSummary})!`);
                        }}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition tabular-nums flex items-center justify-center gap-1.5 ${
                          canBuy
                            ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {!levelOk && <Lock className="w-3.5 h-3.5" />}
                        <span>
                          {!levelOk
                            ? `Requires Lv.${item.minLevel} (You are Lv.${playerLevel})`
                            : `Buy · ${item.cost} ${item.currency}`}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 6. SOCIAL WALL (ONE-TIME SUGGESTIONS, REACTIONS, COMMENTS,     */}
          {/*    RIGHT-CLICK/HOLD LIKERS, WHATSAPP SHARE, BLOCK & REPORT)    */}
          {/* ============================================================== */}
          {activeTab === 'SOCIAL' && (
            <div className="space-y-4">
              {/* Strictly One-Time Suggested Post Composer (Dimmed Once Posted) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-slate-800">
                    Post Suggested Update to Social Wall
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Each suggestion can be posted once
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {socialSuggestions.map((item) => {
                    const alreadyPosted = postedSuggestionIds.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={alreadyPosted}
                        onClick={() => handlePostSuggestedUpdate(item.id, item.content)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold text-left transition ${
                          alreadyPosted
                            ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-45 cursor-not-allowed'
                            : 'bg-white border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 text-slate-700 cursor-pointer'
                        }`}
                      >
                        {alreadyPosted ? '✓ Posted: ' : '+ '}
                        {item.content}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feed */}
              <div className="space-y-3">
                {visibleSocialPosts.map((post) => {
                  const commentsOpen = openCommentsPostId === post.id;
                  const likersOpen = likersPopoverPostId === post.id;
                  const shareOpen = sharePopoverPostId === post.id;
                  const likerNames = post.likedByNames ?? (post.likes > 0 ? ['Fellow Commanders'] : []);
                  const waText = `${post.authorName} (${post.authorPlace}) in Indian-States.io:\n"${post.content}"`;
                  const waHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}`;
                  const isOwnPost =
                    post.authorName.toLowerCase() === (profile.displayName || '').toLowerCase();

                  return (
                    <div
                      key={post.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 relative"
                    >
                      {/* Post Header: Clickable Avatar/Name -> PlayerProfileModal + Block/Report */}
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectPlayer({
                              id: post.authorId ?? `soc_${post.id}`,
                              displayName: post.authorName,
                              stateName: post.stateName ?? profile.stateName,
                              districtName: post.districtName,
                              symbolGlyph: post.authorSymbolGlyph,
                              colorHex: post.authorColorHex,
                              badgeLabel: post.badgeLabel,
                              isSelf: isOwnPost,
                            })
                          }
                          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                        >
                          <span
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm shrink-0 group-hover:scale-105 transition"
                            style={{ backgroundColor: post.authorColorHex }}
                          >
                            {post.authorSymbolGlyph}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700 truncate">
                                {post.authorName}
                              </span>
                              {post.badgeLabel && (
                                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                                  {post.badgeLabel}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {post.authorPlace}
                            </div>
                          </div>
                        </button>

                        {!isOwnPost && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              title="Report Post"
                              onClick={() => handleReportPost(post.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Block User"
                              onClick={() => handleBlockAuthor(post.authorName)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-sm text-slate-800 leading-relaxed">{post.content}</p>

                      {/* Action Bar: Like (Right-Click / Hold -> Likers), Reactions, Comments, Reshare, Share, Gift */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            title="Click to Like · Right-click or press & hold to see who liked"
                            onContextMenu={(e) => {
                              e.preventDefault();
                              setLikersPopoverPostId((cur) => (cur === post.id ? null : post.id));
                            }}
                            onPointerDown={() => {
                              longPressTriggeredRef.current = false;
                              longPressTimerRef.current = window.setTimeout(() => {
                                longPressTriggeredRef.current = true;
                                setLikersPopoverPostId(post.id);
                              }, 460);
                            }}
                            onPointerUp={() => {
                              if (longPressTimerRef.current !== null) {
                                clearTimeout(longPressTimerRef.current);
                                longPressTimerRef.current = null;
                              }
                            }}
                            onPointerLeave={() => {
                              if (longPressTimerRef.current !== null) {
                                clearTimeout(longPressTimerRef.current);
                                longPressTimerRef.current = null;
                              }
                            }}
                            onClick={() => {
                              if (longPressTriggeredRef.current) return;
                              handleToggleLikePost(post.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                              post.likedBySelf
                                ? 'bg-rose-50 text-rose-600'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${post.likedBySelf ? 'fill-rose-500' : ''}`} />
                            <span className="tabular-nums">{post.likes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleReaction(post.id, 'fire')}
                            className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                              post.reactedBySelf === 'fire'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            🔥 {post.reactions?.fire ?? 0}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleReaction(post.id, 'clap')}
                            className={`px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                              post.reactedBySelf === 'clap'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            👏 {post.reactions?.clap ?? 0}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setOpenCommentsPostId((cur) => (cur === post.id ? null : post.id))
                            }
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span className="tabular-nums">{post.comments?.length ?? 0}</span>
                          </button>

                          <button
                            type="button"
                            disabled={Boolean(post.resharedBySelf)}
                            onClick={() => handleResharePost(post)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                              post.resharedBySelf
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Repeat2 className="w-3.5 h-3.5" />
                            <span className="tabular-nums">{post.reshares ?? 0}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShareExternal(post)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={(profile.silverCoins ?? 0) < 25}
                          onClick={() => handleGiftSocialPost(post.id)}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 text-xs font-bold flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5 text-amber-600" />
                          <span>Gift 25 Ag ({post.giftReceivedCount})</span>
                        </button>
                      </div>

                      {/* Liked-By Popover (Right-click or Long-press on Like) */}
                      {likersOpen && (
                        <div className="p-2.5 rounded-xl bg-slate-900 text-white text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-amber-300">
                            <span>Liked by ({post.likes}):</span>
                            <button
                              type="button"
                              onClick={() => setLikersPopoverPostId(null)}
                              className="text-slate-300 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {likerNames.length > 0 ? (
                              likerNames.map((ln) => (
                                <span
                                  key={ln}
                                  className="px-2 py-0.5 rounded bg-white/15 font-semibold"
                                >
                                  {ln}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-300">Be the first to like this post!</span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* WhatsApp / External Share Tray (Safe anchor link, no window.open) */}
                      {shareOpen && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-emerald-900">Share this post:</span>
                          <div className="flex items-center gap-2">
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold no-underline"
                            >
                              WhatsApp Share
                            </a>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(waText);
                                  setCopiedShareId(post.id);
                                } catch {
                                  // ignore clipboard failure
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{copiedShareId === post.id ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Preset Comments & Replies Section */}
                      {commentsOpen && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                          {(post.comments ?? []).map((cmt) => (
                            <div key={cmt.id} className="space-y-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="w-6 h-6 rounded flex items-center justify-center text-white text-xs shrink-0"
                                    style={{ backgroundColor: cmt.authorColorHex }}
                                  >
                                    {cmt.authorGlyph}
                                  </span>
                                  <span className="text-xs font-bold text-slate-900 truncate">
                                    {cmt.authorName}
                                  </span>
                                  <span className="text-[10px] text-slate-400 truncate">
                                    {cmt.authorPlace}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReplyingCommentId((cur) => (cur === cmt.id ? null : cmt.id))
                                  }
                                  className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer shrink-0"
                                >
                                  Reply
                                </button>
                              </div>
                              <p className="text-xs text-slate-700">{cmt.text}</p>

                              {/* Nested Replies */}
                              {(cmt.replies ?? []).length > 0 && (
                                <div className="pl-4 border-l-2 border-slate-200 space-y-1 pt-1">
                                  {(cmt.replies ?? []).map((rep) => (
                                    <div key={rep.id} className="text-[11px] text-slate-700">
                                      <strong className="text-slate-900">{rep.authorName}:</strong>{' '}
                                      {rep.text}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {replyingCommentId === cmt.id && (
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {SOCIAL_REPLY_PRESETS.map((rTxt) => (
                                    <button
                                      key={rTxt}
                                      type="button"
                                      onClick={() => handleAddReply(post.id, cmt.id, rTxt)}
                                      className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-900 text-[11px] font-semibold cursor-pointer"
                                    >
                                      + {rTxt}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}

                          <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">
                              Add a Preset Comment:
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {SOCIAL_COMMENT_PRESETS.map((cTxt) => (
                                <button
                                  key={cTxt}
                                  type="button"
                                  onClick={() => handleAddComment(post.id, cTxt)}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-[11px] font-semibold text-slate-700 cursor-pointer"
                                >
                                  + {cTxt}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
