import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  ClipboardList,
  Coins,
  Flame,
  Globe,
  MapPin,
  Settings,
  Shield,
  Sparkles,
  Star,
  Swords,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BattleCanvas } from './components/BattleCanvas';
import { CustomizationStudio } from './components/CustomizationStudio';
import { IndiaHubMap } from './components/IndiaHubMap';
import { MetaModalTab, MetaPanels } from './components/MetaPanels';
import {
  BattleResultModal,
  ExitConfirmModal,
  FriendLobbyOverlay,
  RegionalMatchmakingOverlay,
} from './components/MultiplayerOverlays';
import { SUPPORTED_LANGUAGES, t } from './data/i18n';
import {
  generateStateDistrictBattleMap,
  getDistrictsForState,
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
  createInitialProfile,
  FESTIVE_EVENTS_META,
  generateRegionalOpponents,
  getBulletSymbolGlyph,
  getDistrictSymbolGlyph,
  PLAYER_COLOR_PALETTES,
} from './data/indianProfiles';
import { BattleSimulationState, createBattleState } from './engine/gameEngine';
import { indianAudio } from './engine/indianAudio';
import { MatchStartedEvent, multiplayerClient } from './services/multiplayerClient';
import {
  ActiveBoosterSelection,
  AppView,
  FactionId,
  FriendRoomState,
  MapDefinition,
  MatchParticipant,
  PlayerColorKey,
  PlayerProfile,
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
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'IN';
}

