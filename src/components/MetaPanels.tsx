import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Coins,
  Cpu,
  Edit3,
  Flame,
  Gift,
  Globe,
  Moon,
  Music,
  Plane,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, t } from '../data/i18n';
import {
  FESTIVE_EVENTS_META,
  getEffectiveCommanders,
} from '../data/indianProfiles';
import {
  ActiveAbilityType,
  CustomFestivalItem,
  FestiveEventId,
  GeneralItem,
  MusicTheme,
  PlayerProfile,
} from '../types/game';
import { CustomizationStudio } from './CustomizationStudio';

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
  onResetGame?: () => void;
  onDeleteProfile?: () => void;
}

function getFestivalMusicTheme(id: FestiveEventId): MusicTheme {
  if (id === 'DIWALI' || id === 'HOLI' || id === 'GURPURAB') return 'FESTIVE_DHOL';
  if (id === 'HARVEST' || id === 'BUDDHA_PURNIMA') return 'CARNATIC_VEENA';
  return 'CLASSICAL_SITAR';
}

const CUSTOM_FEST_GLYPHS = ['🎉', '🪔', '🌙', '🎄', '🪷', '🌾', '🥁', '✨'];

const COMMANDER_PRESETS = [
  {
    id: 'vanguard',
    label: 'Vanguard (+6 Garrison · +10% Speed)',
    bonusLabel: '+6 Garrison · +10% Speed',
    garrisonBonus: 6,
    productionBonus: 0.1,
    speedBonus: 0.1,
    emblem: 'LION' as const,
    accentHex: '#2563EB',
  },
  {
    id: 'quartermaster',
    label: 'Quartermaster (+0.3/s Prod · +4 Garrison)',
    bonusLabel: '+0.30/s Prod · +4 Garrison',
    garrisonBonus: 4,
    productionBonus: 0.3,
    speedBonus: 0.06,
    emblem: 'FORT' as const,
    accentHex: '#059669',
  },
  {
    id: 'raider',
    label: 'Blitz Raider (+18% Speed · +4 Garrison)',
    bonusLabel: '+18% Speed · +4 Garrison',
    garrisonBonus: 4,
    productionBonus: 0.12,
    speedBonus: 0.18,
    emblem: 'TIGER' as const,
    accentHex: '#EA580C',
  },
];

