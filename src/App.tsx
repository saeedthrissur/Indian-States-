import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpCircle,
  Bell,
  ClipboardList,
  Coins,
  Flame,
  Globe,
  MapPin,
  MessageSquare,
  Moon,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BattleCanvas } from './components/BattleCanvas';
import { CommunityModalTab, CommunityPanels } from './components/CommunityPanels';
import { CustomizationStudio } from './components/CustomizationStudio';
import { IndiaHubMap } from './components/IndiaHubMap';
import { MetaModalTab, MetaPanels } from './components/MetaPanels';
import {
  BattleResultModal,
  ExitConfirmModal,
  FriendLobbyOverlay,
  RegionalMatchmakingOverlay,
} from './components/MultiplayerOverlays';
import { NotificationDrawer } from './components/NotificationDrawer';
import {
  InspectedPlayerSummary,
  PlayerProfileModal,
} from './components/PlayerProfileModal';
import {
  localizePlaceLabel,
  localizeStateName,
  SUPPORTED_LANGUAGES,
  t,
} from './data/i18n';
import {
  ALL_INDIAN_STATES_AND_UTS,
  generateStateDistrictBattleMap,
  getDistrictsForState,
  getNextNeighborState,
  getStateRecord,
} from './data/indianDistricts';
import {
  CAMPAIGN_MAPS,
  FESTIVE_EVENT_MAP,
  getMapById,
  PVP_ARENA_MAP,
} from './data/indianMaps';
import {
  BULLET_CATEGORIES,
  computeSymbolColorSignature,
  createInitialProfile,
  ensureDistinctMatchVisuals,
  FESTIVE_EVENTS_META,
  generateRegionalOpponents,
  getBulletSymbolGlyph,
  getDistrictSymbolGlyph,
  PLAYER_COLOR_PALETTES,
} from './data/indianProfiles';
import {
  computePlayerLevel,
  computeRankTier,
  DEFAULT_INITIAL_NOTIFICATIONS,
  DEFAULT_SOCIAL_POSTS,
  DEFAULT_STARTER_FRIENDS,
  generateHumanLikeDelayMs,
  pruneExpiredChatMessages,
} from './data/socialMeta';
import { BattleSimulationState, createBattleState } from './engine/gameEngine';
import { indianAudio } from './engine/indianAudio';
import { MatchStartedEvent, multiplayerClient } from './services/multiplayerClient';
import {
  ActiveBoosterSelection,
  AppView,
  ClanInfo,
  FactionId,
  FriendRecord,
  FriendRoomState,
  MapDefinition,
  MatchDurationMode,
  MatchFormat,
  MatchParticipant,
  NotificationItem,
  PlayerColorKey,
  PlayerProfile,
  ScheduledIncomingEvent,
  SocialPost,
} from './types/game';

const STORAGE_KEY = 'rajya_io_profile_v1';

function normalizeColorKey(rawKey: unknown): PlayerColorKey {
  if (rawKey === 'SAFFRON_GOLD') return 'SAFFRON_ORANGE';
  if (rawKey === 'EMERALD_TEAL') return 'TEAL_LAGOON';
  if (typeof rawKey === 'string' && rawKey in PLAYER_COLOR_PALETTES) {
    return rawKey as PlayerColorKey;
  }
  return 'PEACOCK_BLUE';
}

function loadSavedProfile(): { profile: PlayerProfile; isFirstTime: boolean } {
  const base = createInitialProfile();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      const merged: PlayerProfile = {
        ...base,
        ...parsed,
        playerColorKey: normalizeColorKey(parsed.playerColorKey),
        conqueredStates: Array.isArray(parsed.conqueredStates)
          ? parsed.conqueredStates
          : [],
        contestedStates: Array.isArray(parsed.contestedStates)
          ? parsed.contestedStates
          : [],
        totalIndiaWins:
          typeof parsed.totalIndiaWins === 'number' ? parsed.totalIndiaWins : 0,
        silverCoins:
          typeof parsed.silverCoins === 'number' ? parsed.silverCoins : base.silverCoins,
        upgradeTokens:
          typeof parsed.upgradeTokens === 'number' ? parsed.upgradeTokens : base.upgradeTokens,
        gems: typeof parsed.gems === 'number' ? parsed.gems : base.gems,
        seasonId: typeof parsed.seasonId === 'number' ? parsed.seasonId : 1,
        seasonPoints: typeof parsed.seasonPoints === 'number' ? parsed.seasonPoints : 0,
        rankTier: parsed.rankTier ?? 'BRONZE_1',
        ownedCosmeticIds: Array.isArray(parsed.ownedCosmeticIds) ? parsed.ownedCosmeticIds : [],
        extraWheelTickets:
          typeof parsed.extraWheelTickets === 'number' ? parsed.extraWheelTickets : 1,
        lastWheelSpinDate: parsed.lastWheelSpinDate ?? '',
        clanId: parsed.clanId ?? null,
        customClans: Array.isArray(parsed.customClans) ? parsed.customClans : [],
        friends:
          Array.isArray(parsed.friends) && parsed.friends.length > 0
            ? parsed.friends.map((f) => ({
                ...f,
                messages: pruneExpiredChatMessages(Array.isArray(f.messages) ? f.messages : []),
              }))
            : DEFAULT_STARTER_FRIENDS,
        socialPosts:
          Array.isArray(parsed.socialPosts) && parsed.socialPosts.length > 0
            ? parsed.socialPosts
            : DEFAULT_SOCIAL_POSTS,
        xp: typeof parsed.xp === 'number' ? parsed.xp : base.xp,
        playerLevel: computePlayerLevel(typeof parsed.xp === 'number' ? parsed.xp : base.xp).level,
        silverTickets:
          typeof parsed.silverTickets === 'number' ? parsed.silverTickets : base.silverTickets,
        goldTickets: typeof parsed.goldTickets === 'number' ? parsed.goldTickets : base.goldTickets,
        royalTickets:
          typeof parsed.royalTickets === 'number' ? parsed.royalTickets : base.royalTickets,
        pendingClanRequestIds: Array.isArray(parsed.pendingClanRequestIds)
          ? parsed.pendingClanRequestIds
          : [],
        postedSocialPresetIds: Array.isArray(parsed.postedSocialPresetIds)
          ? parsed.postedSocialPresetIds
          : [],
        blockedPlayerNames: Array.isArray(parsed.blockedPlayerNames)
          ? parsed.blockedPlayerNames
          : [],
        reportedPostIds: Array.isArray(parsed.reportedPostIds) ? parsed.reportedPostIds : [],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : DEFAULT_INITIAL_NOTIFICATIONS,
        scheduledEvents: Array.isArray(parsed.scheduledEvents) ? parsed.scheduledEvents : [],
        darkMode: Boolean(parsed.darkMode),
        customCommanders: Array.isArray(parsed.customCommanders) ? parsed.customCommanders : [],
        customCommanderNames:
          parsed.customCommanderNames && typeof parsed.customCommanderNames === 'object'
            ? parsed.customCommanderNames
            : {},
        customFestivals: Array.isArray(parsed.customFestivals) ? parsed.customFestivals : [],
        activeCustomFestivalId: parsed.activeCustomFestivalId ?? null,
        customDistrictEmoji: parsed.customDistrictEmoji ?? '',
        customBulletEmoji: parsed.customBulletEmoji ?? '',
      };
      const st = getStateRecord(merged.stateName);
      const validDistricts = getDistrictsForState(st.stateName);
      merged.stateName = st.stateName;
      merged.regionId = st.regionId;
      merged.districtName = validDistricts.includes(merged.districtName)
        ? merged.districtName
        : validDistricts[0];
      return { profile: merged, isFirstTime: false };
    }
  } catch {
    // Fallback to initial profile
  }
  return { profile: base, isFirstTime: true };
}

function computeInitials(name: string): string {
  const parts = name.replace(/\./g, ' ').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (Array.from(parts[0])[0] + Array.from(parts[parts.length - 1])[0]).toUpperCase();
  }
  return Array.from(name).slice(0, 2).join('').toUpperCase() || 'IN';
}

function buildSelfParticipant(
  profile: PlayerProfile,
  factionId: FactionId = 'player'
): MatchParticipant {
  const baseHex = PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex;
  const bulletColorHex =
    profile.bulletColorHex === 'MATCH_DISTRICT'
      ? PLAYER_COLOR_PALETTES[profile.playerColorKey].darkHex
      : profile.bulletColorHex;

  return {
    id: 'local_self',
    factionId,
    teamId: 'team_player',
    displayName: profile.displayName || 'Player',
    stateName: profile.stateName,
    districtName: profile.districtName,
    regionId: profile.regionId,
    avatarInitials: computeInitials(profile.displayName || 'IN'),
    avatarBg: baseHex,
    colorKey: profile.playerColorKey,
    districtSymbol: profile.districtSymbol,
    customDistrictEmoji: profile.customDistrictEmoji,
    bulletSymbol: profile.bulletSymbol,
    customBulletEmoji: profile.customBulletEmoji,
    bulletColorHex,
    mmr: profile.mmr,
    stars: profile.stars,
    equippedAbility: profile.equippedAbility,
    _isAutonomous: false,
  };
}

function getFactionsForFormat(fmt: MatchFormat): FactionId[] {
  if (fmt === 'SOLO') return [];
  if (fmt === 'DUEL_1V1') return ['rival_1'];
  return ['rival_1', 'rival_2', 'rival_3'];
}