function buildSelfParticipant(profile: PlayerProfile, factionId: FactionId = 'player'): MatchParticipant {
  const baseHex = PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex;
  const bulletColorHex =
    profile.bulletColorHex === 'MATCH_DISTRICT'
      ? PLAYER_COLOR_PALETTES[profile.playerColorKey].darkHex
      : profile.bulletColorHex;

  return {
    id: 'local_self',
    factionId,
    displayName: profile.displayName || 'Player',
    stateName: profile.stateName,
    districtName: profile.districtName,
    regionId: profile.regionId,
    avatarInitials: computeInitials(profile.displayName || 'IN'),
    avatarBg: baseHex,
    districtSymbol: profile.districtSymbol,
    bulletSymbol: profile.bulletSymbol,
    bulletColorHex,
    mmr: profile.mmr,
    stars: profile.stars,
    equippedAbility: profile.equippedAbility,
    _isAutonomous: false,
  };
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
  const [activeModal, setActiveModal] = useState<MetaModalTab>(null);
  const [friendLobbyOpen, setFriendLobbyOpen] = useState(false);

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
    starsEarned: number;
    hasNextLevel: boolean;
  } | null>(null);
  const [bonusClaimed, setBonusClaimed] = useState(false);

  // Matchmaking & Friend Room state
  const [matchingParticipants, setMatchingParticipants] = useState<MatchParticipant[]>([]);
  const [matchReady, setMatchReady] = useState(false);
  const [friendRoom, setFriendRoom] = useState<FriendRoomState | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  const matchmakingTimersRef = useRef<number[]>([]);

  // Persist profile offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  // Configure synthesized Indian audio whenever settings change
  useEffect(() => {
    indianAudio.configure(profile.musicEnabled, profile.sfxEnabled, profile.musicTheme);
  }, [profile.musicEnabled, profile.sfxEnabled, profile.musicTheme]);

  const clearMatchmakingTimers = useCallback(() => {
    for (const id of matchmakingTimersRef.current) clearTimeout(id);
    matchmakingTimersRef.current = [];
  }, []);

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
        return {
          id: h.clientId,
          factionId: h.factionId,
          displayName: h.displayName,
          stateName: h.stateName,
          regionId: h.regionId,
          avatarInitials: computeInitials(h.displayName),
          avatarBg: '#2563EB',
          districtSymbol: 'STAR',
          bulletSymbol: 'DART',
          bulletColorHex: '#1D4ED8',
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
        humanParticipants.map((h) => h.displayName)
      );

      const allParticipants = [...humanParticipants, ...backfill];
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

  // Launch Selected State > District Battle (100% offline-instant)
  const handlePlayStateBattle = () => {
    const map = generateStateDistrictBattleMap(profile.stateName, profile.districtName);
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
      [profile.displayName]
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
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
      [profile.displayName]
    );
    const selfParticipant = buildSelfParticipant(profile, 'player');
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  // Start Regional 4-Player PvP Arena (Works 100% offline or online)
  const handleStartRegionalArena = (targetMap: MapDefinition = PVP_ARENA_MAP) => {
    clearMatchmakingTimers();
    indianAudio.unlockAndStartMusic();

    const selfParticipant = buildSelfParticipant(profile, 'player');
    setMatchingParticipants([selfParticipant]);
    setMatchReady(false);
    setView('MATCHMAKING');

    const canUseOnlineQueue =
      wsConnected &&
      !profile.lowDataMode &&
      targetMap.id === PVP_ARENA_MAP.id;

    const joinedOnlineQueue = canUseOnlineQueue
      ? multiplayerClient.joinRegionalQueue(profile.regionId)
      : false;

    const fallbackRivals = generateRegionalOpponents(
      profile.regionId,
      profile.mmr,
      ['rival_1', 'rival_2', 'rival_3'],
      [profile.displayName]
    );

    const t1 = window.setTimeout(() => {
      setMatchingParticipants((prev) =>
        prev.length < 2 ? [selfParticipant, fallbackRivals[0]] : prev
      );
    }, 500);

    const t2 = window.setTimeout(() => {
      setMatchingParticipants((prev) =>
        prev.length < 3 ? [selfParticipant, fallbackRivals[0], fallbackRivals[1]] : prev
      );
    }, 1050);

    const t3 = window.setTimeout(() => {
      if (!joinedOnlineQueue) {
        const full = [selfParticipant, ...fallbackRivals];
        setMatchingParticipants(full);
        setMatchReady(true);
        const tLaunch = window.setTimeout(() => {
          launchBattleWithMap(targetMap, full, 'player', false);
          setMatchReady(false);
        }, 700);
        matchmakingTimersRef.current.push(tLaunch);
      }
    }, 1600);

    const tSafety = window.setTimeout(() => {
      if (joinedOnlineQueue) {
        multiplayerClient.cancelRegionalQueue();
        const full = [selfParticipant, ...fallbackRivals];
        setMatchingParticipants(full);
        setMatchReady(true);
        const tLaunch = window.setTimeout(() => {
          launchBattleWithMap(targetMap, full, 'player', false);
          setMatchReady(false);
        }, 650);
        matchmakingTimersRef.current.push(tLaunch);
      }
    }, 3600);

    matchmakingTimersRef.current.push(t1, t2, t3, tSafety);
  };

  const handleBattleComplete = useCallback(
    (res: { won: boolean; captured: number; eliminated: number; durationSec: number }) => {
      if (!battleState) return;
      const map = battleState.map;
      const festiveMult = profile.activeFestival !== 'NONE' ? 1.5 : 1.0;
      const baseCoins = res.won ? Math.round(map.rewardCoins * festiveMult) : 45;
      const starsDelta = res.won
        ? map.mode === 'PVP_ARENA'
          ? 18
          : 10
        : map.mode === 'PVP_ARENA'
          ? -4
          : 0;

      const isCampaignNext =
        map.mode === 'CAMPAIGN' && map.levelNumber < CAMPAIGN_MAPS.length;

      setBattleResult({
        ...res,
        coinsEarned: baseCoins,
        starsEarned: starsDelta,
        hasNextLevel: isCampaignNext,
      });

      setProfile((prev) => {
        const nextLevelUnlocked =
          res.won && map.mode === 'CAMPAIGN'
            ? Math.min(CAMPAIGN_MAPS.length, Math.max(prev.levelUnlocked, map.levelNumber + 1))
            : prev.levelUnlocked;

        const updatedQuests = prev.quests.map((q) => {
          if (q.id === 'q_win' && res.won) return { ...q, currentCount: q.currentCount + 1 };
          if (q.id === 'q_capture') return { ...q, currentCount: q.currentCount + res.captured };
          if (q.id === 'q_units') return { ...q, currentCount: q.currentCount + res.eliminated };
          if (q.id === 'q_arena' && map.mode !== 'CAMPAIGN')
            return { ...q, currentCount: q.currentCount + 1 };
          return q;
        });

        return {
          ...prev,
          levelUnlocked: nextLevelUnlocked,
          coins: prev.coins + baseCoins,
          stars: Math.max(0, prev.stars + starsDelta),
          mmr: Math.max(800, prev.mmr + (res.won ? 24 : -10)),
          festivePoints: prev.festivePoints + (res.won ? 35 : 12),
          quests: updatedQuests,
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
    [battleState, profile.activeFestival]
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
  const districtGlyph = getDistrictSymbolGlyph(profile.districtSymbol);
  const bulletGlyph = getBulletSymbolGlyph(profile.bulletSymbol);
  const bulletCatLabel =
    BULLET_CATEGORIES.find((c) => c.id === profile.bulletCategory)?.label ?? 'Bullets';

  // =========================================================================
  // 1. FIRST-TIME ONBOARDING (State > District / Random + Symbols & Units)
  // =========================================================================
  if (view === 'ONBOARDING') {
    return (
      <div className="min-h-screen bg-[#EEF1F5] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Preview: Partitioned India Visual */}
          <div className="lg:col-span-5 bg-[#E6ECF2] p-6 flex flex-col justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-slate-900">
                {t(lang, 'appTitle')}
              </h1>
              <p className="text-sm text-slate-600 mt-1">{t(lang, 'tagline')}</p>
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
                  {districtGlyph} {profile.districtName}, {profile.stateName}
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
            bonusClaimed={bonusClaimed}
            onClaimBonus={() => {
              if (bonusClaimed) return;
              setBonusClaimed(true);
              setProfile((prev) => ({ ...prev, coins: prev.coins + battleResult.coinsEarned }));
            }}
            onNextOrReplay={() => {
              if (battleState.map.mode === 'STATE_BATTLE') {
                handlePlayStateBattle();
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
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN HUB
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#EEF1F5] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-8 shrink-0">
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
            onClick={() => setActiveModal('FESTIVE')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'festiveEvents')}
          </button>
          <button
            onClick={() => setActiveModal('QUESTS')}
            className="hover:text-slate-900 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'quests')}
            {claimableQuestCount > 0 ? ` (${claimableQuestCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Resources & Settings Trigger */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-3 text-sm font-bold tabular-nums text-slate-800">
            <span className="flex items-center gap-1">
              <Coins className="w-4 h-4 text-amber-500" />
              {profile.coins}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-blue-500 text-blue-500" />
              {profile.stars}
            </span>
          </div>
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
                <span aria-hidden="true">{activeFestivalMeta.glyph}</span>
                <span>{t(lang, activeFestivalMeta.nameKey)}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center my-2">
            <IndiaHubMap
              profile={profile}
              selectedLevel={selectedLevel}
              onSelectLevel={setSelectedLevel}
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
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
          {/* Player Identity & District / Bullet Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-xl font-bold shrink-0 border-2 border-white shadow-xs"
                style={{
                  backgroundColor: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
                }}
              >
                {districtGlyph}
              </div>
              <div className="min-w-0">
                <div className="text-base font-extrabold text-slate-900 truncate">
                  {profile.displayName}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">
                    {profile.districtName}, {profile.stateName}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {bulletGlyph} {bulletCatLabel} · {profile.mmr} MMR
                </div>
              </div>
            </div>
            <button
              onClick={() => setActiveModal('SETTINGS')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit
            </button>
          </div>

          {/* Primary Play Card + Pre-Match Boosters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            {/* Boosters */}
            <div>
              <div className="text-xs font-bold text-slate-500 mb-2.5">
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
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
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

            {/* Dominant Primary CTA: Play Selected State District Battle */}
            <button
              onClick={handlePlayStateBattle}
              className="w-full py-3.5 px-5 rounded-2xl btn-tactile-green text-white font-extrabold font-display text-lg tracking-wide flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>Conquer {profile.stateName}</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-100 mt-0.5">
                Start in {profile.districtName} · Offline Ready
              </span>
            </button>

            {/* Secondary Campaign Button */}
            <button
              onClick={() => handlePlayCampaign(selectedLevel)}
              className="w-full py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>
                {t(lang, 'playCampaign')} · {t(lang, 'level')} {selectedLevel}
              </span>
            </button>

            {/* Regional Arena & Play with Friends Row */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => handleStartRegionalArena(PVP_ARENA_MAP)}
                className="py-3.5 px-3 rounded-xl btn-tactile-blue text-white font-bold text-sm flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <Swords className="w-5 h-5" />
                <span className="whitespace-nowrap">{t(lang, 'pvpArena')}</span>
              </button>

              <button
                onClick={() => {
                  setRoomError(null);
                  setFriendLobbyOpen(true);
                }}
                className="py-3.5 px-3 rounded-xl btn-tactile-saffron text-white font-bold text-sm flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <Users className="w-5 h-5" />
                <span className="whitespace-nowrap">{t(lang, 'playWithFriends')}</span>
              </button>
            </div>
          </div>

          {/* Inclusive Festive Event Spotlight */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="truncate">{t(lang, activeFestivalMeta.nameKey)}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {profile.festivePoints} / 200 Utsav pts · {t(lang, 'offlineReady')}
              </p>
            </div>
            <button
              onClick={() => handleStartRegionalArena(FESTIVE_EVENT_MAP)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'festivalPlay')}
            </button>
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden sticky bottom-0 bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1">
        {[
          { tab: 'UPGRADES' as MetaModalTab, label: t(lang, 'upgrades'), Icon: ArrowUpCircle },
          { tab: 'SQUAD' as MetaModalTab, label: t(lang, 'squad'), Icon: Shield },
          { tab: 'FESTIVE' as MetaModalTab, label: t(lang, 'festiveEvents'), Icon: Flame },
          { tab: 'QUESTS' as MetaModalTab, label: t(lang, 'quests'), Icon: ClipboardList },
        ].map(({ tab, label, Icon }) => (
          <button
            key={tab}
            onClick={() => setActiveModal(tab)}
            className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-slate-600 hover:bg-slate-50"
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11px] font-bold truncate max-w-full">{label}</span>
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
