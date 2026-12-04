import React, { useState } from 'react';
import { Dices, MapPin, Shield, Sparkles, Users } from 'lucide-react';
import { localizeStateName, t } from '../data/i18n';
import {
  ALL_INDIAN_STATES_AND_UTS,
  getDistrictsForState,
  getRandomStateAndDistrict,
  getStateRecord,
  TOTAL_DISTRICTS_COUNT,
} from '../data/indianDistricts';
import {
  BULLET_CATEGORIES,
  BULLET_COLOR_OPTIONS,
  BULLET_SYMBOLS,
  DISTRICT_SYMBOLS,
  getBulletSymbolGlyph,
  getDistrictSymbolGlyph,
  PLAYER_COLOR_PALETTES,
} from '../data/indianProfiles';
import {
  DistrictSymbolCategory,
  PlayerColorKey,
  PlayerProfile,
} from '../types/game';

interface CustomizationStudioProps {
  profile: PlayerProfile;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  compact?: boolean;
}

const SYMBOL_CATEGORY_TABS: Array<{ id: DistrictSymbolCategory; labelKey: string }> = [
  { id: 'ALL', labelKey: 'symCatAll' },
  { id: 'FAITH', labelKey: 'symCatFaith' },
  { id: 'POLITICAL', labelKey: 'symCatPolitical' },
  { id: 'HOUSES', labelKey: 'symCatHouses' },
  { id: 'FLOWERS', labelKey: 'symCatFlowers' },
  { id: 'FUN', labelKey: 'symCatFun' },
];