export default function App() {
  const initialData = useRef(loadSavedProfile());
  const [profile, setProfile] = useState<PlayerProfile>(initialData.current.profile);
  const [view, setView] = useState<AppView>(
    initialData.current.isFirstTime ? 'ONBOARDING' : 'HUB'
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(
    Math.min(CAMPAIGN_MAPS.length, initialData.current.profile.levelUnlocked)
  );
  const [matchFormat, setMatchFormat] = useState<MatchFormat>('ARENA_4P');
  const [matchDurationMode, setMatchDurationMode] =
    useState<MatchDurationMode>('STATE_CONQUEST');
  const [targetBattleState, setTargetBattleState] = useState<string>(() => {
    const p = initialData.current.profile;
    if (p.contestedStates.length > 0) return p.contestedStates[0];
    if (p.conqueredStates.includes(p.stateName)) {
      return getNextNeighborState(p.stateName, p.conqueredStates, p.contestedStates);
    }
    return p.stateName;
  });
  const [counterAttackBanner, setCounterAttackBanner] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<MetaModalTab>(null);
  const [communityTab, setCommunityTab] = useState<CommunityModalTab>(null);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [friendLobbyOpen, setFriendLobbyOpen] = useState(false);
  const [inspectedPlayer, setInspectedPlayer] = useState<InspectedPlayerSummary | null>(null);
  const [preferredChatFriendId, setPreferredChatFriendId] = useState<string | null>(null);

  // Pre-match boosters
  const [boosters, setBoosters] = useState<ActiveBoosterSelection>({
    extraBase: false,
    doubleProduction: false,
    doubleSpeed: false,
  });

  // Live Battle & Matchmaking state
  const [battleState, setBattleState] = useState<BattleSimulationState | null>(null);
  const [battleKey, setBattleKey] = useState(0);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [battleResult, setBattleResult] = useState<{
    won: boolean;
    captured: number;
    eliminated: number;
    durationSec: number;
    coinsEarned: number;
    silverEarned?: number;
    techEarned?: number;
    starsEarned: number;
    hasNextLevel: boolean;
    subtitle?: string;
    nextButtonLabel?: string;
    nextTargetState?: string;
  } | null>(null);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  // Matchmaking & Friend Room state
  const [matchingParticipants, setMatchingParticipants] = useState<MatchParticipant[]>([]);
  const [matchReady, setMatchReady] = useState(false);
  const [lobbyElapsedSec, setLobbyElapsedSec] = useState(0);
  const [lobbyPlaceLabel, setLobbyPlaceLabel] = useState<string | undefined>(undefined);
  const [friendRoom, setFriendRoom] = useState<FriendRoomState | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  const matchmakingTimersRef = useRef<number[]>([]);
  const lobbyIntervalRef = useRef<number | null>(null);
  const lobbyConfigRef = useRef<{
    mode: 'STATE_BATTLE' | 'MAP';
    stateName: string;
    districtName: string;
    baseMap: MapDefinition;
  } | null>(null);
  const pendingLobbyLaunchRef = useRef<{
    map: MapDefinition;
    participants: MatchParticipant[];
  } | null>(null);

  // Persist profile offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(profile.darkMode));
  }, [profile.darkMode]);

  // Configure synthesized Indian audio whenever settings change
  useEffect(() => {
    indianAudio.configure(profile.musicEnabled, profile.sfxEnabled, profile.musicTheme);
  }, [profile.musicEnabled, profile.sfxEnabled, profile.musicTheme]);

  // Persistent background delivery of delayed chat replies, gifts, grants & clan approvals (20s to 5h)
  useEffect(() => {
    const processDueEvents = () => {
      const now = Date.now();
      setProfile((prev) => {
        const events = prev.scheduledEvents ?? [];
        const due = events.filter((e) => e.deliverAt <= now);
        if (due.length === 0) return prev;

        const remaining = events.filter((e) => e.deliverAt > now);
        let nextClanId = prev.clanId;
        let nextPendingClans = [...(prev.pendingClanRequestIds ?? [])];
        let nextCoins = prev.coins;
        let nextSilver = prev.silverCoins ?? 0;
        let nextTech = prev.upgradeTokens ?? 0;
        let nextGems = prev.gems;
        let nextFriends = [...(prev.friends ?? [])];
        const addedNotifications: NotificationItem[] = [];

        for (const evt of due) {
          if (evt.kind === 'CLAN_APPROVAL' && evt.clanId) {
            if (nextPendingClans.includes(evt.clanId)) {
              nextClanId = evt.clanId;
              nextPendingClans = nextPendingClans.filter((id) => id !== evt.clanId);
              addedNotifications.push({
                id: `notif_${evt.id}`,
                kind: 'CLAN',
                title: 'Clan Request Approved',
                body: evt.text,
                timestamp: now,
                read: false,
                clanId: evt.clanId,
                symbolGlyph: '🛡️',
                colorHex: '#059669',
              });
            }
            continue;
          }

          if (evt.kind === 'GIFT_RETURN' || evt.kind === 'RESOURCE_GRANT') {
            const amt = evt.rewardAmount ?? 0;
            if (evt.rewardCurrency === 'GOLD') nextCoins += amt;
            if (evt.rewardCurrency === 'SILVER') nextSilver += amt;
            if (evt.rewardCurrency === 'TECH') nextTech += amt;
            if (evt.rewardCurrency === 'GEMS') nextGems += amt;
          }

          if (evt.friendId) {
            const targetFriend = nextFriends.find((f) => f.id === evt.friendId);
            nextFriends = nextFriends.map((f) =>
              f.id === evt.friendId
                ? {
                    ...f,
                    unreadCount: (f.unreadCount ?? 0) + 1,
                    messages: pruneExpiredChatMessages([
                      ...f.messages,
                      {
                        id: `msg_in_${evt.id}`,
                        sender: 'FRIEND',
                        text: evt.text,
                        giftNote: evt.giftNote,
                        timestamp: now,
                      },
                    ]),
                  }
                : f
            );

            const isGiftEvt = evt.kind === 'GIFT_RETURN' || evt.kind === 'RESOURCE_GRANT';
            addedNotifications.push({
              id: `notif_${evt.id}`,
              kind: isGiftEvt ? 'GIFT' : 'CHAT',
              title: isGiftEvt
                ? `Gift from ${evt.friendName ?? targetFriend?.displayName ?? 'Friend'}`
                : `Message from ${evt.friendName ?? targetFriend?.displayName ?? 'Friend'}`,
              body: evt.text,
              timestamp: now,
              read: false,
              friendId: evt.friendId,
              symbolGlyph: isGiftEvt
                ? '🎁'
                : targetFriend
                  ? getDistrictSymbolGlyph(
                      targetFriend.districtSymbol,
                      targetFriend.customDistrictEmoji
                    )
                  : '💬',
              colorHex: isGiftEvt
                ? '#D97706'
                : targetFriend
                  ? PLAYER_COLOR_PALETTES[targetFriend.colorKey]?.baseHex ?? '#2563EB'
                  : '#2563EB',
            });
          }
        }

        if (addedNotifications.length === 0 && remaining.length === events.length) {
          return prev;
        }

        return {
          ...prev,
          clanId: nextClanId,
          pendingClanRequestIds: nextPendingClans,
          coins: nextCoins,
          silverCoins: nextSilver,
          upgradeTokens: nextTech,
          gems: nextGems,
          friends: nextFriends,
          scheduledEvents: remaining,
          notifications: [...addedNotifications.reverse(), ...(prev.notifications ?? [])].slice(
            0,
            40
          ),
        };
      });
    };

    processDueEvents();
    const timer = window.setInterval(processDueEvents, 4000);
    return () => clearInterval(timer);
  }, []);

  const unreadNotifCount = (profile.notifications ?? []).filter((n) => !n.read).length;
  const prevUnreadNotifRef = useRef(unreadNotifCount);
  useEffect(() => {
    if (unreadNotifCount > prevUnreadNotifRef.current && profile.sfxEnabled) {
      indianAudio.playSelectNode();
    }
    prevUnreadNotifRef.current = unreadNotifCount;
  }, [unreadNotifCount, profile.sfxEnabled]);

  // Sync targetBattleState when user switches their origin state in Settings/Studio
  useEffect(() => {
    setTargetBattleState((prev) => {
      if (profile.contestedStates.length > 0 && profile.contestedStates.includes(prev)) {
        return prev;
      }
      if (!profile.conqueredStates.includes(profile.stateName)) {
        return profile.stateName;
      }
      return prev;
    });
  }, [profile.stateName, profile.conqueredStates, profile.contestedStates]);

  const clearMatchmakingTimers = useCallback(() => {
    for (const id of matchmakingTimersRef.current) clearTimeout(id);
    matchmakingTimersRef.current = [];
    if (lobbyIntervalRef.current !== null) {
      clearInterval(lobbyIntervalRef.current);
      lobbyIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearMatchmakingTimers();
  }, [clearMatchmakingTimers]);

  const launchBattleWithMap = useCallback(
    (
      map: MapDefinition,
      participants: MatchParticipant[],
      localFactionId: FactionId,
      isOnlineMultiplayer: boolean
    ) => {
      indianAudio.unlockAndStartMusic();

      const boosterCost =
        (boosters.extraBase ? 150 : 0) +
        (boosters.doubleProduction ? 100 : 0) +
        (boosters.doubleSpeed ? 100 : 0);

      if (boosterCost > 0 && profile.coins >= boosterCost) {
        setProfile((prev) => ({ ...prev, coins: Math.max(0, prev.coins - boosterCost) }));
      }

      const sim = createBattleState({
        map,
        profile,
        participants,
        boosters:
          profile.coins >= boosterCost
            ? boosters
            : { extraBase: false, doubleProduction: false, doubleSpeed: false },
        localFactionId,
        isOnlineMultiplayer,
      });

      setBattleState(sim);
      setBattleKey((k) => k + 1);
      setBattleResult(null);
      setBonusClaimed(false);
      setExitConfirmOpen(false);
      setFriendLobbyOpen(false);
      setView('BATTLE');
    },
    [boosters, profile]
  );

  const handleServerMatchStarted = useCallback(
    (payload: MatchStartedEvent) => {
      clearMatchmakingTimers();
      const map = getMapById(payload.mapId);
      const myId = multiplayerClient.getClientId();
      const me = payload.humans.find((h) => h.clientId === myId);
      const localFactionId: FactionId = me?.factionId ?? 'player';

      const humanParticipants: MatchParticipant[] = payload.humans.map((h) => {
        if (h.clientId === myId) {
          return buildSelfParticipant(profile, h.factionId);
        }
        const sig = computeSymbolColorSignature({
          districtSymbol: 'STAR',
          colorKey: 'CRIMSON_RED',
        });
        return {
          id: h.clientId,
          factionId: h.factionId,
          teamId: `team_${sig}_${h.factionId}`,
          displayName: h.displayName,
          stateName: h.stateName,
          regionId: h.regionId,
          avatarInitials: computeInitials(h.displayName),
          avatarBg: '#DC2626',
          colorKey: 'CRIMSON_RED',
          districtSymbol: 'STAR',
          bulletSymbol: 'DART',
          bulletColorHex: '#B91C1C',
          mmr: h.mmr,
          stars: h.stars,
          equippedAbility: h.equippedAbility,
          _isAutonomous: false,
        };
      });

      const usedFactions = new Set(humanParticipants.map((p) => p.factionId));
      const allSlots: FactionId[] = ['player', 'rival_1', 'rival_2', 'rival_3'];
      const openSlots = allSlots.filter((f) => !usedFactions.has(f));

      const backfill = generateRegionalOpponents(
        profile.regionId,
        profile.mmr,
        openSlots,
        humanParticipants.map((h) => h.displayName),
        profile,
        'ARENA_4P'
      );

      const rawParticipants = [...humanParticipants, ...backfill];
      const selfParticipant =
        rawParticipants.find((p) => p.factionId === localFactionId) ??
        buildSelfParticipant(profile, localFactionId);
      const allParticipants = ensureDistinctMatchVisuals(selfParticipant, rawParticipants);
      setMatchingParticipants(allParticipants);
      setMatchReady(true);

      const tId = window.setTimeout(() => {
        launchBattleWithMap(map, allParticipants, localFactionId, payload.humans.length > 1);
        setMatchReady(false);
      }, 900);
      matchmakingTimersRef.current.push(tId);
    },
    [clearMatchmakingTimers, launchBattleWithMap, profile]
  );

  // Connect WebSocket client (graceful offline fallback)
  useEffect(() => {
    multiplayerClient.setListeners({
      onConnectionChange: (c) => setWsConnected(c),
      onRoomState: (rm) => {
        setFriendRoom(rm);
        setRoomError(null);
      },
      onRoomError: (msg) => setRoomError(msg),
      onMatchStarted: handleServerMatchStarted,
    });
    multiplayerClient.connect(profile);
  }, [handleServerMatchStarted, profile]);

  // Launch Selected / Target State District Battle (100% offline-instant, respects chosen MatchFormat & DurationMode)
  const handlePlayStateBattle = (
    overrideStateName?: string,
    overrideFormat: MatchFormat = matchFormat,
    overrideDuration: MatchDurationMode = matchDurationMode
  ) => {
    const stName = overrideStateName ?? targetBattleState ?? profile.stateName;
    const stRec = getStateRecord(stName);
    const startDist =
      stRec.stateName === profile.stateName
        ? profile.districtName
        : stRec.capital ?? stRec.districts[0];

    const map = generateStateDistrictBattleMap(
      stRec.stateName,
      startDist,
      overrideFormat,
      overrideDuration
    );
    const rivalFactions = Array.from(
      new Set(
        map.nodes
          .map((n) => n.ownerId)
          .filter((o): o is FactionId => o !== 'neutral' && o !== 'player')
      )
    );
    const rivals = generateRegionalOpponents(
      stRec.regionId,
      profile.mmr,
      rivalFactions,
      [profile.displayName],
      profile,
      overrideFormat,
      stRec.stateName
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  // Launch 2v2 Clan War where ally automatically matches Clan Symbol + Color
  const handleLaunchClanWar = (clan: ClanInfo) => {
    setCommunityTab(null);
    const stRec = getStateRecord(targetBattleState ?? profile.stateName);
    const startDist =
      stRec.stateName === profile.stateName
        ? profile.districtName
        : stRec.capital ?? stRec.districts[0];
    const map = generateStateDistrictBattleMap(
      stRec.stateName,
      startDist,
      'TEAM_2V2',
      matchDurationMode
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
    selfParticipant.districtSymbol = clan.symbol;
    selfParticipant.colorKey = clan.colorKey;
    selfParticipant.avatarBg = PLAYER_COLOR_PALETTES[clan.colorKey].baseHex;
    selfParticipant.bulletColorHex = PLAYER_COLOR_PALETTES[clan.colorKey].darkHex;

    const rivals = generateRegionalOpponents(
      stRec.regionId,
      profile.mmr,
      ['rival_1', 'rival_2', 'rival_3'],
      [profile.displayName],
      {
        playerColorKey: clan.colorKey,
        districtSymbol: clan.symbol,
        customDistrictEmoji: clan.customEmoji,
      },
      'TEAM_2V2',
      stRec.stateName
    );
    // Name our Clan War ally from clan members if available
    const clanMateName = clan.memberNames.find((m) => m !== profile.displayName);
    if (clanMateName && rivals[0]) {
      rivals[0].displayName = clanMateName;
      rivals[0].avatarInitials = computeInitials(clanMateName);
    }
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  // Launch Direct Friend Rematch on selected State & Format
  const handleLaunchFriendRematch = (
    friend: FriendRecord,
    stateName: string,
    format: MatchFormat
  ) => {
    setCommunityTab(null);
    const stRec = getStateRecord(stateName);
    const startDist =
      stRec.stateName === profile.stateName
        ? profile.districtName
        : stRec.capital ?? stRec.districts[0];
    const map = generateStateDistrictBattleMap(
      stRec.stateName,
      startDist,
      format,
      matchDurationMode
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
    const rivalSlots = getFactionsForFormat(format);
    const rivals = generateRegionalOpponents(
      stRec.regionId,
      profile.mmr,
      rivalSlots,
      [profile.displayName, friend.displayName],
      profile,
      format,
      stRec.stateName
    );
    if (rivals.length > 0) {
      const targetIdx = format === 'TEAM_2V2' && rivals.length > 1 ? 1 : 0;
      const friendHex = PLAYER_COLOR_PALETTES[friend.colorKey]?.baseHex ?? '#DC2626';
      const friendDark = PLAYER_COLOR_PALETTES[friend.colorKey]?.darkHex ?? '#991B1B';
      rivals[targetIdx] = {
        ...rivals[targetIdx],
        displayName: friend.displayName,
        stateName: friend.stateName,
        districtName: friend.districtName,
        regionId: friend.regionId,
        avatarInitials: computeInitials(friend.displayName),
        avatarBg: friendHex,
        colorKey: friend.colorKey,
        districtSymbol: friend.districtSymbol,
        customDistrictEmoji: friend.customDistrictEmoji,
        bulletSymbol: friend.bulletSymbol,
        bulletColorHex: friendDark,
        mmr: friend.mmr,
        stars: friend.stars,
      };
    }
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  // Launch Campaign Level (100% offline-instant)
  const handlePlayCampaign = (levelNum = selectedLevel) => {
    const map = CAMPAIGN_MAPS.find((m) => m.levelNumber === levelNum) ?? CAMPAIGN_MAPS[0];
    const rivalFactions = Array.from(
      new Set(
        map.nodes
          .map((n) => n.ownerId)
          .filter((o): o is FactionId => o !== 'neutral' && o !== 'player')
      )
    );
    const rivals = generateRegionalOpponents(
      profile.regionId,
      profile.mmr,
      rivalFactions,
      [profile.displayName],
      profile,
      'ARENA_4P'
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  /**
   * Free Fire-style Staggered Match Lobby (10s initial wait -> 10s-60s one-by-one joins,
   * with immediate "Start Immediately" button & Solo / 1v1 / 4P / 2v2 format switcher)
   */
  const startStaggeredLobby = useCallback(
    (
      config: {
        mode: 'STATE_BATTLE' | 'MAP';
        stateName: string;
        districtName: string;
        baseMap: MapDefinition;
      },
      fmt: MatchFormat
    ) => {
      clearMatchmakingTimers();
      indianAudio.unlockAndStartMusic();

      lobbyConfigRef.current = config;
      setMatchFormat(fmt);

      const stRec = getStateRecord(config.stateName);
      const effectiveMap =
        config.mode === 'STATE_BATTLE'
          ? generateStateDistrictBattleMap(
              stRec.stateName,
              config.districtName,
              fmt,
              matchDurationMode
            )
          : config.baseMap;

      const selfParticipant = buildSelfParticipant(profile, 'player');
      const rivalSlots =
        config.mode === 'STATE_BATTLE'
          ? getFactionsForFormat(fmt)
          : fmt === 'SOLO'
            ? []
            : fmt === 'DUEL_1V1'
              ? (['rival_1'] as FactionId[])
              : (['rival_1', 'rival_2', 'rival_3'] as FactionId[]);

      const fallbackRivals = generateRegionalOpponents(
        stRec.regionId,
        profile.mmr,
        rivalSlots,
        [profile.displayName],
        profile,
        fmt,
        stRec.stateName
      );
      const fullParticipants = [selfParticipant, ...fallbackRivals];
      pendingLobbyLaunchRef.current = {
        map: effectiveMap,
        participants: fullParticipants,
      };

      if (matchDurationMode === 'INSTANT_PLAY') {
        launchBattleWithMap(effectiveMap, fullParticipants, 'player', false);
        return;
      }

      setLobbyPlaceLabel(localizePlaceLabel(config.districtName, stRec.stateName, profile.language));
      setMatchingParticipants([selfParticipant]);
      setMatchReady(false);
      setLobbyElapsedSec(0);
      setView('MATCHMAKING');

      // 1-second lobby clock
      lobbyIntervalRef.current = window.setInterval(() => {
        setLobbyElapsedSec((prev) => Math.min(60, prev + 1));
      }, 1000);

      const canUseOnlineQueue =
        wsConnected &&
        !profile.lowDataMode &&
        config.mode === 'MAP' &&
        config.baseMap.id === PVP_ARENA_MAP.id &&
        fmt === 'ARENA_4P';

      if (canUseOnlineQueue) {
        multiplayerClient.joinRegionalQueue(profile.regionId);
      }

      if (fallbackRivals.length === 0) {
        // Solo mode: quick prep then launch
        const tSolo = window.setTimeout(() => {
          setMatchReady(true);
          const tGo = window.setTimeout(() => {
            clearMatchmakingTimers();
            launchBattleWithMap(effectiveMap, fullParticipants, 'player', false);
            setMatchReady(false);
          }, 700);
          matchmakingTimersRef.current.push(tGo);
        }, 1800);
        matchmakingTimersRef.current.push(tSolo);
        return;
      }

      // First 10 seconds: nobody joins yet (0s-10s).
      // Between 10s and 60s: players join one-by-one realistically!
      const joinScheduleMs =
        fallbackRivals.length === 1
          ? [12500]
          : [12000, 26500, 42000];

      fallbackRivals.forEach((rival, idx) => {
        const delayMs = joinScheduleMs[idx] ?? 12000 + idx * 14000;
        const tJoin = window.setTimeout(() => {
          setMatchingParticipants((prev) => {
            if (prev.some((p) => p.factionId === rival.factionId)) return prev;
            return [...prev, rival];
          });

          if (idx === fallbackRivals.length - 1) {
            setMatchReady(true);
            const tLaunch = window.setTimeout(() => {
              clearMatchmakingTimers();
              launchBattleWithMap(effectiveMap, fullParticipants, 'player', false);
              setMatchReady(false);
            }, 900);
            matchmakingTimersRef.current.push(tLaunch);
          }
        }, delayMs);
        matchmakingTimersRef.current.push(tJoin);
      });
    },
    [clearMatchmakingTimers, launchBattleWithMap, profile, wsConnected]
  );

  const handleStartRegionalArena = (targetMap: MapDefinition = PVP_ARENA_MAP) => {
    startStaggeredLobby(
      {
        mode: 'MAP',
        stateName: profile.stateName,
        districtName: profile.districtName,
        baseMap: targetMap,
      },
      matchFormat
    );
  };

  const handleLobbyStartNow = () => {
    const pending = pendingLobbyLaunchRef.current;
    if (!pending) return;
    clearMatchmakingTimers();
    multiplayerClient.cancelRegionalQueue();
    setMatchingParticipants(pending.participants);
    setMatchReady(true);
    const tGo = window.setTimeout(() => {
      launchBattleWithMap(pending.map, pending.participants, 'player', false);
      setMatchReady(false);
    }, 350);
    matchmakingTimersRef.current.push(tGo);
  };

  const handleBattleComplete = useCallback(
    (res: { won: boolean; captured: number; eliminated: number; durationSec: number }) => {
      if (!battleState) return;
      const map = battleState.map;
      const festiveMult = profile.activeFestival !== 'NONE' ? 1.5 : 1.0;
      const baseCoins = res.won ? Math.round(map.rewardCoins * festiveMult) : 45;
      const silverEarned = res.won ? 90 : 35;
      const techEarned = res.won ? 6 : 2;
      const seasonEarned = res.won ? 110 : 25;
      const starsDelta = res.won
        ? map.mode === 'PVP_ARENA'
          ? 18
          : 12
        : map.mode === 'PVP_ARENA'
          ? -4
          : 0;

      const isCampaignNext =
        map.mode === 'CAMPAIGN' && map.levelNumber < CAMPAIGN_MAPS.length;

      let resultSubtitle: string | undefined;
      let nextBtnLabel: string | undefined;
      let nextTarget: string | undefined;
      let newlyReclaimedState: string | null = null;
      let indiaCompletionBonus = 0;

      if (map.mode === 'STATE_BATTLE' && map.stateName) {
        const wonState = map.stateName;
        const locWon = localizeStateName(wonState, profile.language);

        if (res.won) {
          const isSeasonIndia = matchDurationMode === 'SEASON_INDIA';

          if (!isSeasonIndia) {
            // Quick State / 5-Min Blitz / Instant Play finish cleanly upon conquering this chosen State!
            resultSubtitle = map.timeLimitSec
              ? `${locWon} · 5-Min Blitz Victory!`
              : `${locWon} Conquered!`;
            nextBtnLabel = t(profile.language, 'playAgain');
            nextTarget = wonState;
          } else {
            const updatedConquered = profile.conqueredStates.includes(wonState)
              ? profile.conqueredStates
              : [...profile.conqueredStates, wonState];
            let updatedContested = profile.contestedStates.filter((s) => s !== wonState);

            // Living All-India Challenge in Season mode: rivals can counter-attack a conquered border state!
            if (
              updatedConquered.length >= 2 &&
              updatedConquered.length < ALL_INDIAN_STATES_AND_UTS.length &&
              Math.random() < 0.45
            ) {
              const candidates = updatedConquered.filter(
                (s) => s !== wonState && !updatedContested.includes(s)
              );
              if (candidates.length > 0) {
                newlyReclaimedState = candidates[Math.floor(Math.random() * candidates.length)];
                updatedContested = [...updatedContested, newlyReclaimedState];
                setCounterAttackBanner(newlyReclaimedState);
              } else {
                setCounterAttackBanner(null);
              }
            } else {
              setCounterAttackBanner(null);
            }

            if (
              updatedConquered.length >= ALL_INDIAN_STATES_AND_UTS.length &&
              updatedContested.length === 0
            ) {
              indiaCompletionBonus = 1200;
              resultSubtitle = t(profile.language, 'fullIndiaVictory');
              nextBtnLabel = t(profile.language, 'playAgain');
              nextTarget = wonState;
            } else {
              nextTarget = getNextNeighborState(wonState, updatedConquered, updatedContested);
              const locNext = localizeStateName(nextTarget, profile.language);
              if (updatedContested.length > 0 && nextTarget === updatedContested[0]) {
                resultSubtitle = `${locWon} · ${t(profile.language, 'counterAttackAlert')}: ${locNext}`;
                nextBtnLabel = `${t(profile.language, 'reclaimState')}: ${locNext}`;
              } else {
                resultSubtitle = `${locWon} (${updatedConquered.length}/36) → ${locNext}`;
                nextBtnLabel = `${t(profile.language, 'nextNeighborState')}: ${locNext}`;
              }
            }
            setTargetBattleState(nextTarget);
          }
        } else {
          nextTarget = wonState;
          nextBtnLabel = t(profile.language, 'playAgain');
        }
      }

      setBattleResult({
        ...res,
        coinsEarned: baseCoins + indiaCompletionBonus,
        silverEarned,
        techEarned,
        starsEarned: starsDelta + (indiaCompletionBonus > 0 ? 150 : 0),
        hasNextLevel: isCampaignNext,
        subtitle: resultSubtitle,
        nextButtonLabel: nextBtnLabel,
        nextTargetState: nextTarget,
      });

      setProfile((prev) => {
        const nextLevelUnlocked =
          res.won && map.mode === 'CAMPAIGN'
            ? Math.min(CAMPAIGN_MAPS.length, Math.max(prev.levelUnlocked, map.levelNumber + 1))
            : prev.levelUnlocked;

        let nextConquered = prev.conqueredStates;
        let nextContested = prev.contestedStates;
        let nextIndiaWins = prev.totalIndiaWins;

        if (res.won && map.mode === 'STATE_BATTLE' && map.stateName) {
          const wonState = map.stateName;
          nextConquered = prev.conqueredStates.includes(wonState)
            ? prev.conqueredStates
            : [...prev.conqueredStates, wonState];
          nextContested = prev.contestedStates.filter((s) => s !== wonState);

          if (newlyReclaimedState && !nextContested.includes(newlyReclaimedState)) {
            nextContested = [...nextContested, newlyReclaimedState];
          }
          if (
            nextConquered.length >= ALL_INDIAN_STATES_AND_UTS.length &&
            nextContested.length === 0
          ) {
            nextIndiaWins += 1;
          }
        }

        const gainedNewState =
          res.won &&
          map.mode === 'STATE_BATTLE' &&
          map.stateName &&
          !prev.conqueredStates.includes(map.stateName);

        const xpEarned = (res.won ? 95 : 30) + (gainedNewState ? 45 : 0);
        const prevLevel = computePlayerLevel(prev.xp ?? 0).level;
        const nextXp = (prev.xp ?? 0) + xpEarned;
        const nextLevelInfo = computePlayerLevel(nextXp);

        const nextSeasonPts = (prev.seasonPoints ?? 0) + seasonEarned;
        const nextTier = computeRankTier(
          nextSeasonPts,
          nextConquered.length,
          nextContested.length
        );

        const nextCustomClans = prev.clanId
          ? (prev.customClans ?? []).map((c) =>
              c.id === prev.clanId
                ? {
                    ...c,
                    trophies: c.trophies + (res.won ? 45 : 10),
                    wins: c.wins + (res.won ? 1 : 0),
                  }
                : c
            )
          : prev.customClans ?? [];

        const updatedQuests = prev.quests.map((q) => {
          if (q.id === 'q_win' && res.won) return { ...q, currentCount: q.currentCount + 1 };
          if (q.id === 'q_capture') return { ...q, currentCount: q.currentCount + res.captured };
          if (q.id === 'q_units') return { ...q, currentCount: q.currentCount + res.eliminated };
          if (q.id === 'q_arena' && map.mode !== 'CAMPAIGN')
            return { ...q, currentCount: q.currentCount + 1 };
          return q;
        });

        const battleNotifs: NotificationItem[] = [];
        if (nextLevelInfo.level > prevLevel) {
          battleNotifs.push({
            id: `notif_lvl_${Date.now()}_${nextLevelInfo.level}`,
            kind: 'SYSTEM',
            title: `Level Up! Level ${nextLevelInfo.level}`,
            body: `You reached Commander Level ${nextLevelInfo.level}! Keep conquering across India.`,
            timestamp: Date.now(),
            read: false,
            symbolGlyph: '⭐',
            colorHex: '#7C3AED',
          });
        }
        if (newlyReclaimedState) {
          battleNotifs.push({
            id: `notif_reclaim_${Date.now()}`,
            kind: 'SYSTEM',
            title: `Border Counter-Attack: ${newlyReclaimedState}`,
            body: `Rivals reclaimed ${newlyReclaimedState}. Reclaim it to secure your All-India Conquest!`,
            timestamp: Date.now(),
            read: false,
            symbolGlyph: '⚠️',
            colorHex: '#DC2626',
          });
        }

        return {
          ...prev,
          xp: nextXp,
          playerLevel: nextLevelInfo.level,
          silverTickets: (prev.silverTickets ?? 0) + (res.won ? 1 : 0),
          goldTickets: (prev.goldTickets ?? 0) + (gainedNewState ? 1 : 0),
          levelUnlocked: nextLevelUnlocked,
          conqueredStates: nextConquered,
          contestedStates: nextContested,
          totalIndiaWins: nextIndiaWins,
          seasonPoints: nextSeasonPts,
          rankTier: nextTier.id,
          customClans: nextCustomClans,
          coins: prev.coins + baseCoins + indiaCompletionBonus,
          silverCoins: (prev.silverCoins ?? 0) + silverEarned,
          upgradeTokens: (prev.upgradeTokens ?? 0) + techEarned,
          stars: Math.max(0, prev.stars + starsDelta + (indiaCompletionBonus > 0 ? 150 : 0)),
          mmr: Math.max(800, prev.mmr + (res.won ? 24 : -10)),
          festivePoints: prev.festivePoints + (res.won ? 35 : 12),
          quests: updatedQuests,
          notifications:
            battleNotifs.length > 0
              ? [...battleNotifs, ...(prev.notifications ?? [])].slice(0, 40)
              : prev.notifications,
          stats: {
            matchesWon: prev.stats.matchesWon + (res.won ? 1 : 0),
            matchesPlayed: prev.stats.matchesPlayed + 1,
            basesCaptured: prev.stats.basesCaptured + res.captured,
            unitsEliminated: prev.stats.unitsEliminated + res.eliminated,
          },
        };
      });

      if (res.won && isCampaignNext) {
        setSelectedLevel(map.levelNumber + 1);
      }
    },
    [battleState, matchDurationMode, profile]
  );

  const toggleBooster = (key: keyof ActiveBoosterSelection, cost: number) => {
    setBoosters((prev) => {
      if (prev[key]) return { ...prev, [key]: false };
      const currentTotal =
        (prev.extraBase ? 150 : 0) +
        (prev.doubleProduction ? 100 : 0) +
        (prev.doubleSpeed ? 100 : 0);
      if (profile.coins < currentTotal + cost) return prev;
      return { ...prev, [key]: true };
    });
  };

  const lang = profile.language;
  const activeCampaignMap =
    CAMPAIGN_MAPS.find((m) => m.levelNumber === selectedLevel) ?? CAMPAIGN_MAPS[0];
  const claimableQuestCount = profile.quests.filter(
    (q) => !q.claimed && q.currentCount >= q.targetCount
  ).length;
  const activeFestivalMeta =
    FESTIVE_EVENTS_META.find((f) => f.id === profile.activeFestival) ?? FESTIVE_EVENTS_META[0];
  const activeCustomFestival = profile.activeCustomFestivalId
    ? (profile.customFestivals ?? []).find((cf) => cf.id === profile.activeCustomFestivalId) ?? null
    : null;
  const activeFestivalGlyph = activeCustomFestival?.glyph ?? activeFestivalMeta.glyph;
  const activeFestivalLabel = activeCustomFestival?.name ?? t(lang, activeFestivalMeta.nameKey);
  const districtGlyph = getDistrictSymbolGlyph(
    profile.districtSymbol,
    profile.customDistrictEmoji
  );
  const bulletGlyph = getBulletSymbolGlyph(
    profile.bulletSymbol,
    profile.customBulletEmoji
  );
  const bulletCatLabel =
    BULLET_CATEGORIES.find((c) => c.id === profile.bulletCategory)?.label ?? 'Missiles';

  const localizedOrigin = localizePlaceLabel(
    profile.districtName,
    profile.stateName,
    lang
  );
  const localizedTargetState = localizeStateName(targetBattleState, lang);
  const conqueredCount = profile.conqueredStates.length;
  const contestedFirst = profile.contestedStates[0] ?? counterAttackBanner;
  const suggestedNeighbor = getNextNeighborState(
    profile.stateName,
    profile.conqueredStates,
    profile.contestedStates
  );
  const currentRankTier = computeRankTier(
    profile.seasonPoints ?? 0,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );
  const currentLevelInfo = computePlayerLevel(profile.xp ?? 0);
  const durationLabel = t(
    lang,
    matchDurationMode === 'BLITZ_5M'
      ? 'matchBlitz5m'
      : matchDurationMode === 'INSTANT_PLAY'
        ? 'matchInstant'
        : matchDurationMode === 'SEASON_INDIA'
          ? 'matchSeasonIndia'
          : 'matchQuickState'
  );

  // Reusable handlers for PlayerProfileModal actions
  const ensureFriendFromInspected = (pl: InspectedPlayerSummary, prev: PlayerProfile): { nextFriends: FriendRecord[]; friendId: string } => {
    const existing = prev.friends ?? [];
    const found = existing.find((f) => f.displayName.toLowerCase() === pl.displayName.toLowerCase());
    if (found) return { nextFriends: existing, friendId: found.id };
    const st = getStateRecord(pl.stateName || prev.stateName);
    const nf: FriendRecord = {
      id: `fr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      displayName: pl.displayName,
      stateName: st.stateName,
      districtName: pl.districtName || st.capital,
      regionId: st.regionId,
      districtSymbol: pl.districtSymbol ?? 'STAR',
      colorKey: pl.colorKey ?? 'PEACOCK_BLUE',
      bulletSymbol: 'MISSILE_ROCKET',
      mmr: pl.mmr ?? 1080,
      stars: pl.stars ?? 34,
      unreadCount: 0,
      messages: [
        {
          id: `m_prof_${Date.now()}`,
          sender: 'FRIEND',
          text: `Namaste from ${pl.districtName || st.capital}, ${st.stateName}!`,
          timestamp: Date.now(),
        },
      ],
    };
    return { nextFriends: [nf, ...existing], friendId: nf.id };
  };

  const handleResetGame = () => {
    clearMatchmakingTimers();
    multiplayerClient.leaveRoom();
    multiplayerClient.cancelRegionalQueue();
    const fresh = createInitialProfile();
    setProfile((prev) => ({
      ...fresh,
      displayName: prev.displayName,
      stateName: prev.stateName,
      districtName: prev.districtName,
      regionId: prev.regionId,
      language: prev.language,
      playerColorKey: prev.playerColorKey,
      districtSymbol: prev.districtSymbol,
      customDistrictEmoji: prev.customDistrictEmoji,
      bulletCategory: prev.bulletCategory,
      bulletSymbol: prev.bulletSymbol,
      customBulletEmoji: prev.customBulletEmoji,
      bulletColorHex: prev.bulletColorHex,
      darkMode: prev.darkMode,
      musicEnabled: prev.musicEnabled,
      sfxEnabled: prev.sfxEnabled,
      musicTheme: prev.musicTheme,
      lowDataMode: prev.lowDataMode,
      notifications: [
        {
          id: `notif_reset_${Date.now()}`,
          kind: 'SYSTEM',
          title: 'Game Progress Reset',
          body: 'Fresh campaign started! Conquer from your home district to unite all 36 states.',
          timestamp: Date.now(),
          read: false,
          symbolGlyph: '🔄',
          colorHex: '#2563EB',
        },
      ],
    }));
    setSelectedLevel(1);
    setTargetBattleState(profile.stateName);
    setCounterAttackBanner(null);
    setActiveModal(null);
    setCommunityTab(null);
    setNotifDrawerOpen(false);
    setBattleState(null);
    setBattleResult(null);
    setView('HUB');
  };

  const handleDeleteProfile = () => {
    clearMatchmakingTimers();
    multiplayerClient.leaveRoom();
    multiplayerClient.cancelRegionalQueue();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    const fresh = createInitialProfile();
    setProfile(fresh);
    setSelectedLevel(1);
    setTargetBattleState(fresh.stateName);
    setCounterAttackBanner(null);
    setActiveModal(null);
    setCommunityTab(null);
    setNotifDrawerOpen(false);
    setFriendLobbyOpen(false);
    setInspectedPlayer(null);
    setBattleState(null);
    setBattleResult(null);
    setView('ONBOARDING');
  };

  // =========================================================================
  // 1. FIRST-TIME ONBOARDING (State > District / Random + Symbols & Units)
  // =========================================================================
  if (view === 'ONBOARDING') {
    return (
      <div className="min-h-screen bg-[#EEF1F5] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Preview: Partitioned India Visual */}
          <div className="lg:col-span-5 bg-[#E6ECF2] p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-3xl font-extrabold font-display tracking-tight text-slate-900">
                  {t(lang, 'appTitle')}
                </h1>
                <p className="text-sm text-slate-600 mt-1">{t(lang, 'tagline')}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, darkMode: !p.darkMode }))}
                  aria-label={t(lang, 'darkMode')}
                  className="w-9 h-9 rounded-xl bg-white/90 border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-white cursor-pointer"
                >
                  {profile.darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    indianAudio.unlockAndStartMusic();
                    setTargetBattleState(profile.stateName);
                    setView('HUB');
                  }}
                  className="px-2.5 py-2 rounded-xl bg-white/90 border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 hover:bg-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t(lang, 'back')}</span>
                </button>
              </div>
            </div>
            <div className="h-64 sm:h-80">
              <IndiaHubMap
                profile={profile}
                selectedLevel={1}
                onSelectLevel={() => {}}
              />
            </div>
            <div className="p-3.5 rounded-2xl bg-white/85 border border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {districtGlyph} {localizedOrigin}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {bulletGlyph} {bulletCatLabel} · {t(lang, 'offlineReady')}
                </div>
              </div>
              <span
                className="w-5 h-5 rounded-full border-2 border-white shadow-xs shrink-0"
                style={{
                  backgroundColor: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
                }}
              />
            </div>
          </div>

          {/* Right Setup Form */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="space-y-4">
              {/* Language + Player Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    {t(lang, 'yourName')}
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={profile.displayName}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, displayName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                    <Globe className="w-3.5 h-3.5 text-orange-600" />
                    <span>{t(lang, 'language')}</span>
                  </label>
                  <select
                    value={profile.language}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        language: e.target.value as PlayerProfile['language'],
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeLabel} ({l.englishLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Full State/District/Random + Symbol/Color/Bullet Studio */}
              <CustomizationStudio
                profile={profile}
                onUpdateProfile={setProfile}
                compact
              />
            </div>

            <button
              onClick={() => {
                indianAudio.unlockAndStartMusic();
                setTargetBattleState(profile.stateName);
                setView('HUB');
              }}
              className="w-full py-4 rounded-2xl btn-tactile-green text-white font-extrabold font-display text-lg tracking-wide cursor-pointer shrink-0"
            >
              {t(lang, 'enterGame')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. ACTIVE BATTLE VIEW
  // =========================================================================
  if (view === 'BATTLE' && battleState) {
    return (
      <div className="w-screen h-screen overflow-hidden bg-[#E9EDF2]">
        <BattleCanvas
          key={battleKey}
          initialState={battleState}
          profile={profile}
          onToggleAudio={() =>
            setProfile((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
          }
          onChangeForeignAidMode={(mode) =>
            setProfile((prev) => ({ ...prev, foreignAidTargetMode: mode }))
          }
          onRequestExit={() => setExitConfirmOpen(true)}
          onBattleComplete={handleBattleComplete}
        />

        {exitConfirmOpen && (
          <ExitConfirmModal
            profile={profile}
            onStay={() => setExitConfirmOpen(false)}
            onLeave={() => {
              multiplayerClient.leaveRoom();
              setExitConfirmOpen(false);
              setView('HUB');
            }}
          />
        )}

        {battleResult && (
          <BattleResultModal
            profile={profile}
            result={battleResult}
            participants={battleState.participants}
            friendNames={(profile.friends ?? []).map((f) => f.displayName)}
            onInspectParticipant={(rv) =>
              setInspectedPlayer({
                id: rv.id,
                displayName: rv.displayName,
                stateName: rv.stateName,
                districtName: rv.districtName,
                districtSymbol: rv.districtSymbol,
                colorKey: rv.colorKey,
                colorHex: rv.avatarBg,
                mmr: rv.mmr,
                stars: rv.stars,
              })
            }
            onAddFriend={(rv) => {
              setProfile((prev) => {
                const existing = prev.friends ?? [];
                if (existing.some((f) => f.displayName === rv.displayName)) return prev;
                const newFriend: FriendRecord = {
                  id: `fr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
                  displayName: rv.displayName,
                  stateName: rv.stateName,
                  districtName: rv.districtName,
                  regionId: rv.regionId,
                  districtSymbol: rv.districtSymbol,
                  customDistrictEmoji: rv.customDistrictEmoji,
                  colorKey: rv.colorKey,
                  bulletSymbol: rv.bulletSymbol,
                  mmr: rv.mmr,
                  stars: rv.stars,
                  unreadCount: 1,
                  messages: [
                    {
                      id: `m_add_${Date.now()}`,
                      sender: 'FRIEND',
                      text: `Great battle in ${localizeStateName(battleState.map.stateName ?? rv.stateName, prev.language)}! Let us play again soon.`,
                      timestamp: Date.now(),
                    },
                  ],
                };
                return { ...prev, friends: [newFriend, ...existing] };
              });
            }}
            onShareToWall={() => {
              const post: SocialPost = {
                id: `post_win_${Date.now().toString(36)}`,
                authorName: profile.displayName || 'Commander',
                authorPlace: localizePlaceLabel(profile.districtName, profile.stateName, lang),
                stateName: profile.stateName,
                districtName: profile.districtName,
                authorSymbolGlyph: districtGlyph,
                authorColorHex: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
                badgeLabel: `${currentRankTier.label} · Lv.${currentLevelInfo.level}`,
                content: battleResult.won
                  ? `Won in ${battleState.map.fallbackName} (${battleResult.captured} districts captured in ${battleResult.durationSec}s)!`
                  : `Fought hard in ${battleState.map.fallbackName} (${battleResult.captured} districts captured)! Ready for rematch!`,
                likes: 1,
                likedBySelf: true,
                likedByNames: [profile.displayName || 'You'],
                reactions: { fire: 0, clap: 0 },
                reshares: 0,
                comments: [],
                giftReceivedCount: 0,
                createdAt: Date.now(),
              };
              setProfile((prev) => ({
                ...prev,
                socialPosts: [post, ...(prev.socialPosts ?? [])].slice(0, 40),
              }));
            }}
            bonusClaimed={bonusClaimed}
            onClaimBonus={() => {
              if (bonusClaimed) return;
              setBonusClaimed(true);
              setProfile((prev) => ({ ...prev, coins: prev.coins + battleResult.coinsEarned }));
            }}
            onNextOrReplay={() => {
              if (battleState.map.mode === 'STATE_BATTLE') {
                handlePlayStateBattle(
                  battleResult.nextTargetState ?? battleState.map.stateName
                );
              } else if (battleState.map.mode === 'CAMPAIGN') {
                const nextLvl =
                  battleResult.won && battleResult.hasNextLevel
                    ? battleState.map.levelNumber + 1
                    : battleState.map.levelNumber;
                handlePlayCampaign(nextLvl);
              } else {
                handleStartRegionalArena(battleState.map);
              }
            }}
            onBackToMap={() => {
              multiplayerClient.leaveRoom();
              setBattleResult(null);
              setView('HUB');
            }}
          />
        )}

        <PlayerProfileModal
          player={inspectedPlayer}
          profile={profile}
          onClose={() => setInspectedPlayer(null)}
          onAddFriend={(pl) => {
            setProfile((prev) => ({
              ...prev,
              friends: ensureFriendFromInspected(pl, prev).nextFriends,
            }));
          }}
          onOpenChat={(pl) => {
            let targetFid = '';
            setProfile((prev) => {
              const res = ensureFriendFromInspected(pl, prev);
              targetFid = res.friendId;
              return { ...prev, friends: res.nextFriends };
            });
            setPreferredChatFriendId(targetFid);
            setView('HUB');
            setCommunityTab('FRIENDS');
          }}
          onSendGift={(pl, kind) => {
            const cost = kind === 'GOLD' ? 50 : kind === 'SILVER' ? 100 : 5;
            const retAmt = kind === 'GOLD' ? 30 : kind === 'SILVER' ? 60 : 4;
            const retCurrency = kind === 'GOLD' ? 'GOLD' : kind === 'TECH' ? 'TECH' : 'SILVER';
            setProfile((prev) => {
              const ensured = ensureFriendFromInspected(pl, prev);
              const delayedEvent: ScheduledIncomingEvent = {
                id: `evt_pgift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                kind: 'GIFT_RETURN',
                deliverAt: Date.now() + generateHumanLikeDelayMs(),
                friendId: ensured.friendId,
                friendName: pl.displayName,
                text: `Thank you for the gift! Sending back +${retAmt} ${retCurrency}!`,
                giftNote: `+${retAmt} ${retCurrency}`,
                rewardCurrency: retCurrency,
                rewardAmount: retAmt,
              };
              return {
                ...prev,
                coins: kind === 'GOLD' ? Math.max(0, prev.coins - cost) : prev.coins,
                silverCoins:
                  kind === 'SILVER'
                    ? Math.max(0, (prev.silverCoins ?? 0) - cost)
                    : prev.silverCoins,
                upgradeTokens:
                  kind === 'TECH'
                    ? Math.max(0, (prev.upgradeTokens ?? 0) - cost)
                    : prev.upgradeTokens,
                gems: kind === 'GEMS' ? Math.max(0, prev.gems - cost) : prev.gems,
                friends: ensured.nextFriends.map((f) =>
                  f.id === ensured.friendId
                    ? {
                        ...f,
                        messages: pruneExpiredChatMessages([
                          ...f.messages,
                          {
                            id: `gift_prof_${Date.now()}`,
                            sender: 'SELF',
                            text: `Sent you a gift: ${cost} ${kind}!`,
                            actionKind: 'GIFT',
                            actionPayload: { currency: kind, amount: cost },
                            giftNote: `${cost} ${kind}`,
                            timestamp: Date.now(),
                          },
                        ]),
                      }
                    : f
                ),
                scheduledEvents: [...(prev.scheduledEvents ?? []), delayedEvent],
              };
            });
          }}
          onInviteMatch={(pl, fmt) => {
            const st = getStateRecord(pl.stateName || profile.stateName);
            const friendRec = ensureFriendFromInspected(pl, profile).nextFriends[0];
            handleLaunchFriendRematch(friendRec, st.stateName, fmt);
          }}
          onToggleBlock={(name) => {
            setProfile((prev) => {
              const cur = prev.blockedPlayerNames ?? [];
              const has = cur.includes(name);
              return {
                ...prev,
                blockedPlayerNames: has ? cur.filter((x) => x !== name) : [...cur, name],
              };
            });
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN HUB
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#EEF1F5] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-6 shrink-0">
        {/* Zone 1: Brand */}
        <div className="text-xl font-extrabold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          {t(lang, 'appTitle')}
        </div>

        {/* Zone 2: Clean Single-Line Nav Actions */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <button
            onClick={() => setActiveModal('UPGRADES')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'upgrades')}
          </button>
          <button
            onClick={() => setActiveModal('SQUAD')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'squad')}
          </button>
          <button
            onClick={() => setCommunityTab('CLANS')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'clans')}
          </button>
          <button
            onClick={() => setCommunityTab('LEADERBOARD')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'leaderboard')}
          </button>
          <button
            onClick={() => setCommunityTab('MARKET')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'marketplace')}
          </button>
        </nav>

        {/* Zone 3: Resources, Rank, Notifications, Dark Mode & Settings Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2.5 text-sm font-bold tabular-nums text-slate-800">
            <span className="flex items-center gap-1" title={t(lang, 'goldCoins')}>
              <Coins className="w-4 h-4 text-amber-500" />
              {profile.coins}
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-slate-600" title={t(lang, 'silverCoins')}>
              {profile.silverCoins ?? 0} Ag
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span
              className="text-xs font-extrabold text-slate-700 whitespace-nowrap"
              title="Season Rank Tier"
            >
              {currentRankTier.glyph} {currentRankTier.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setNotifDrawerOpen(true)}
            aria-label={t(lang, 'notifications')}
            title={t(lang, 'notifications')}
            className="relative w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-xs">
                {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setProfile((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
            aria-label={t(lang, 'darkMode')}
            title={t(lang, 'darkMode')}
            className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            {profile.darkMode ? (
              <Sun className="w-5 h-5 text-amber-500" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>

          <button
            onClick={() => setActiveModal('SETTINGS')}
            aria-label={t(lang, 'settings')}
            className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left / Center Dominant Anchor: Interactive Map of India */}
        <section className="lg:col-span-7 xl:col-span-8 bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 flex flex-col justify-between min-h-[440px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
                {activeCampaignMap.fallbackName}
              </h1>
              <div className="text-xs sm:text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                <span>
                  {t(lang, 'level')} {activeCampaignMap.levelNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeCampaignMap.regionLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-700 tabular-nums">
                  +{activeCampaignMap.rewardCoins} coins
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setProfile((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
                }
                aria-label="Toggle music"
                className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-700 transition cursor-pointer"
              >
                {profile.musicEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
              </button>
              <button
                onClick={() => setActiveModal('FESTIVE')}
                className="px-3.5 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold flex items-center gap-1.5 hover:bg-orange-100 transition whitespace-nowrap cursor-pointer"
              >
                <span aria-hidden="true">{activeFestivalGlyph}</span>
                <span>{activeFestivalLabel}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center my-2">
            <IndiaHubMap
              profile={profile}
              selectedLevel={selectedLevel}
              onSelectLevel={setSelectedLevel}
              onSelectState={(st) => setTargetBattleState(st)}
              targetStateName={targetBattleState}
            />
          </div>

          {/* Campaign Level Stepper Bar */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 overflow-x-auto">
            {CAMPAIGN_MAPS.map((m) => {
              const unlocked = m.levelNumber <= profile.levelUnlocked;
              const selected = m.levelNumber === selectedLevel;
              return (
                <button
                  key={m.id}
                  disabled={!unlocked}
                  onClick={() => setSelectedLevel(m.levelNumber)}
                  className={`flex-1 min-w-[78px] py-2 px-3 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    selected
                      ? 'bg-slate-900 text-white'
                      : unlocked
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer'
                        : 'bg-slate-50 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {t(lang, 'level')} {m.levelNumber}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Command Column */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4">
          {/* Player Identity, Level & District / Bullet Summary (Clickable -> Profile Page) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setInspectedPlayer({
                  id: 'self_profile',
                  displayName: profile.displayName || 'Player',
                  stateName: profile.stateName,
                  districtName: profile.districtName,
                  symbolGlyph: districtGlyph,
                  colorKey: profile.playerColorKey,
                  colorHex: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
                  level: currentLevelInfo.level,
                  mmr: profile.mmr,
                  stars: profile.stars,
                  conqueredCount: profile.conqueredStates.length,
                  isSelf: true,
                })
              }
              className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-2xl font-bold shrink-0 border-2 border-white shadow-xs group-hover:scale-105 transition"
                style={{
                  backgroundColor: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
                }}
              >
                {districtGlyph}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-extrabold text-slate-900 group-hover:text-blue-700 truncate">
                    {profile.displayName}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold shrink-0">
                    Lv.{currentLevelInfo.level}
                  </span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate font-medium">{localizedOrigin}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {bulletGlyph} {bulletCatLabel} · {profile.mmr} MMR · {currentLevelInfo.currentXp} XP
                </div>
              </div>
            </button>
            <button
              onClick={() => setActiveModal('SETTINGS')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit
            </button>
          </div>

          {/* All-India Conquest Progress & Border Re-capture Alert */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{t(lang, 'allIndiaConquest')}</span>
              </div>
              <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                {conqueredCount} / 36 {t(lang, 'statesConquered')}
                {profile.totalIndiaWins > 0 ? ` · 🏆 ${profile.totalIndiaWins}` : ''}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(3, Math.round((conqueredCount / 36) * 100))}%`,
                }}
              />
            </div>

            {contestedFirst ? (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                <div className="min-w-0 flex items-center gap-1.5 text-xs font-bold text-red-800">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="truncate">
                    {t(lang, 'counterAttackAlert')}: {localizeStateName(contestedFirst, lang)}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setTargetBattleState(contestedFirst);
                    handlePlayStateBattle(contestedFirst);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(lang, 'reclaimState')}
                </button>
              </div>
            ) : (
              conqueredCount > 0 &&
              conqueredCount < 36 &&
              suggestedNeighbor !== targetBattleState && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 truncate">
                    {t(lang, 'nextNeighborState')}:{' '}
                    <strong className="text-slate-900">
                      {localizeStateName(suggestedNeighbor, lang)}
                    </strong>
                  </span>
                  <button
                    onClick={() => setTargetBattleState(suggestedNeighbor)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Select
                  </button>
                </div>
              )
            )}
          </div>

          {/* Primary Play Card + Target State + Duration Mode + Match Format */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            {/* Target Battle State Selector */}
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-600 whitespace-nowrap">
                {t(lang, 'chooseState')}:
              </label>
              <select
                value={targetBattleState}
                onChange={(e) => setTargetBattleState(e.target.value)}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              >
                {ALL_INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s.stateName} value={s.stateName}>
                    {localizeStateName(s.stateName, lang)} ({s.districts.length})
                  </option>
                ))}
              </select>
            </div>

            {/* Game Length / Season Mode Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'STATE_CONQUEST' as MatchDurationMode, key: 'matchQuickState' },
                  { id: 'BLITZ_5M' as MatchDurationMode, key: 'matchBlitz5m' },
                  { id: 'INSTANT_PLAY' as MatchDurationMode, key: 'matchInstant' },
                  { id: 'SEASON_INDIA' as MatchDurationMode, key: 'matchSeasonIndia' },
                ]
              ).map((dm) => {
                const active = matchDurationMode === dm.id;
                return (
                  <button
                    key={dm.id}
                    type="button"
                    onClick={() => setMatchDurationMode(dm.id)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold border transition truncate cursor-pointer ${
                      active
                        ? 'bg-orange-600 text-white border-orange-600'
                        : 'bg-orange-50/50 text-orange-900 border-orange-200 hover:bg-orange-100/70'
                    }`}
                  >
                    {t(lang, dm.key)}
                  </button>
                );
              })}
            </div>

            {/* Match Format Strip (Solo / 1v1 / 4P / 2v2) */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'SOLO' as MatchFormat, key: 'matchModeSolo' },
                  { id: 'DUEL_1V1' as MatchFormat, key: 'matchModeDuel' },
                  { id: 'ARENA_4P' as MatchFormat, key: 'matchMode4P' },
                  { id: 'TEAM_2V2' as MatchFormat, key: 'matchMode2v2' },
                ]
              ).map((m) => {
                const active = matchFormat === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMatchFormat(m.id)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold border transition truncate cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {t(lang, m.key)}
                  </button>
                );
              })}
            </div>

            {/* Boosters */}
            <div>
              <div className="text-xs font-bold text-slate-500 mb-2">
                {t(lang, 'boosters')}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'extraBase' as const, label: t(lang, 'extraBase'), cost: 150, Icon: Shield },
                    { key: 'doubleProduction' as const, label: t(lang, 'prodBoost'), cost: 100, Icon: ArrowUpCircle },
                    { key: 'doubleSpeed' as const, label: t(lang, 'speedBoost'), cost: 100, Icon: Zap },
                  ]
                ).map(({ key, label, cost, Icon }) => {
                  const active = boosters[key];
                  return (
                    <button
                      key={key}
                      onClick={() => toggleBooster(key, cost)}
                      className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-1 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
                      <div className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                        {label}
                      </div>
                      <div className="text-[11px] font-semibold text-amber-700 tabular-nums mt-0.5">
                        {cost}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dominant Primary CTA: Play Target State District Battle */}
            <button
              onClick={() => handlePlayStateBattle(targetBattleState)}
              className="w-full py-3.5 px-5 rounded-2xl btn-tactile-green text-white font-extrabold font-display text-lg tracking-wide flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>Conquer {localizedTargetState}</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-100 mt-0.5">
                {durationLabel} ·{' '}
                {t(
                  lang,
                  matchFormat === 'SOLO'
                    ? 'matchModeSolo'
                    : matchFormat === 'DUEL_1V1'
                      ? 'matchModeDuel'
                      : matchFormat === 'TEAM_2V2'
                        ? 'matchMode2v2'
                        : 'matchMode4P'
                )}
              </span>
            </button>

            {/* Secondary Campaign Button */}
            <button
              onClick={() => handlePlayCampaign(selectedLevel)}
              className="w-full py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>
                {t(lang, 'playCampaign')} · {t(lang, 'level')} {selectedLevel}
              </span>
            </button>

            {/* Match Lobby (Staggered Lobby) & Play with Friends Row */}
            <div className="grid grid-cols-2 gap-3 pt-0.5">
              <button
                onClick={() =>
                  startStaggeredLobby(
                    {
                      mode: 'STATE_BATTLE',
                      stateName: targetBattleState,
                      districtName:
                        targetBattleState === profile.stateName
                          ? profile.districtName
                          : getStateRecord(targetBattleState).capital,
                      baseMap: PVP_ARENA_MAP,
                    },
                    matchFormat
                  )
                }
                className="py-3 px-3 rounded-xl btn-tactile-blue text-white font-bold text-sm flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <Swords className="w-5 h-5" />
                <span className="whitespace-nowrap">{t(lang, 'pvpArena')}</span>
              </button>

              <button
                onClick={() => {
                  setRoomError(null);
                  setFriendLobbyOpen(true);
                }}
                className="py-3 px-3 rounded-xl btn-tactile-saffron text-white font-bold text-sm flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <Users className="w-5 h-5" />
                <span className="whitespace-nowrap">{t(lang, 'playWithFriends')}</span>
              </button>
            </div>
          </div>

          {/* Community & Rewards Quick Grid (Wheel, Friends, Social Wall, Quests) */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setCommunityTab('WHEEL')}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {t(lang, 'luckyWheel')}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Daily Spin & Tickets</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCommunityTab('FRIENDS')}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <MessageSquare className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {t(lang, 'friendsChat')}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {(profile.friends ?? []).length} Friends · Gifts
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCommunityTab('SOCIAL')}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <Flame className="w-5 h-5 text-orange-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {t(lang, 'socialWall')}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Posts & Likes</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('QUESTS')}
              className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <ClipboardList className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {t(lang, 'quests')}
                  {claimableQuestCount > 0 ? ` (${claimableQuestCount})` : ''}
                </div>
                <div className="text-[11px] text-slate-500 truncate">Season Rewards</div>
              </div>
            </button>
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden sticky bottom-0 bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-5 gap-1">
        {[
          { label: t(lang, 'upgrades'), Icon: ArrowUpCircle, onClick: () => setActiveModal('UPGRADES') },
          { label: t(lang, 'clans'), Icon: Shield, onClick: () => setCommunityTab('CLANS') },
          { label: t(lang, 'luckyWheel'), Icon: Sparkles, onClick: () => setCommunityTab('WHEEL') },
          { label: t(lang, 'friendsChat'), Icon: MessageSquare, onClick: () => setCommunityTab('FRIENDS') },
          { label: t(lang, 'marketplace'), Icon: ShoppingBag, onClick: () => setCommunityTab('MARKET') },
        ].map(({ label, Icon, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-slate-600 hover:bg-slate-50"
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-bold truncate max-w-full">{label}</span>
          </button>
        ))}
      </nav>

      {/* Modals & Overlays */}
      <MetaPanels
        activeModal={activeModal}
        profile={profile}
        onClose={() => setActiveModal(null)}
        onUpdateProfile={(updater) => setProfile(updater)}
        onPlayFestiveArena={() => handleStartRegionalArena(FESTIVE_EVENT_MAP)}
        onResetGame={handleResetGame}
        onDeleteProfile={handleDeleteProfile}
      />

      <NotificationDrawer
        open={notifDrawerOpen}
        profile={profile}
        onClose={() => setNotifDrawerOpen(false)}
        onMarkAllRead={() =>
          setProfile((prev) => ({
            ...prev,
            notifications: (prev.notifications ?? []).map((n) => ({ ...n, read: true })),
          }))
        }
        onClearAll={() =>
          setProfile((prev) => ({
            ...prev,
            notifications: [],
          }))
        }
        onSelectNotification={(item) => {
          setProfile((prev) => ({
            ...prev,
            notifications: (prev.notifications ?? []).map((n) =>
              n.id === item.id ? { ...n, read: true } : n
            ),
          }));
          setNotifDrawerOpen(false);
          if ((item.kind === 'CHAT' || item.kind === 'GIFT') && item.friendId) {
            setPreferredChatFriendId(item.friendId);
            setCommunityTab('FRIENDS');
          } else if (item.kind === 'CLAN') {
            setCommunityTab('CLANS');
          }
        }}
      />

      <CommunityPanels
        activeTab={communityTab}
        profile={profile}
        preferredFriendId={preferredChatFriendId}
        onSelectTab={setCommunityTab}
        onClose={() => setCommunityTab(null)}
        onUpdateProfile={(updater) => setProfile(updater)}
        onLaunchClanWar={handleLaunchClanWar}
        onLaunchFriendRematch={handleLaunchFriendRematch}
        onInspectPlayer={(pl) => setInspectedPlayer(pl)}
      />

      <PlayerProfileModal
        player={inspectedPlayer}
        profile={profile}
        onClose={() => setInspectedPlayer(null)}
        onAddFriend={(pl) => {
          setProfile((prev) => ({
            ...prev,
            friends: ensureFriendFromInspected(pl, prev).nextFriends,
          }));
        }}
        onOpenChat={(pl) => {
          let targetFid = '';
          setProfile((prev) => {
            const res = ensureFriendFromInspected(pl, prev);
            targetFid = res.friendId;
            return { ...prev, friends: res.nextFriends };
          });
          setPreferredChatFriendId(targetFid);
          setCommunityTab('FRIENDS');
        }}
        onSendGift={(pl, kind) => {
          const cost = kind === 'GOLD' ? 50 : kind === 'SILVER' ? 100 : 5;
          const retAmt = kind === 'GOLD' ? 30 : kind === 'SILVER' ? 60 : 4;
          const retCurrency = kind === 'GOLD' ? 'GOLD' : kind === 'TECH' ? 'TECH' : 'SILVER';
          setProfile((prev) => {
            const ensured = ensureFriendFromInspected(pl, prev);
            const delayedEvent: ScheduledIncomingEvent = {
              id: `evt_hgift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              kind: 'GIFT_RETURN',
              deliverAt: Date.now() + generateHumanLikeDelayMs(),
              friendId: ensured.friendId,
              friendName: pl.displayName,
              text: `Thank you for the gift! Sending back +${retAmt} ${retCurrency}!`,
              giftNote: `+${retAmt} ${retCurrency}`,
              rewardCurrency: retCurrency,
              rewardAmount: retAmt,
            };
            return {
              ...prev,
              coins: kind === 'GOLD' ? Math.max(0, prev.coins - cost) : prev.coins,
              silverCoins:
                kind === 'SILVER'
                  ? Math.max(0, (prev.silverCoins ?? 0) - cost)
                  : prev.silverCoins,
              upgradeTokens:
                kind === 'TECH'
                  ? Math.max(0, (prev.upgradeTokens ?? 0) - cost)
                  : prev.upgradeTokens,
              gems: kind === 'GEMS' ? Math.max(0, prev.gems - cost) : prev.gems,
              friends: ensured.nextFriends.map((f) =>
                f.id === ensured.friendId
                  ? {
                      ...f,
                      messages: pruneExpiredChatMessages([
                        ...f.messages,
                        {
                          id: `gift_h_${Date.now()}`,
                          sender: 'SELF',
                          text: `Sent you a gift: ${cost} ${kind}!`,
                          actionKind: 'GIFT',
                          actionPayload: { currency: kind, amount: cost },
                          giftNote: `${cost} ${kind}`,
                          timestamp: Date.now(),
                        },
                      ]),
                    }
                  : f
              ),
              scheduledEvents: [...(prev.scheduledEvents ?? []), delayedEvent],
            };
          });
        }}
        onInviteMatch={(pl, fmt) => {
          const st = getStateRecord(pl.stateName || profile.stateName);
          const ensured = ensureFriendFromInspected(pl, profile);
          const fr =
            ensured.nextFriends.find((f) => f.id === ensured.friendId) ?? ensured.nextFriends[0];
          handleLaunchFriendRematch(fr, st.stateName, fmt);
        }}
        onInviteClan={(pl) => {
          if (!profile.clanId) return;
          setProfile((prev) => {
            const ensured = ensureFriendFromInspected(pl, prev);
            return {
              ...prev,
              friends: ensured.nextFriends.map((f) =>
                f.id === ensured.friendId
                  ? {
                      ...f,
                      messages: pruneExpiredChatMessages([
                        ...f.messages,
                        {
                          id: `inv_prof_${Date.now()}`,
                          sender: 'SELF',
                          text: 'Sent you a Clan Invite!',
                          actionKind: 'CLAN_INVITE',
                          actionPayload: { clanId: prev.clanId ?? undefined },
                          timestamp: Date.now(),
                        },
                      ]),
                    }
                  : f
              ),
            };
          });
        }}
        onToggleBlock={(name) => {
          setProfile((prev) => {
            const cur = prev.blockedPlayerNames ?? [];
            const has = cur.includes(name);
            return {
              ...prev,
              blockedPlayerNames: has ? cur.filter((x) => x !== name) : [...cur, name],
            };
          });
        }}
      />

      {friendLobbyOpen && (
        <FriendLobbyOverlay
          profile={profile}
          room={friendRoom}
          myClientId={multiplayerClient.getClientId()}
          errorMsg={roomError}
          isConnected={wsConnected && !profile.lowDataMode}
          onCreateRoom={() => multiplayerClient.createRoom(PVP_ARENA_MAP.id)}
          onJoinRoom={(code) => multiplayerClient.joinRoom(code)}
          onSelectMap={(mapId) => multiplayerClient.setRoomMap(mapId)}
          onStartMatch={() => multiplayerClient.startRoomMatch()}
          onStartInstantLocalFriends={(mapId) => {
            setFriendLobbyOpen(false);
            handleStartRegionalArena(getMapById(mapId));
          }}
          onClose={() => {
            if (friendRoom) {
              multiplayerClient.leaveRoom();
              setFriendRoom(null);
            }
            setFriendLobbyOpen(false);
          }}
        />
      )}

      {view === 'MATCHMAKING' && (
        <RegionalMatchmakingOverlay
          profile={profile}
          participants={matchingParticipants}
          readyToLaunch={matchReady}
          matchFormat={matchFormat}
          lobbyElapsedSec={lobbyElapsedSec}
          targetPlaceLabel={lobbyPlaceLabel}
          selectedStateName={lobbyConfigRef.current?.stateName ?? targetBattleState}
          availableStates={ALL_INDIAN_STATES_AND_UTS.map((s) => s.stateName)}
          durationModeLabel={durationLabel}
          onChangeTargetState={(st) => {
            setTargetBattleState(st);
            const rec = getStateRecord(st);
            startStaggeredLobby(
              {
                mode: 'STATE_BATTLE',
                stateName: rec.stateName,
                districtName:
                  rec.stateName === profile.stateName ? profile.districtName : rec.capital,
                baseMap: PVP_ARENA_MAP,
              },
              matchFormat
            );
          }}
          onChangeFormat={(fmt) => {
            if (lobbyConfigRef.current) {
              startStaggeredLobby(lobbyConfigRef.current, fmt);
            }
          }}
          onStartNow={handleLobbyStartNow}
          onCancel={() => {
            clearMatchmakingTimers();
            multiplayerClient.cancelRegionalQueue();
            setView('HUB');
          }}
        />
      )}
    </div>
  );
}
