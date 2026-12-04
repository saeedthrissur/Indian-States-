import React from 'react';
import {
  Check,
  Coins,
  Flame,
  Gift,
  Globe,
  Music,
  Plane,
  Shield,
  Sparkles,
  Star,
  Sword,
  Volume2,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, t } from '../data/i18n';
import {
  INDIAN_GENERALS,
  INDIAN_STATES,
  PLAYER_COLOR_PALETTES,
} from '../data/indianProfiles';
import {
  ActiveAbilityType,
  FestiveEventId,
  MusicTheme,
  PlayerProfile,
} from '../types/game';

export type MetaModalTab =
  | null
  | 'UPGRADES'
  | 'SQUAD'
  | 'FESTIVE'
  | 'QUESTS'
  | 'SETTINGS';

interface MetaPanelsProps {
  activeModal: MetaModalTab;
  profile: PlayerProfile;
  onClose: () => void;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onPlayFestiveArena: () => void;
}

export const MetaPanels: React.FC<MetaPanelsProps> = ({
  activeModal,
  profile,
  onClose,
  onUpdateProfile,
  onPlayFestiveArena,
}) => {
  if (!activeModal) return null;
  const lang = profile.language;

  const garrisonCost = 50 + (profile.permanentUpgrades.garrisonLevel - 1) * 45;
  const prodCost = 60 + (profile.permanentUpgrades.productionLevel - 1) * 55;
  const capCost = 55 + (profile.permanentUpgrades.capacityLevel - 1) * 50;

  const buyUpgrade = (key: 'garrisonLevel' | 'productionLevel' | 'capacityLevel', cost: number) => {
    if (profile.coins < cost) return;
    onUpdateProfile((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      permanentUpgrades: {
        ...prev.permanentUpgrades,
        [key]: prev.permanentUpgrades[key] + 1,
      },
    }));
  };

  const handleGeneralAction = (generalId: string, cost: number) => {
    const unlocked = profile.unlockedGeneralIds.includes(generalId);
    if (unlocked) {
      onUpdateProfile((prev) => ({ ...prev, equippedGeneralId: generalId }));
      return;
    }
    if (profile.coins < cost) return;
    onUpdateProfile((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedGeneralIds: [...prev.unlockedGeneralIds, generalId],
      equippedGeneralId: generalId,
    }));
  };

  const handleClaimQuest = (questId: string) => {
    onUpdateProfile((prev) => {
      const target = prev.quests.find((q) => q.id === questId);
      if (!target || target.claimed || target.currentCount < target.targetCount) return prev;
      return {
        ...prev,
        coins: prev.coins + target.rewardCoins,
        stars: prev.stars + target.rewardStars,
        festivePoints: prev.festivePoints + 25,
        quests: prev.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
      };
    });
  };

  const handleClaimFestiveMilestone = (pointsReq: number, coinReward: number) => {
    if (
      profile.festivePoints < pointsReq ||
      profile.festiveClaimedMilestones.includes(pointsReq)
    ) {
      return;
    }
    onUpdateProfile((prev) => ({
      ...prev,
      coins: prev.coins + coinReward,
      gems: prev.gems + 15,
      festiveClaimedMilestones: [...prev.festiveClaimedMilestones, pointsReq],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl max-h-[86vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 font-display">
            {activeModal === 'UPGRADES' && t(lang, 'upgrades')}
            {activeModal === 'SQUAD' && t(lang, 'squad')}
            {activeModal === 'FESTIVE' && t(lang, 'festiveEvents')}
            {activeModal === 'QUESTS' && t(lang, 'quests')}
            {activeModal === 'SETTINGS' && t(lang, 'settings')}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-700 tabular-nums">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>{profile.coins}</span>
            </div>
            <button
              onClick={onClose}
              aria-label={t(lang, 'close')}
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* UPGRADES */}
          {activeModal === 'UPGRADES' && (
            <div className="space-y-4">
              {[
                {
                  key: 'garrisonLevel' as const,
                  title: t(lang, 'garrison'),
                  lvl: profile.permanentUpgrades.garrisonLevel,
                  value: `${12 + (profile.permanentUpgrades.garrisonLevel - 1) * 4} troops`,
                  next: '+4 starting troops per base',
                  cost: garrisonCost,
                },
                {
                  key: 'productionLevel' as const,
                  title: t(lang, 'production'),
                  lvl: profile.permanentUpgrades.productionLevel,
                  value: `${(1 + (profile.permanentUpgrades.productionLevel - 1) * 0.25).toFixed(2)}/sec`,
                  next: '+0.25 troops/sec generation',
                  cost: prodCost,
                },
                {
                  key: 'capacityLevel' as const,
                  title: t(lang, 'capacity'),
                  lvl: profile.permanentUpgrades.capacityLevel,
                  value: `${50 + (profile.permanentUpgrades.capacityLevel - 1) * 5} max`,
                  next: '+5 native garrison cap',
                  cost: capCost,
                },
              ].map((item) => {
                const canAfford = profile.coins >= item.cost;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span className="font-bold text-slate-900 text-base">{item.title}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Lv.{item.lvl}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700 tabular-nums">{item.value}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{item.next}</p>
                    </div>
                    <button
                      onClick={() => buyUpgrade(item.key, item.cost)}
                      disabled={!canAfford}
                      className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition ${
                        canAfford
                          ? 'btn-tactile-green text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="w-4 h-4" />
                      <span className="tabular-nums">{item.cost}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* SQUAD & COMMANDERS */}
          {activeModal === 'SQUAD' && (
            <div className="space-y-6">
              {/* Tactical Ability Picker */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Active Battlefield Ability</h3>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { id: 'AIRDROP', label: t(lang, 'airdrop'), desc: '+15 troops to bases', Icon: Plane },
                      { id: 'SPEED_SURGE', label: t(lang, 'speedSurge'), desc: '2x marching speed', Icon: Zap },
                      { id: 'SHIELD', label: t(lang, 'fortShield'), desc: 'Halves siege damage', Icon: Shield },
                    ] as Array<{ id: ActiveAbilityType; label: string; desc: string; Icon: React.FC<{ className?: string }> }>
                  ).map(({ id, label, desc, Icon }) => {
                    const active = profile.equippedAbility === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onUpdateProfile((p) => ({ ...p, equippedAbility: id }))}
                        className={`p-3 rounded-xl border text-left transition ${
                          active
                            ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className={`w-5 h-5 mb-2 ${active ? 'text-orange-600' : 'text-slate-600'}`} />
                        <div className="text-sm font-bold text-slate-900 truncate">{label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Indian Generals */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Regional Commanders</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INDIAN_GENERALS.map((gen) => {
                    const unlocked = profile.unlockedGeneralIds.includes(gen.id);
                    const equipped = profile.equippedGeneralId === gen.id;
                    const canAfford = profile.coins >= gen.unlockCostCoins;

                    return (
                      <div
                        key={gen.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-blue-50/60 border-blue-500'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">{gen.name}</span>
                            <span className="text-xs font-semibold text-slate-500">{gen.region}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{gen.title}</p>
                          <p className="text-xs font-semibold text-emerald-700 mt-2">{gen.bonusLabel}</p>
                        </div>

                        <button
                          onClick={() => handleGeneralAction(gen.id, gen.unlockCostCoins)}
                          disabled={!unlocked && !canAfford}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                            equipped
                              ? 'bg-blue-600 text-white'
                              : unlocked
                                ? 'bg-slate-900 text-white hover:bg-slate-800'
                                : canAfford
                                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {equipped
                            ? t(lang, 'equipped')
                            : unlocked
                              ? t(lang, 'equip')
                              : `${t(lang, 'unlock')} · ${gen.unlockCostCoins}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* FESTIVE EVENTS */}
          {activeModal === 'FESTIVE' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-orange-700 font-bold text-sm">
                    <Flame className="w-4 h-4" />
                    <span>{t(lang, 'festivalActive')}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Select a regional Indian festival to transform battlefield visuals and earn festive bonus coins.
                  </p>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onPlayFestiveArena();
                  }}
                  className="btn-tactile-saffron text-white font-bold text-sm px-5 py-2.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(lang, 'festivalPlay')}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {(
                  [
                    {
                      id: 'DIWALI' as FestiveEventId,
                      name: t(lang, 'diwaliName'),
                      desc: t(lang, 'diwaliDesc'),
                      accent: '#D97706',
                    },
                    {
                      id: 'HOLI' as FestiveEventId,
                      name: t(lang, 'holiName'),
                      desc: t(lang, 'holiDesc'),
                      accent: '#DB2777',
                    },
                    {
                      id: 'HARVEST' as FestiveEventId,
                      name: t(lang, 'harvestName'),
                      desc: t(lang, 'harvestDesc'),
                      accent: '#059669',
                    },
                  ]
                ).map((fest) => {
                  const selected = profile.activeFestival === fest.id;
                  return (
                    <button
                      key={fest.id}
                      onClick={() =>
                        onUpdateProfile((prev) => ({
                          ...prev,
                          activeFestival: fest.id,
                          musicTheme: fest.id === 'DIWALI' || fest.id === 'HOLI' ? 'FESTIVE_DHOL' : 'CARNATIC_VEENA',
                        }))
                      }
                      className={`p-4 rounded-xl border text-left flex items-center justify-between gap-4 transition ${
                        selected
                          ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <Sparkles className="w-4 h-4" style={{ color: fest.accent }} />
                          <span>{fest.name}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{fest.desc}</p>
                      </div>
                      <span
                        className={`text-xs font-bold whitespace-nowrap ${
                          selected ? 'text-orange-600' : 'text-slate-400'
                        }`}
                      >
                        {selected ? t(lang, 'equipped') : t(lang, 'equip')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Festive Milestone Track */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-3">
                  <span>Utsav Milestone Progress</span>
                  <span className="tabular-nums text-orange-700 font-bold">
                    {profile.festivePoints} / 200 pts
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { pts: 50, coins: 200 },
                    { pts: 120, coins: 400 },
                    { pts: 200, coins: 750 },
                  ].map((ms) => {
                    const claimed = profile.festiveClaimedMilestones.includes(ms.pts);
                    const ready = profile.festivePoints >= ms.pts && !claimed;
                    return (
                      <button
                        key={ms.pts}
                        disabled={!ready}
                        onClick={() => handleClaimFestiveMilestone(ms.pts, ms.coins)}
                        className={`p-3 rounded-xl border text-center transition ${
                          claimed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : ready
                              ? 'bg-amber-500 border-amber-600 text-white cursor-pointer shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <Gift className="w-5 h-5 mx-auto mb-1" />
                        <div className="text-xs font-bold tabular-nums">{ms.pts} pts</div>
                        <div className="text-[11px] mt-0.5">
                          {claimed ? t(lang, 'claimed') : `+${ms.coins} coins`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* QUESTS */}
          {activeModal === 'QUESTS' && (
            <div className="space-y-3">
              {profile.quests.map((q) => {
                const pct = Math.min(100, Math.round((q.currentCount / q.targetCount) * 100));
                const canClaim = !q.claimed && q.currentCount >= q.targetCount;
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        {t(lang, q.titleKey)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 tabular-nums">
                        <span>
                          {Math.min(q.currentCount, q.targetCount)} / {q.targetCount}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-semibold">+{q.rewardCoins} coins</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-blue-700 font-semibold">+{q.rewardStars} stars</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 mt-2 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => handleClaimQuest(q.id)}
                      disabled={!canClaim}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition ${
                        q.claimed
                          ? 'bg-emerald-100 text-emerald-700'
                          : canClaim
                            ? 'btn-tactile-green text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {q.claimed ? (
                        <span className="flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> {t(lang, 'claimed')}
                        </span>
                      ) : (
                        t(lang, 'claim')
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* SETTINGS */}
          {activeModal === 'SETTINGS' && (
            <div className="space-y-5">
              {/* Commander Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t(lang, 'yourName')}
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={profile.displayName}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      displayName: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Indian State / Regional Matchmaking Preference */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t(lang, 'chooseRegion')}
                </label>
                <select
                  value={profile.stateName}
                  onChange={(e) => {
                    const st = INDIAN_STATES.find((s) => s.stateName === e.target.value);
                    if (!st) return;
                    onUpdateProfile((prev) => ({
                      ...prev,
                      stateName: st.stateName,
                      regionId: st.regionId,
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st.stateName} value={st.stateName}>
                      {st.stateName} ({st.regionLabel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Language Switcher */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{t(lang, 'language')}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SUPPORTED_LANGUAGES.map((l) => {
                    const active = profile.language === l.code;
                    return (
                      <button
                        key={l.code}
                        onClick={() => onUpdateProfile((prev) => ({ ...prev, language: l.code }))}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {l.nativeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Army Color */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  {t(lang, 'chooseColor')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    Object.keys(PLAYER_COLOR_PALETTES) as Array<PlayerProfile['playerColorKey']>
                  ).map((key) => {
                    const pal = PLAYER_COLOR_PALETTES[key];
                    const active = profile.playerColorKey === key;
                    return (
                      <button
                        key={key}
                        onClick={() =>
                          onUpdateProfile((prev) => ({ ...prev, playerColorKey: key }))
                        }
                        className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition ${
                          active
                            ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: pal.baseHex }}
                        />
                        <span className="truncate">{pal.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Regional Indian Music Theme & Audio Controls */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Music className="w-4 h-4 text-orange-600" />
                    <span>{t(lang, 'music')}</span>
                  </div>
                  <button
                    onClick={() =>
                      onUpdateProfile((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      profile.musicEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {profile.musicEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'CLASSICAL_SITAR' as MusicTheme, label: 'Sitar & Tabla' },
                      { id: 'FESTIVE_DHOL' as MusicTheme, label: 'Festive Dhol' },
                      { id: 'CARNATIC_VEENA' as MusicTheme, label: 'Carnatic Veena' },
                    ]
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => onUpdateProfile((prev) => ({ ...prev, musicTheme: m.id }))}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition whitespace-nowrap ${
                        profile.musicTheme === m.id
                          ? 'bg-orange-50 border-orange-500 text-orange-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Volume2 className="w-4 h-4 text-blue-600" />
                    <span>{t(lang, 'sfx')}</span>
                  </div>
                  <button
                    onClick={() =>
                      onUpdateProfile((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      profile.sfxEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {profile.sfxEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Rural Low-Data / Offline Mode */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                      <WifiOff className="w-4 h-4 text-slate-600" />
                      <span>{t(lang, 'lowDataMode')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{t(lang, 'lowDataDesc')}</p>
                  </div>
                  <button
                    onClick={() =>
                      onUpdateProfile((prev) => ({ ...prev, lowDataMode: !prev.lowDataMode }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                      profile.lowDataMode
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {profile.lowDataMode ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
