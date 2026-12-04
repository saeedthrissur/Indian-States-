import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Coins,
  Cpu,
  Flame,
  Gem,
  Gift,
  Heart,
  MessageSquare,
  Plus,
  Send,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { localizePlaceLabel, localizeStateName, t } from '../data/i18n';
import { ALL_INDIAN_STATES_AND_UTS } from '../data/indianDistricts';
import {
  DISTRICT_SYMBOLS,
  getDistrictSymbolGlyph,
  PLAYER_COLOR_PALETTES,
} from '../data/indianProfiles';
import {
  buildSeasonLeaderboard,
  buildStateLeaderboard,
  computeRankTier,
  DEFAULT_CLANS,
  LUCKY_WHEEL_SLICES,
  MARKETPLACE_ITEMS,
  SAFE_CHAT_PRESETS,
  SOCIAL_POST_PRESETS,
  WheelSliceDef,
} from '../data/socialMeta';
import { indianAudio } from '../engine/indianAudio';
import {
  ClanInfo,
  DistrictSymbolId,
  FriendRecord,
  MatchFormat,
  PlayerColorKey,
  PlayerProfile,
  SocialPost,
} from '../types/game';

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
  onSelectTab: (tab: CommunityModalTab) => void;
  onClose: () => void;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onLaunchClanWar: (clan: ClanInfo) => void;
  onLaunchFriendRematch: (friend: FriendRecord, stateName: string, format: MatchFormat) => void;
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

function buildWheelSlicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export const CommunityPanels: React.FC<CommunityPanelsProps> = ({
  activeTab,
  profile,
  onSelectTab,
  onClose,
  onUpdateProfile,
  onLaunchClanWar,
  onLaunchFriendRematch,
}) => {
  const lang = profile.language;

  // Clans state
  const [showCreateClan, setShowCreateClan] = useState(false);
  const [newClanName, setNewClanName] = useState('');
  const [newClanTag, setNewClanTag] = useState('');
  const [newClanMotto, setNewClanMotto] = useState('');
  const [newClanSymbol, setNewClanSymbol] = useState<DistrictSymbolId>('STAR');
  const [newClanColor, setNewClanColor] = useState<PlayerColorKey>('PEACOCK_BLUE');

  // Leaderboard state
  const [lbSubTab, setLbSubTab] = useState<'STATE' | 'SEASON' | 'CLANS'>('STATE');
  const [lbStateName, setLbStateName] = useState<string>(profile.stateName);

  // Friends & Chat state
  const [selectedFriendId, setSelectedFriendId] = useState<string>(
    profile.friends?.[0]?.id ?? ''
  );
  const [rematchState, setRematchState] = useState<string>(profile.stateName);
  const [rematchFmt, setRematchFmt] = useState<MatchFormat>('DUEL_1V1');
  const [giftBanner, setGiftBanner] = useState<string | null>(null);
  const chatTimersRef = useRef<number[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Lucky Wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelOutcome, setWheelOutcome] = useState<WheelSliceDef | null>(null);
  const wheelAngleRef = useRef(0);
  const wheelAnimRef = useRef<number | null>(null);

  // Market feedback
  const [marketNote, setMarketNote] = useState<string | null>(null);

  useEffect(() => {
    setLbStateName(profile.stateName);
    setRematchState(profile.stateName);
  }, [profile.stateName]);

  useEffect(() => {
    if (profile.friends?.length > 0 && !profile.friends.some((f) => f.id === selectedFriendId)) {
      setSelectedFriendId(profile.friends[0].id);
    }
  }, [profile.friends, selectedFriendId]);

  useEffect(() => {
    return () => {
      for (const id of chatTimersRef.current) clearTimeout(id);
      if (wheelAnimRef.current !== null) cancelAnimationFrame(wheelAnimRef.current);
    };
  }, []);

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

  const selectedFriend =
    (profile.friends ?? []).find((f) => f.id === selectedFriendId) ??
    profile.friends?.[0] ??
    null;

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const hasFreeDailySpin = profile.lastWheelSpinDate !== todayDateStr;
  const canSpinWheel = !isSpinning && (hasFreeDailySpin || (profile.extraWheelTickets ?? 0) > 0);

  // =========================================================================
  // CLANS ACTIONS
  // =========================================================================
  const handleCreateClan = () => {
    const cleanName = newClanName.trim();
    if (!cleanName) return;
    const tag = (newClanTag.trim() || cleanName.slice(0, 3)).toUpperCase().slice(0, 4);
    const id = `clan_custom_${Date.now().toString(36)}`;
    const created: ClanInfo = {
      id,
      name: cleanName,
      tag,
      symbol: newClanSymbol,
      colorKey: newClanColor,
      regionLabel: `${profile.districtName}, ${profile.stateName}`,
      memberNames: [profile.displayName || 'Commander'],
      trophies: Math.max(850, profile.seasonPoints + profile.mmr),
      wins: profile.stats.matchesWon,
      motto: newClanMotto.trim() || 'Stronger together across every district',
    };

    onUpdateProfile((prev) => ({
      ...prev,
      customClans: [created, ...(prev.customClans ?? [])],
      clanId: id,
    }));
    setNewClanName('');
    setNewClanTag('');
    setNewClanMotto('');
    setShowCreateClan(false);
  };

  // =========================================================================
  // FRIENDS SAFE PRESET CHAT & GIFTING
  // =========================================================================
  const handleSendPresetChat = (presetIdx: number) => {
    if (!selectedFriend) return;
    const preset = SAFE_CHAT_PRESETS[presetIdx];
    if (!preset) return;

    const friendId = selectedFriend.id;
    const replyText =
      preset.autoReplyPool[Math.floor(Math.random() * preset.autoReplyPool.length)];

    onUpdateProfile((prev) => ({
      ...prev,
      friends: (prev.friends ?? []).map((f) =>
        f.id === friendId
          ? {
              ...f,
              unreadCount: 0,
              messages: [
                ...f.messages,
                {
                  id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  sender: 'SELF',
                  text: preset.text,
                  timestamp: Date.now(),
                },
              ],
            }
          : f
      ),
    }));

    const tId = window.setTimeout(() => {
      onUpdateProfile((prev) => ({
        ...prev,
        friends: (prev.friends ?? []).map((f) =>
          f.id === friendId
            ? {
                ...f,
                messages: [
                  ...f.messages,
                  {
                    id: `msg_r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    sender: 'FRIEND',
                    text: replyText,
                    timestamp: Date.now(),
                  },
                ],
              }
            : f
        ),
      }));
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 720);
    chatTimersRef.current.push(tId);
  };

  const handleSendFriendGift = (kind: 'GOLD' | 'SILVER' | 'TECH') => {
    if (!selectedFriend) return;
    const cost = kind === 'GOLD' ? 50 : kind === 'SILVER' ? 100 : 5;
    if (kind === 'GOLD' && profile.coins < cost) return;
    if (kind === 'SILVER' && (profile.silverCoins ?? 0) < cost) return;
    if (kind === 'TECH' && (profile.upgradeTokens ?? 0) < cost) return;

    const friendId = selectedFriend.id;
    const friendName = selectedFriend.displayName;
    const label =
      kind === 'GOLD' ? '50 Gold Coins' : kind === 'SILVER' ? '100 Silver Coins' : '5 Tech Tokens';

    onUpdateProfile((prev) => ({
      ...prev,
      coins: kind === 'GOLD' ? prev.coins - cost : prev.coins,
      silverCoins: kind === 'SILVER' ? Math.max(0, (prev.silverCoins ?? 0) - cost) : prev.silverCoins,
      upgradeTokens:
        kind === 'TECH' ? Math.max(0, (prev.upgradeTokens ?? 0) - cost) : prev.upgradeTokens,
      seasonPoints: (prev.seasonPoints ?? 0) + 15,
      friends: (prev.friends ?? []).map((f) =>
        f.id === friendId
          ? {
              ...f,
              messages: [
                ...f.messages,
                {
                  id: `gift_${Date.now()}`,
                  sender: 'SELF',
                  text: `Sent you a gift: ${label}!`,
                  giftNote: label,
                  timestamp: Date.now(),
                },
              ],
            }
          : f
      ),
    }));

    setGiftBanner(`Sent ${label} to ${friendName}! (+15 Season pts)`);

    // Friend responds & may send back a warm gift!
    const tReply = window.setTimeout(() => {
      const returnPool = [
        { type: 'SILVER' as const, amt: 60, text: 'Thank you! Sent back +60 Silver Coins for your next upgrade!' },
        { type: 'TECH' as const, amt: 4, text: 'Appreciated! Here are +4 Tech Tokens in return!' },
        { type: 'GOLD' as const, amt: 30, text: 'Thanks friend! Sending +30 Gold Coins back to you!' },
      ];
      const ret = returnPool[Math.floor(Math.random() * returnPool.length)];
      onUpdateProfile((prev) => ({
        ...prev,
        coins: ret.type === 'GOLD' ? prev.coins + ret.amt : prev.coins,
        silverCoins: ret.type === 'SILVER' ? (prev.silverCoins ?? 0) + ret.amt : prev.silverCoins,
        upgradeTokens: ret.type === 'TECH' ? (prev.upgradeTokens ?? 0) + ret.amt : prev.upgradeTokens,
        friends: (prev.friends ?? []).map((f) =>
          f.id === friendId
            ? {
                ...f,
                messages: [
                  ...f.messages,
                  {
                    id: `gift_back_${Date.now()}`,
                    sender: 'FRIEND',
                    text: ret.text,
                    giftNote: `+${ret.amt} ${ret.type}`,
                    timestamp: Date.now(),
                  },
                ],
              }
            : f
        ),
      }));
      indianAudio.playVictory();
    }, 950);
    chatTimersRef.current.push(tReply);
  };

  // =========================================================================
  // DAILY LUCKY WHEEL ("tik-tik-tik" synthesized peg clicks!)
  // =========================================================================
  const handleSpinWheel = () => {
    if (!canSpinWheel) return;
    indianAudio.unlockAndStartMusic();
    setWheelOutcome(null);
    setIsSpinning(true);

    const n = LUCKY_WHEEL_SLICES.length;
    const sliceDeg = 360 / n;
    const targetIdx = Math.floor(Math.random() * n);
    const chosenSlice = LUCKY_WHEEL_SLICES[targetIdx];

    // Slice i center sits at angle (i + 0.5)*sliceDeg clockwise from top;
    // Rotating wheel clockwise by (360 - centerAngle) brings slice i to top pointer!
    const sliceCenterAngle = (targetIdx + 0.5) * sliceDeg;
    const desiredMod = (360 - sliceCenterAngle + 360) % 360;
    const currentAngle = wheelAngleRef.current;
    const currentMod = ((currentAngle % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const jitter = (Math.random() - 0.5) * (sliceDeg * 0.45);
    const extraSpins = 360 * 5;
    const targetAngle = currentAngle + extraSpins + deltaMod + jitter;

    const startTime = performance.now();
    const durationMs = 3400;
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
        setWheelOutcome(chosenSlice);
        indianAudio.playJackpot();

        onUpdateProfile((prev) => {
          const usedFree = prev.lastWheelSpinDate !== todayDateStr;
          return {
            ...prev,
            lastWheelSpinDate: todayDateStr,
            extraWheelTickets: usedFree
              ? prev.extraWheelTickets + (chosenSlice.rewardType === 'TICKET' ? chosenSlice.amount : 0)
              : Math.max(0, prev.extraWheelTickets - 1) +
                (chosenSlice.rewardType === 'TICKET' ? chosenSlice.amount : 0),
            coins: chosenSlice.rewardType === 'GOLD' ? prev.coins + chosenSlice.amount : prev.coins,
            silverCoins:
              chosenSlice.rewardType === 'SILVER'
                ? (prev.silverCoins ?? 0) + chosenSlice.amount
                : prev.silverCoins,
            upgradeTokens:
              chosenSlice.rewardType === 'TECH'
                ? (prev.upgradeTokens ?? 0) + chosenSlice.amount
                : prev.upgradeTokens,
            gems: chosenSlice.rewardType === 'GEMS' ? prev.gems + chosenSlice.amount : prev.gems,
            festivePoints:
              chosenSlice.rewardType === 'FESTIVE'
                ? prev.festivePoints + chosenSlice.amount
                : prev.festivePoints,
          };
        });
      }
    };

    wheelAnimRef.current = requestAnimationFrame(step);
  };

  // =========================================================================
  // SOCIAL WALL HELPERS
  // =========================================================================
  const handleCreateSocialPost = (content: string) => {
    const newPost: SocialPost = {
      id: `post_${Date.now().toString(36)}`,
      authorName: profile.displayName || 'Commander',
      authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
      authorSymbolGlyph: selfGlyph,
      authorColorHex: selfColorHex,
      badgeLabel: rankTier.label,
      content,
      likes: 1,
      likedBySelf: true,
      giftReceivedCount: 0,
      createdAt: Date.now(),
    };
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: [newPost, ...(prev.socialPosts ?? [])].slice(0, 30),
    }));
  };

  const handleToggleLikePost = (postId: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      socialPosts: (prev.socialPosts ?? []).map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedBySelf;
        return {
          ...p,
          likedBySelf: liked,
          likes: Math.max(0, p.likes + (liked ? 1 : -1)),
        };
      }),
    }));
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

  const NAV_TABS: Array<{ id: Exclude<CommunityModalTab, null>; label: string; Icon: React.FC<{ className?: string }> }> = [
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

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Top Modal Header + Multi-Currency Strip */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50/70">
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

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums">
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
          {/* 1. CLANS / GANGS TAB                                           */}
          {/* ============================================================== */}
          {activeTab === 'CLANS' && (
            <div className="space-y-5">
              {myClan ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border border-white/30"
                      style={{ backgroundColor: PLAYER_COLOR_PALETTES[myClan.colorKey].baseHex }}
                    >
                      {getDistrictSymbolGlyph(myClan.symbol, myClan.customEmoji)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold font-display truncate">
                          [{myClan.tag}] {myClan.name}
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
              ) : (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-blue-950">Join or Form an Indian Clan</div>
                    <p className="text-xs text-blue-800 mt-0.5">
                      Team up in 2v2 Clan Wars where your squadmate automatically fights under your Clan Symbol & Color.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCreateClan((v) => !v)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Clan</span>
                  </button>
                </div>
              )}

              {showCreateClan && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-extrabold text-slate-800">Create New Clan / Gang</div>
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
                  <h3 className="text-sm font-bold text-slate-900">Active Regional Clans</h3>
                  {myClan && (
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
                    const cHex = PLAYER_COLOR_PALETTES[clan.colorKey].baseHex;
                    return (
                      <div
                        key={clan.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                          isMember ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg text-white shrink-0"
                            style={{ backgroundColor: cHex }}
                          >
                            {getDistrictSymbolGlyph(clan.symbol, clan.customEmoji)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              [{clan.tag}] {clan.name}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {clan.regionLabel} · 🏆 {clan.trophies}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProfile((p) => ({
                              ...p,
                              clanId: isMember ? null : clan.id,
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                            isMember
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {isMember ? 'Joined' : 'Join'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 2. LEADERBOARDS & MONTHLY ALL-INDIA SEASON                     */}
          {/* ============================================================== */}
          {activeTab === 'LEADERBOARD' && (
            <div className="space-y-4">
              {/* Sub-tabs & Season Summary */}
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
                        ? `Next Tier: ${rankTier.nextLabel} (${rankTier.nextThreshold} pts) — or conquer all 36/36 States for Bharat Samrat!`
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
                    <div
                      key={`${row.rank}_${row.name}`}
                      className={`px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 ${
                        row.isSelf
                          ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-300'
                          : 'bg-white border-slate-200'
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
                          {row.wins} wins
                        </div>
                      </div>
                    </div>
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
          {/* 3. FRIENDS, SAFE PRESET QUICK-CHAT, GIFTS & REMATCH            */}
          {/* ============================================================== */}
          {activeTab === 'FRIENDS' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[380px]">
              {/* Left Friends List */}
              <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-slate-200 pb-3 md:pb-0 md:pr-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600" />
                    Friends ({profile.friends?.length ?? 0})
                  </span>
                </div>
                <div className="space-y-1.5 max-h-[320px] overflow-y-auto">
                  {(profile.friends ?? []).map((f) => {
                    const active = selectedFriend?.id === f.id;
                    const hex = PLAYER_COLOR_PALETTES[f.colorKey]?.baseHex ?? '#2563EB';
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSelectedFriendId(f.id);
                          setGiftBanner(null);
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                          active
                            ? 'bg-blue-50 border-blue-500'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm shrink-0"
                          style={{ backgroundColor: hex }}
                        >
                          {getDistrictSymbolGlyph(f.districtSymbol, f.customDistrictEmoji)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {f.displayName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {localizePlaceLabel(f.districtName, f.stateName, lang)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Chat, Gifting & Rematch Panel */}
              <div className="md:col-span-8 flex flex-col justify-between gap-3">
                {selectedFriend ? (
                  <>
                    {/* Rematch Bar */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-900">
                        {selectedFriend.displayName}{' '}
                        <span className="text-slate-500 font-medium">
                          · {selectedFriend.mmr} MMR
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={rematchState}
                          onChange={(e) => setRematchState(e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-slate-800 max-w-[130px]"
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
                          className="px-3 py-1.5 rounded-lg btn-tactile-green text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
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

                    {/* Message Thread */}
                    <div className="flex-1 min-h-[160px] max-h-[210px] overflow-y-auto space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      {selectedFriend.messages.map((m) => (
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

                    {/* Gift Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        {t(lang, 'sendGift')}:
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          disabled={profile.coins < 50}
                          onClick={() => handleSendFriendGift('GOLD')}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
                        >
                          🎁 50 Gold
                        </button>
                        <button
                          type="button"
                          disabled={(profile.silverCoins ?? 0) < 100}
                          onClick={() => handleSendFriendGift('SILVER')}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-bold hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                        >
                          🎁 100 Silver
                        </button>
                        <button
                          type="button"
                          disabled={(profile.upgradeTokens ?? 0) < 5}
                          onClick={() => handleSendFriendGift('TECH')}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold hover:bg-blue-100 disabled:opacity-40 cursor-pointer"
                        >
                          🎁 5 Tech
                        </button>
                      </div>
                    </div>

                    {/* Safe Preset Quick-Chat Buttons */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">
                        Quick-Chat (Safe Preset Replies)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {SAFE_CHAT_PRESETS.map((preset, idx) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSendPresetChat(idx)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-[11px] font-semibold text-slate-700 flex items-center gap-1 transition cursor-pointer"
                          >
                            <Send className="w-3 h-3 text-blue-600" />
                            <span>{preset.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-slate-500 p-6 text-center">
                    Add players from your matches to chat, gift currencies, and challenge rematches!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. DAILY LUCKY WHEEL                                           */}
          {/* ============================================================== */}
          {activeTab === 'WHEEL' && (
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-2">
              {/* Wheel SVG */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 shrink-0">
                {/* Top Pointer */}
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

              {/* Spin Controls & Prize Outcome */}
              <div className="flex-1 max-w-sm space-y-4 text-center md:text-left">
                <div>
                  <h3 className="text-xl font-extrabold font-display text-slate-900">
                    Daily Lucky Wheel
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Spin once free every day or use Extra Wheel Tickets from the Marketplace to win Gold, Silver, Tech Tokens & Gems.
                  </p>
                </div>

                <div className="flex items-center justify-center md:justify-start gap-3 text-xs font-bold tabular-nums">
                  <span
                    className={`px-3 py-1.5 rounded-lg border ${
                      hasFreeDailySpin
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {hasFreeDailySpin ? '1 Free Daily Spin Ready' : 'Daily Free Spin Used'}
                  </span>
                  <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-1">
                    <Ticket className="w-3.5 h-3.5" />
                    {profile.extraWheelTickets ?? 0} Tickets
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!canSpinWheel}
                  onClick={handleSpinWheel}
                  className="w-full py-3.5 px-6 rounded-xl btn-tactile-saffron text-white font-extrabold text-base disabled:opacity-45 cursor-pointer"
                >
                  {isSpinning
                    ? 'Spinning...'
                    : hasFreeDailySpin
                      ? 'Spin Free Now!'
                      : (profile.extraWheelTickets ?? 0) > 0
                        ? 'Spin Using 1 Ticket'
                        : 'Get Tickets in Marketplace'}
                </button>

                {wheelOutcome && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="text-sm font-extrabold text-emerald-800 flex items-center justify-center md:justify-start gap-1.5">
                      <Award className="w-4 h-4" />
                      <span>Won {wheelOutcome.label}!</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleCreateSocialPost(
                          `Just won ${wheelOutcome.label} on the Daily Lucky Wheel in ${localizeStateName(profile.stateName, lang)}!`
                        );
                        onSelectTab('SOCIAL');
                      }}
                      className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                    >
                      Share win to Social Wall →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 5. MARKETPLACE (Multi-Currency Exchanges & Upgrades)           */}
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
                  const canAfford = balance >= item.cost;

                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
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
                        disabled={!canAfford}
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
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition tabular-nums cursor-pointer ${
                          canAfford
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Buy · {item.cost} {item.currency}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 6. SOCIAL WALL                                                 */}
          {/* ============================================================== */}
          {activeTab === 'SOCIAL' && (
            <div className="space-y-4">
              {/* Safe Preset Post Composer */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-800">
                  Post Update to Pan-India Social Wall
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    `Reached ${rankTier.label} with ${profile.conqueredStates.length}/36 states conquered!`,
                    ...SOCIAL_POST_PRESETS,
                  ].map((txt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleCreateSocialPost(txt)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 text-xs font-semibold text-slate-700 text-left transition cursor-pointer"
                    >
                      + {txt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Feed */}
              <div className="space-y-3">
                {(profile.socialPosts ?? []).map((post) => (
                  <div
                    key={post.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm shrink-0"
                          style={{ backgroundColor: post.authorColorHex }}
                        >
                          {post.authorSymbolGlyph}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 truncate">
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
                      </div>
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed">{post.content}</p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleToggleLikePost(post.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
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
                        disabled={(profile.silverCoins ?? 0) < 25}
                        onClick={() => handleGiftSocialPost(post.id)}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 text-xs font-bold flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          Gift 25 Ag ({post.giftReceivedCount})
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