export const CustomizationStudio: React.FC<CustomizationStudioProps> = ({
  profile,
  onUpdateProfile,
  compact = false,
}) => {
  const [symbolCat, setSymbolCat] = useState<DistrictSymbolCategory>('ALL');
  const lang = profile.language;
  const districts = getDistrictsForState(profile.stateName);
  const currentDistrict = districts.includes(profile.districtName)
    ? profile.districtName
    : districts[0];

  const visibleSymbols =
    symbolCat === 'ALL'
      ? DISTRICT_SYMBOLS
      : DISTRICT_SYMBOLS.filter((s) => s.category === symbolCat);

  const activeDistrictGlyph = getDistrictSymbolGlyph(
    profile.districtSymbol,
    profile.customDistrictEmoji
  );
  const activeBulletGlyph = getBulletSymbolGlyph(
    profile.bulletSymbol,
    profile.customBulletEmoji
  );

  const handleStateChange = (stateName: string) => {
    const rec = getStateRecord(stateName);
    const firstDist = rec.districts[0] ?? rec.capital;
    onUpdateProfile((prev) => ({
      ...prev,
      stateName: rec.stateName,
      districtName: firstDist,
      regionId: rec.regionId,
    }));
  };

  const handleRandomizeOrigin = () => {
    const pick = getRandomStateAndDistrict();
    onUpdateProfile((prev) => ({
      ...prev,
      stateName: pick.stateName,
      districtName: pick.districtName,
      regionId: pick.regionId,
    }));
  };

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* State > District + Random */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span>
              {t(lang, 'chooseRegion')} ({ALL_INDIAN_STATES_AND_UTS.length} States/UTs ·{' '}
              {TOTAL_DISTRICTS_COUNT} Districts)
            </span>
          </div>
          <button
            type="button"
            onClick={handleRandomizeOrigin}
            className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition"
          >
            <Dices className="w-3.5 h-3.5 text-blue-600" />
            <span>{t(lang, 'randomStart')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {t(lang, 'chooseState')}
            </label>
            <select
              value={profile.stateName}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-blue-500"
            >
              {ALL_INDIAN_STATES_AND_UTS.map((st) => {
                const loc = localizeStateName(st.stateName, lang);
                const label =
                  lang !== 'en' && loc !== st.stateName
                    ? `${loc} (${st.stateName})`
                    : st.stateName;
                return (
                  <option key={st.stateName} value={st.stateName}>
                    {label} ({st.districts.length})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              {t(lang, 'chooseDistrict')}
            </label>
            <select
              value={currentDistrict}
              onChange={(e) =>
                onUpdateProfile((prev) => ({
                  ...prev,
                  districtName: e.target.value,
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:border-blue-500"
            >
              {districts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* District Symbol with Categories + Custom Emoji */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>
              {t(lang, 'districtSymbol')} · <strong className="text-base">{activeDistrictGlyph}</strong>
            </span>
          </label>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              {t(lang, 'customEmojiHint')}:
            </span>
            <input
              type="text"
              maxLength={4}
              placeholder="🏠"
              value={profile.customDistrictEmoji ?? ''}
              onChange={(e) =>
                onUpdateProfile((prev) => ({
                  ...prev,
                  customDistrictEmoji: e.target.value,
                }))
              }
              className="w-12 h-8 text-center rounded-lg border border-slate-300 bg-white text-base focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {SYMBOL_CATEGORY_TABS.map((tab) => {
            const active = symbolCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSymbolCat(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {t(lang, tab.labelKey)}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
          {visibleSymbols.map((sym) => {
            const active =
              !profile.customDistrictEmoji && profile.districtSymbol === sym.id;
            return (
              <button
                key={sym.id}
                type="button"
                onClick={() =>
                  onUpdateProfile((prev) => ({
                    ...prev,
                    districtSymbol: sym.id,
                    customDistrictEmoji: '',
                  }))
                }
                title={sym.label}
                className={`px-2 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="text-lg leading-none">{sym.glyph}</span>
                <span
                  className={`text-[10px] font-semibold truncate max-w-full ${
                    active ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {sym.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* District Color + Auto Team Tip */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-xs font-bold text-slate-700">
            {t(lang, 'chooseColor')}
          </label>
          <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>{t(lang, 'autoTeamRuleHint')}</span>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(Object.keys(PLAYER_COLOR_PALETTES) as PlayerColorKey[]).map((key) => {
            const pal = PLAYER_COLOR_PALETTES[key];
            const active = profile.playerColorKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onUpdateProfile((prev) => ({ ...prev, playerColorKey: key }))
                }
                className={`px-2.5 py-2 rounded-xl border flex items-center gap-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-white shadow-xs"
                  style={{ backgroundColor: pal.baseHex }}
                />
                <span className="truncate">{pal.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unit / Bullet Type, Symbol & Color */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {t(lang, 'bulletType')} & {t(lang, 'bulletSymbol')} ·{' '}
              <strong className="text-base">{activeBulletGlyph}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              {t(lang, 'customEmojiHint')}:
            </span>
            <input
              type="text"
              maxLength={4}
              placeholder="🚀"
              value={profile.customBulletEmoji ?? ''}
              onChange={(e) =>
                onUpdateProfile((prev) => ({
                  ...prev,
                  customBulletEmoji: e.target.value,
                }))
              }
              className="w-12 h-8 text-center rounded-lg border border-slate-300 bg-white text-base focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Unit Category */}
        <div className="flex flex-wrap gap-1.5">
          {BULLET_CATEGORIES.map((cat) => {
            const active = profile.bulletCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onUpdateProfile((prev) => ({
                    ...prev,
                    bulletCategory: cat.id,
                    bulletSymbol: cat.defaultSymbol,
                    customBulletEmoji: '',
                  }))
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Bullet Symbol Picker */}
        <div>
          <div className="text-[11px] font-bold text-slate-600 mb-1.5">
            {t(lang, 'bulletSymbol')}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {BULLET_SYMBOLS.map((bs) => {
              const active =
                !profile.customBulletEmoji && profile.bulletSymbol === bs.id;
              return (
                <button
                  key={bs.id}
                  type="button"
                  onClick={() =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      bulletSymbol: bs.id,
                      customBulletEmoji: '',
                    }))
                  }
                  className={`py-1.5 px-1.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-base leading-none">{bs.glyph}</span>
                  <span
                    className={`text-[10px] font-semibold truncate max-w-full ${
                      active ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {bs.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bullet Color Picker */}
        <div>
          <div className="text-[11px] font-bold text-slate-600 mb-1.5">
            {t(lang, 'bulletColor')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BULLET_COLOR_OPTIONS.map((opt) => {
              const active = profile.bulletColorHex === opt.value;
              const swatch =
                opt.value === 'MATCH_DISTRICT'
                  ? PLAYER_COLOR_PALETTES[profile.playerColorKey].baseHex
                  : opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      bulletColorHex: opt.value,
                    }))
                  }
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-slate-900 bg-white ring-1 ring-slate-900 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-slate-300"
                    style={{ backgroundColor: swatch }}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