export const MetaPanels: React.FC<MetaPanelsProps> = ({
  activeModal,
  profile,
  onClose,
  onUpdateProfile,
  onPlayFestiveArena,
  onResetGame,
  onDeleteProfile,
}) => {
  const [editingCmdId, setEditingCmdId] = useState<string | null>(null);
  const [editingCmdName, setEditingCmdName] = useState('');
  const [showNewCmdForm, setShowNewCmdForm] = useState(false);
  const [newCmdName, setNewCmdName] = useState('');
  const [newCmdTitle, setNewCmdTitle] = useState('');
  const [newCmdRegion, setNewCmdRegion] = useState(profile.stateName);
  const [newCmdPresetIdx, setNewCmdPresetIdx] = useState(0);

  const [showNewFestForm, setShowNewFestForm] = useState(false);
  const [newFestName, setNewFestName] = useState('');
  const [newFestDesc, setNewFestDesc] = useState('');
  const [newFestGlyph, setNewFestGlyph] = useState('🎉');
  const [confirmDanger, setConfirmDanger] = useState<null | 'RESET' | 'DELETE'>(null);

  if (!activeModal) return null;
  const lang = profile.language;

  const commanders = getEffectiveCommanders(profile, false);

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

  const handleSaveCommanderRename = (genId: string) => {
    const trimmed = editingCmdName.trim();
    onUpdateProfile((prev) => {
      const nextNames = { ...(prev.customCommanderNames ?? {}) };
      if (trimmed) {
        nextNames[genId] = trimmed;
      } else {
        delete nextNames[genId];
      }
      return { ...prev, customCommanderNames: nextNames };
    });
    setEditingCmdId(null);
    setEditingCmdName('');
  };

  const handleCreateCustomCommander = () => {
    const cleanName = newCmdName.trim();
    if (!cleanName) return;
    const preset = COMMANDER_PRESETS[newCmdPresetIdx] ?? COMMANDER_PRESETS[0];
    const id = `custom_cmd_${Date.now().toString(36)}`;
    const newGen: GeneralItem = {
      id,
      name: cleanName,
      title: newCmdTitle.trim() || 'Offline Regional Tactician',
      region: newCmdRegion.trim() || profile.stateName,
      rarity: 'RARE',
      emblem: preset.emblem,
      bonusLabel: preset.bonusLabel,
      garrisonBonus: preset.garrisonBonus,
      productionBonus: preset.productionBonus,
      speedBonus: preset.speedBonus,
      unlockCostCoins: 0,
      accentHex: preset.accentHex,
    };

    onUpdateProfile((prev) => ({
      ...prev,
      customCommanders: [...(prev.customCommanders ?? []), newGen],
      unlockedGeneralIds: [...prev.unlockedGeneralIds, id],
      equippedGeneralId: id,
    }));
    setNewCmdName('');
    setNewCmdTitle('');
    setShowNewCmdForm(false);
  };

  const handleCreateCustomFestival = () => {
    const cleanName = newFestName.trim();
    if (!cleanName) return;
    const newFest: CustomFestivalItem = {
      id: `custom_fest_${Date.now().toString(36)}`,
      name: cleanName,
      description: newFestDesc.trim() || 'Custom offline celebration battlefield theme',
      glyph: newFestGlyph,
      accentHex: '#EA580C',
    };
    onUpdateProfile((prev) => ({
      ...prev,
      customFestivals: [...(prev.customFestivals ?? []), newFest],
      activeCustomFestivalId: newFest.id,
      activeFestival: 'HARVEST',
    }));
    setNewFestName('');
    setNewFestDesc('');
    setShowNewFestForm(false);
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
      <div className="bg-white w-full max-w-2xl max-h-[88vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setConfirmDanger(null);
                onClose();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'back')}</span>
            </button>
            <h2 className="text-xl font-bold text-slate-900 font-display truncate">
              {activeModal === 'UPGRADES' && t(lang, 'upgrades')}
              {activeModal === 'SQUAD' && t(lang, 'squad')}
              {activeModal === 'FESTIVE' && t(lang, 'festiveEvents')}
              {activeModal === 'QUESTS' && t(lang, 'quests')}
              {activeModal === 'SETTINGS' && t(lang, 'settings')}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-800 tabular-nums">
              <span className="flex items-center gap-1 text-amber-700" title={t(lang, 'goldCoins')}>
                <Coins className="w-4 h-4 text-amber-500" />
                <span>{profile.coins}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-600" title={t(lang, 'silverCoins')}>
                {profile.silverCoins ?? 0} Ag
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-blue-700" title={t(lang, 'techTokens')}>
                <Cpu className="w-3.5 h-3.5 text-blue-500" />
                <span>{profile.upgradeTokens ?? 0}</span>
              </span>
            </div>
            <button
              onClick={() => {
                setConfirmDanger(null);
                onClose();
              }}
              aria-label={t(lang, 'close')}
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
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
                  next: '+4 starting troops per district',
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
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Active Battlefield Ability</h3>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'AIRDROP',
                        label: t(lang, 'airdrop'),
                        desc: 'Parachute supply drop',
                        Icon: Plane,
                      },
                      {
                        id: 'SPEED_SURGE',
                        label: t(lang, 'speedSurge'),
                        desc: '2x marching speed',
                        Icon: Zap,
                      },
                      {
                        id: 'SHIELD',
                        label: t(lang, 'fortShield'),
                        desc: 'Halves siege damage',
                        Icon: Shield,
                      },
                    ] as Array<{
                      id: ActiveAbilityType;
                      label: string;
                      desc: string;
                      Icon: React.FC<{ className?: string }>;
                    }>
                  ).map(({ id, label, desc, Icon }) => {
                    const active = profile.equippedAbility === id;
                    return (
                      <button
                        key={id}
                        onClick={() => onUpdateProfile((p) => ({ ...p, equippedAbility: id }))}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 mb-2 ${active ? 'text-orange-600' : 'text-slate-600'}`}
                        />
                        <div className="text-sm font-bold text-slate-900 truncate">{label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Foreign Aid Target Mode Selector */}
                {profile.equippedAbility === 'AIRDROP' && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        {t(lang, 'airdrop')} Target Mode
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Choose whether parachute supplies drop on one selected district (+32) or all conquered districts (+13 each).
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() =>
                          onUpdateProfile((p) => ({ ...p, foreignAidTargetMode: 'SELECTED' }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                          profile.foreignAidTargetMode === 'SELECTED'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {t(lang, 'foreignAidSelected')}
                      </button>
                      <button
                        onClick={() =>
                          onUpdateProfile((p) => ({
                            ...p,
                            foreignAidTargetMode: 'ALL_CONQUERED',
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                          profile.foreignAidTargetMode === 'ALL_CONQUERED'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {t(lang, 'foreignAidAll')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Yellow / Amber Offline-Only Notice */}
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="font-extrabold">{t(lang, 'offlineOnlyTitle')}:</strong>{' '}
                  {t(lang, 'offlineOnlyCommanderNotice')}
                </div>
              </div>

              {/* Pluralistic Indian & Custom Offline Commanders */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Indian Historical & Custom Commanders
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewCmdForm((v) => !v)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1 hover:bg-slate-800 transition whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t(lang, 'customCommander')}</span>
                  </button>
                </div>

                {showNewCmdForm && (
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <div className="text-xs font-extrabold text-amber-900">
                      {t(lang, 'customCommander')} ({t(lang, 'offlineOnlyTitle')})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        maxLength={28}
                        placeholder="Commander Name"
                        value={newCmdName}
                        onChange={(e) => setNewCmdName(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        maxLength={32}
                        placeholder="Title (e.g. Thrissur Tactician)"
                        value={newCmdTitle}
                        onChange={(e) => setNewCmdTitle(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        maxLength={26}
                        placeholder="Region / State"
                        value={newCmdRegion}
                        onChange={(e) => setNewCmdRegion(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={newCmdPresetIdx}
                        onChange={(e) => setNewCmdPresetIdx(Number(e.target.value))}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                      >
                        {COMMANDER_PRESETS.map((pr, idx) => (
                          <option key={pr.id} value={idx}>
                            {pr.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowNewCmdForm(false)}
                          className="px-3 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          {t(lang, 'cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={handleCreateCustomCommander}
                          disabled={!newCmdName.trim()}
                          className="px-4 py-2 rounded-lg btn-tactile-green text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                        >
                          {t(lang, 'save')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {commanders.map((gen) => {
                    const unlocked = profile.unlockedGeneralIds.includes(gen.id);
                    const equipped = profile.equippedGeneralId === gen.id;
                    const canAfford = profile.coins >= gen.unlockCostCoins;
                    const isEditing = editingCmdId === gen.id;
                    const isCustomCreated = gen.id.startsWith('custom_cmd_');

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
                          {isEditing ? (
                            <div className="flex items-center gap-1.5 mb-1">
                              <input
                                type="text"
                                maxLength={28}
                                value={editingCmdName}
                                onChange={(e) => setEditingCmdName(e.target.value)}
                                className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-blue-400 text-xs font-bold text-slate-900"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveCommanderRename(gen.id)}
                                className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                {t(lang, 'save')}
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900 truncate">{gen.name}</span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {isCustomCreated ? 'Offline' : gen.region}
                                </span>
                                <button
                                  type="button"
                                  title="Rename for Offline Play"
                                  onClick={() => {
                                    setEditingCmdId(gen.id);
                                    setEditingCmdName(gen.name);
                                  }}
                                  className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                          <p className="text-xs text-slate-500 mt-0.5">{gen.title}</p>
                          <p className="text-xs font-semibold text-emerald-700 mt-2">
                            {gen.bonusLabel}
                          </p>
                        </div>

                        <button
                          onClick={() => handleGeneralAction(gen.id, gen.unlockCostCoins)}
                          disabled={!unlocked && !canAfford}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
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

          {/* INCLUSIVE FESTIVE EVENTS */}
          {activeModal === 'FESTIVE' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-orange-700 font-bold text-sm">
                    <Flame className="w-4 h-4" />
                    <span>{t(lang, 'festivalActive')}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Celebrate India&apos;s diverse festivals across all communities with themed battlefields and 1.5x festival rewards.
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FESTIVE_EVENTS_META.map((fest) => {
                  const selected =
                    !profile.activeCustomFestivalId && profile.activeFestival === fest.id;
                  return (
                    <button
                      key={fest.id}
                      onClick={() =>
                        onUpdateProfile((prev) => ({
                          ...prev,
                          activeFestival: fest.id,
                          activeCustomFestivalId: null,
                          musicTheme: getFestivalMusicTheme(fest.id),
                        }))
                      }
                      className={`p-4 rounded-xl border text-left flex items-start justify-between gap-3 transition cursor-pointer ${
                        selected
                          ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span className="text-base leading-none" aria-hidden="true">
                            {fest.glyph}
                          </span>
                          <span className="truncate">{t(lang, fest.nameKey)}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{t(lang, fest.descKey)}</p>
                      </div>
                      <span
                        className={`text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1 ${
                          selected ? 'text-orange-600' : 'text-slate-400'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" style={{ color: fest.accentHex }} />
                        {selected ? t(lang, 'equipped') : t(lang, 'equip')}
                      </span>
                    </button>
                  );
                })}

                {(profile.customFestivals ?? []).map((cf) => {
                  const selected = profile.activeCustomFestivalId === cf.id;
                  return (
                    <button
                      key={cf.id}
                      onClick={() =>
                        onUpdateProfile((prev) => ({
                          ...prev,
                          activeCustomFestivalId: cf.id,
                        }))
                      }
                      className={`p-4 rounded-xl border text-left flex items-start justify-between gap-3 transition cursor-pointer ${
                        selected
                          ? 'border-amber-500 bg-amber-50/60 ring-1 ring-amber-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span className="text-base leading-none" aria-hidden="true">
                            {cf.glyph}
                          </span>
                          <span className="truncate">{cf.name}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{cf.description}</p>
                      </div>
                      <span
                        className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                          selected ? 'text-amber-700' : 'text-slate-400'
                        }`}
                      >
                        {selected ? t(lang, 'equipped') : t(lang, 'equip')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Yellow Offline-Only Notice + Create Custom Festival */}
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 text-xs leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-extrabold">{t(lang, 'offlineOnlyTitle')}:</strong>{' '}
                      {t(lang, 'offlineOnlyFestivalNotice')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewFestForm((v) => !v)}
                    className="px-3 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + {t(lang, 'customFestival')}
                  </button>
                </div>

                {showNewFestForm && (
                  <div className="pt-2 border-t border-amber-200 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        maxLength={28}
                        placeholder="Festival Name (e.g. Thrissur Pooram)"
                        value={newFestName}
                        onChange={(e) => setNewFestName(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-slate-900"
                      />
                      <input
                        type="text"
                        maxLength={50}
                        placeholder="Short tagline"
                        value={newFestDesc}
                        onChange={(e) => setNewFestDesc(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-slate-900"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {CUSTOM_FEST_GLYPHS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setNewFestGlyph(g)}
                            className={`w-8 h-8 rounded-lg border text-sm flex items-center justify-center cursor-pointer ${
                              newFestGlyph === g
                                ? 'border-amber-600 bg-white ring-1 ring-amber-500'
                                : 'border-amber-200 bg-amber-100/40'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleCreateCustomFestival}
                        disabled={!newFestName.trim()}
                        className="px-4 py-1.5 rounded-lg btn-tactile-green text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                      >
                        {t(lang, 'save')}
                      </button>
                    </div>
                  </div>
                )}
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
              {/* Player Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t(lang, 'yourName')}
                </label>
                <input
                  type="text"
                  maxLength={24}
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

              {/* Full State/District/Symbol/Bullet Customization */}
              <CustomizationStudio
                profile={profile}
                onUpdateProfile={onUpdateProfile}
                compact
              />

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
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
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
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition whitespace-nowrap cursor-pointer ${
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      profile.sfxEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {profile.sfxEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Dark Mode Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                      {profile.darkMode ? (
                        <Moon className="w-4 h-4 text-indigo-500" />
                      ) : (
                        <Sun className="w-4 h-4 text-amber-500" />
                      )}
                      <span>{t(lang, 'darkMode')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Switch between bright cartographic light and comfortable night slate theme.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProfile((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
                      profile.darkMode
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {profile.darkMode ? 'Dark On' : 'Light'}
                  </button>
                </div>

                {/* Offline Mode */}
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
                      profile.lowDataMode
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {profile.lowDataMode ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Reset Game & Delete Profile */}
                {(onResetGame || onDeleteProfile) && (
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <div className="text-xs font-extrabold text-red-700 uppercase tracking-wider">
                      Data &amp; Profile Management
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {onResetGame && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                          <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                            <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                            <span>{t(lang, 'resetGame')}</span>
                          </div>
                          <p className="text-[11px] text-amber-800 leading-snug">
                            Resets conquered states, coins, upgrades, level &amp; quests while keeping your player identity.
                          </p>
                          {confirmDanger === 'RESET' ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDanger(null);
                                  onResetGame();
                                }}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Confirm Reset
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDanger(null)}
                                className="py-1.5 px-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                {t(lang, 'cancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDanger('RESET')}
                              className="w-full py-1.5 px-3 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-bold cursor-pointer"
                            >
                              {t(lang, 'resetGame')}
                            </button>
                          )}
                        </div>
                      )}

                      {onDeleteProfile && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                          <div className="text-xs font-bold text-red-950 flex items-center gap-1.5">
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            <span>{t(lang, 'deleteProfile')}</span>
                          </div>
                          <p className="text-[11px] text-red-800 leading-snug">
                            Permanently deletes your saved profile and returns to the setup screen.
                          </p>
                          {confirmDanger === 'DELETE' ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDanger(null);
                                  onDeleteProfile();
                                }}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDanger(null)}
                                className="py-1.5 px-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                {t(lang, 'cancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDanger('DELETE')}
                              className="w-full py-1.5 px-3 rounded-lg bg-white border border-red-300 text-red-700 hover:bg-red-100 text-xs font-bold cursor-pointer"
                            >
                              {t(lang, 'deleteProfile')}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
