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
  CAMPAIGN_MAPS,
  FESTIVE_EVENT_MAP,
  getMapById,
  PVP_ARENA_MAP,
} from './data/indianMaps';
import {
  createInitialProfile,
  generateRegionalOpponents,
  INDIAN_STATES,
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
  PlayerProfile,
} from './types/game';

const STORAGE_KEY = 'rajya_io_profile_v1';

function loadSavedProfile(): { profile: PlayerProfile; isFirstTime: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        profile: { ...createInitialProfile(), ...parsed },
        isFirstTime: false,
      };
    }
  } catch {
    // Fallback to initial profile
  }
  return { profile: createInitialProfile(), isFirstTime: true };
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

  // Clear pending matchmaking timers helper
  const clearMatchmakingTimers = useCallback(() => {
    for (const id of matchmakingTimersRef.current) clearTimeout(id);
    matchmakingTimersRef.current = [];
  }, []);

  // Build unified participants list (live human friends/regional matches + seamless same-region backfill)
  const launchBattleWithMap = useCallback(
    (
      map: MapDefinition,
      participants: MatchParticipant[],
      localFactionId: FactionId,
      isOnlineMultiplayer: boolean
    ) => {
      indianAudio.unlockAndStartMusic();

      // Deduct chosen booster coins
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
        boosters: profile.coins >= boosterCost ? boosters : { extraBase: false, doubleProduction: false, doubleSpeed: false },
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

  // Handle server match start (Friends Room or Live Regional Queue)
  const handleServerMatchStarted = useCallback(
    (payload: MatchStartedEvent) => {
      clearMatchmakingTimers();
      const map = getMapById(payload.mapId);
      const myId = multiplayerClient.getClientId();
      const me = payload.humans.find((h) => h.clientId === myId);
      const localFactionId: FactionId = me?.factionId ?? 'player';

      const humanParticipants: MatchParticipant[] = payload.humans.map((h) => ({
        id: h.clientId,
        factionId: h.factionId,
        displayName: h.displayName,
        stateName: h.stateName,
        regionId: h.regionId,
        avatarInitials: h.displayName.slice(0, 2).toUpperCase(),
        avatarBg: '#2563EB',
        mmr: h.mmr,
        stars: h.stars,
        equippedAbility: h.equippedAbility,
        _isAutonomous: false,
      }));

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
      }, 950);
      matchmakingTimersRef.current.push(tId);
    },
    [clearMatchmakingTimers, launchBattleWithMap, profile.mmr, profile.regionId]
  );

  // Connect WebSocket client (respects Low-Data / Offline Mode gracefully)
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

  // Launch Campaign Level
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
    const selfParticipant: MatchParticipant = {
      id: 'local_self',
      factionId: 'player',
      displayName: profile.displayName,
      stateName: profile.stateName,
      regionId: profile.regionId,
      avatarInitials: profile.displayName.slice(0, 2).toUpperCase(),
      avatarBg: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
      mmr: profile.mmr,
      stars: profile.stars,
      equippedAbility: profile.equippedAbility,
      _isAutonomous: false,
    };
    launchBattleWithMap(map, [selfParticipant, ...rivals], 'player', false);
  };

  // Start Regional 4-Player PvP Arena (Same-Region Priority + Seamless Offline Fallback)
  const handleStartRegionalArena = (targetMap: MapDefinition = PVP_ARENA_MAP) => {
    clearMatchmakingTimers();
    indianAudio.unlockAndStartMusic();

    const selfParticipant: MatchParticipant = {
      id: 'local_self',
      factionId: 'player',
      displayName: profile.displayName,
      stateName: profile.stateName,
      regionId: profile.regionId,
      avatarInitials: profile.displayName.slice(0, 2).toUpperCase(),
      avatarBg: PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex,
      mmr: profile.mmr,
      stars: profile.stars,
      equippedAbility: profile.equippedAbility,
      _isAutonomous: false,
    };

    setMatchingParticipants([selfParticipant]);
    setMatchReady(false);
    setView('MATCHMAKING');

    // Attempt live same-region server matchmaking if connected & standard arena
    const joinedOnlineQueue =
      targetMap.id === PVP_ARENA_MAP.id &&
      !profile.lowDataMode &&
      multiplayerClient.joinRegionalQueue(profile.regionId);

    // Progressive regional player reveal (also guarantees instant smooth fallback offline/rural)
    const fallbackRivals = generateRegionalOpponents(
      profile.regionId,
      profile.mmr,
      ['rival_1', 'rival_2', 'rival_3'],
      [profile.displayName]
    );

    const t1 = window.setTimeout(() => {
      setMatchingParticipants((prev) => (prev.length < 2 ? [selfParticipant, fallbackRivals[0]] : prev));
    }, 650);

    const t2 = window.setTimeout(() => {
      setMatchingParticipants((prev) =>
        prev.length < 3 ? [selfParticipant, fallbackRivals[0], fallbackRivals[1]] : prev
      );
    }, 1450);

    const t3 = window.setTimeout(() => {
      if (!joinedOnlineQueue) {
        const full = [selfParticipant, ...fallbackRivals];
        setMatchingParticipants(full);
        setMatchReady(true);
        const tLaunch = window.setTimeout(() => {
          launchBattleWithMap(targetMap, full, 'player', false);
          setMatchReady(false);
        }, 850);
        matchmakingTimersRef.current.push(tLaunch);
      }
    }, 2250);

    // Hard safety fallback in case rural network drops while in online queue
    const tSafety = window.setTimeout(() => {
      multiplayerClient.cancelRegionalQueue();
      const full = [selfParticipant, ...fallbackRivals];
      setMatchingParticipants(full);
      setMatchReady(true);
      const tLaunch = window.setTimeout(() => {
        launchBattleWithMap(targetMap, full, 'player', false);
        setMatchReady(false);
      }, 650);
      matchmakingTimersRef.current.push(tLaunch);
    }, 4100);

    matchmakingTimersRef.current.push(t1, t2, t3, tSafety);
  };

  const handleBattleComplete = useCallback(
    (res: { won: boolean; captured: number; eliminated: number; durationSec: number }) => {
      if (!battleState) return;
      const map = battleState.map;
      const festiveMult = profile.activeFestival === 'DIWALI' ? 1.5 : 1.0;
      const baseCoins = res.won ? Math.round(map.rewardCoins * festiveMult) : 45;
      const starsDelta = res.won ? (map.mode === 'PVP_ARENA' ? 18 : 10) : map.mode === 'PVP_ARENA' ? -4 : 0;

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

  // =========================================================================
  // 1. FIRST-TIME ONBOARDING SCREEN (Language + Indian State + Army Color)
  // =========================================================================
  if (view === 'ONBOARDING') {
    return (
      <div className="min-h-screen bg-[#EEF1F5] flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Preview: Partitioned India Visual */}
          <div className="lg:col-span-5 bg-[#E6ECF2] p-6 flex flex-col justify-between">
            <div>
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-slate-900">
                {t(lang, 'appTitle')}
              </h1>
              <p className="text-sm text-slate-600 mt-1">{t(lang, 'tagline')}</p>
            </div>
            <div className="h-64 sm:h-72 my-2">
              <IndiaHubMap
                profile={profile}
                selectedLevel={1}
                onSelectLevel={() => {}}
              />
            </div>
            <div className="text-xs font-medium text-slate-600">
              {t(lang, 'offlineReady')}
            </div>
          </div>

          {/* Right Setup Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              {/* Language Choice */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-2">
                  <Globe className="w-4 h-4 text-orange-600" />
                  <span>{t(lang, 'language')}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => setProfile((p) => ({ ...p, language: l.code }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
                        profile.language === l.code
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {l.nativeLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Commander Callsign + Indian State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    {t(lang, 'yourName')}
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={profile.displayName}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, displayName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    {t(lang, 'chooseRegion')}
                  </label>
                  <select
                    value={profile.stateName}
                    onChange={(e) => {
                      const st = INDIAN_STATES.find((s) => s.stateName === e.target.value);
                      if (!st) return;
                      setProfile((p) => ({
                        ...p,
                        stateName: st.stateName,
                        regionId: st.regionId,
                      }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st.stateName} value={st.stateName}>
                        {st.stateName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Choose Army Color */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  {t(lang, 'chooseColor')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(
                    Object.keys(PLAYER_COLOR_PALETTES) as Array<PlayerProfile['playerColorKey']>
                  ).map((key) => {
                    const pal = PLAYER_COLOR_PALETTES[key];
                    const active = profile.playerColorKey === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setProfile((p) => ({ ...p, playerColorKey: key }))}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                          active
                            ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-full border-2 border-white shadow-xs"
                          style={{ backgroundColor: pal.baseHex }}
                        />
                        <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                          {pal.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                indianAudio.unlockAndStartMusic();
                setView('HUB');
              }}
              className="w-full py-4 rounded-2xl btn-tactile-green text-white font-extrabold font-display text-lg tracking-wide cursor-pointer"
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
              if (battleState.map.mode === 'CAMPAIGN') {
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
  // 3. MAIN HUB (Responsive Desktop Full Presence + Mobile Friendly)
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

      {/* Main Content Grid: Full 1440px Desktop Presence */}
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
                <Flame className="w-4 h-4" />
                <span>
                  {profile.activeFestival === 'DIWALI'
                    ? t(lang, 'diwaliName')
                    : profile.activeFestival === 'HOLI'
                      ? t(lang, 'holiName')
                      : t(lang, 'harvestName')}
                </span>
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

        {/* Right Command Column: Play Campaign, 4P Regional Arena, Play with Friends, Boosters */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
          {/* Commander Identity Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-base font-extrabold text-slate-900 truncate">
                {profile.displayName}
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>{profile.stateName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-slate-700">
                  {profile.mmr} MMR
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveModal('SETTINGS')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.nativeLabel}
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

            {/* Dominant Primary CTA: Play Campaign */}
            <button
              onClick={() => handlePlayCampaign(selectedLevel)}
              className="w-full py-4 px-6 rounded-2xl btn-tactile-green text-white font-extrabold font-display text-xl tracking-wide flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Swords className="w-6 h-6" />
              <span>
                {t(lang, 'playCampaign')} · {t(lang, 'level')} {selectedLevel}
              </span>
            </button>

            {/* Multiplayer & Regional Arena Row */}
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

          {/* Festive Event Quick Spotlight */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="truncate">
                  {profile.activeFestival === 'DIWALI'
                    ? t(lang, 'diwaliName')
                    : profile.activeFestival === 'HOLI'
                      ? t(lang, 'holiName')
                      : t(lang, 'harvestName')}
                </span>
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
