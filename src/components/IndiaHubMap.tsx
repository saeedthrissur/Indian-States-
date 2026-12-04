import React from 'react';
import { CAMPAIGN_MAPS, PAN_INDIA_HUB_POLYGONS } from '../data/indianMaps';
import { getDistrictSymbolGlyph, getFactionPalettes } from '../data/indianProfiles';
import { FestiveEventId, PlayerProfile } from '../types/game';

interface IndiaHubMapProps {
  profile: PlayerProfile;
  selectedLevel: number;
  onSelectLevel: (levelNumber: number) => void;
  targetStateName?: string;
}

const LEVEL_STATE_MAPPING: Record<number, string[]> = {
  1: ['kerala', 'tamilnadu'],
  2: ['karnataka', 'andhra', 'telangana', 'maharashtra'],
  3: ['gujarat', 'rajasthan'],
  4: ['punjab_hp', 'jk_ladakh', 'up_uk'],
  5: ['bihar_jh', 'bengal', 'odisha', 'northeast'],
  6: ['mp_cg'],
};

const LEVEL_PIN_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 345, y: 874 },
  2: { x: 318, y: 660 },
  3: { x: 205, y: 440 },
  4: { x: 375, y: 268 },
  5: { x: 615, y: 422 },
  6: { x: 378, y: 472 },
};

export function getPolygonIdForState(stateName: string): string {
  const s = stateName.toLowerCase();
  if (s.includes('jammu') || s.includes('ladakh')) return 'jk_ladakh';
  if (s.includes('punjab') || s.includes('himachal') || s.includes('chandigarh')) return 'punjab_hp';
  if (s.includes('uttar') || s.includes('delhi') || s.includes('haryana')) return 'up_uk';
  if (s.includes('rajasthan')) return 'rajasthan';
  if (s.includes('gujarat') || s.includes('daman') || s.includes('dadra')) return 'gujarat';
  if (s.includes('madhya') || s.includes('chhattisgarh')) return 'mp_cg';
  if (s.includes('bihar') || s.includes('jharkhand')) return 'bihar_jh';
  if (s.includes('bengal') || s.includes('sikkim')) return 'bengal';
  if (
    s.includes('assam') ||
    s.includes('arunachal') ||
    s.includes('manipur') ||
    s.includes('meghalaya') ||
    s.includes('mizoram') ||
    s.includes('nagaland') ||
    s.includes('tripura')
  ) {
    return 'northeast';
  }
  if (s.includes('odisha')) return 'odisha';
  if (s.includes('maharashtra')) return 'maharashtra';
  if (s.includes('telangana')) return 'telangana';
  if (s.includes('karnataka') || s.includes('goa')) return 'karnataka';
  if (s.includes('andhra')) return 'andhra';
  if (s.includes('kerala') || s.includes('lakshadweep')) return 'kerala';
  if (s.includes('tamil') || s.includes('puducherry') || s.includes('andaman')) return 'tamilnadu';
  return 'kerala';
}

function getFestivalTint(festival: FestiveEventId): string {
  if (festival === 'EID') return '#059669';
  if (festival === 'CHRISTMAS') return '#DC2626';
  if (festival === 'GURPURAB') return '#D97706';
  if (festival === 'BUDDHA_PURNIMA') return '#2563EB';
  if (festival === 'DIWALI') return '#F59E0B';
  if (festival === 'HOLI') return '#EC4899';
  if (festival === 'HARVEST') return '#10B981';
  return '#3B82F6';
}

export const IndiaHubMap: React.FC<IndiaHubMapProps> = ({
  profile,
  selectedLevel,
  onSelectLevel,
  targetStateName,
}) => {
  const palettes = getFactionPalettes(profile);
  const playerColor = palettes.player.baseHex;
  const playerLight = palettes.player.lightHex;
  const rivalColor = palettes.rival_1.baseHex;
  const festivalColor = getFestivalTint(profile.activeFestival);

  const activeOriginState = targetStateName ?? profile.stateName;
  const homePolygonId = getPolygonIdForState(activeOriginState);
  const homeSymbolGlyph = getDistrictSymbolGlyph(
    profile.districtSymbol,
    profile.customDistrictEmoji
  );

  const conqueredPolygonIds = new Set(
    (profile.conqueredStates ?? []).map(getPolygonIdForState)
  );
  const contestedPolygonIds = new Set(
    (profile.contestedStates ?? []).map(getPolygonIdForState)
  );

  const getPolygonFill = (stateId: string): string => {
    if (contestedPolygonIds.has(stateId)) return '#FCA5A5';
    if (stateId === homePolygonId) return playerColor;
    if (conqueredPolygonIds.has(stateId)) return playerLight;
    for (let lvl = 1; lvl <= 6; lvl++) {
      if (LEVEL_STATE_MAPPING[lvl]?.includes(stateId)) {
        if (lvl < profile.levelUnlocked) return playerLight;
        if (lvl === selectedLevel) return playerColor;
        if (lvl === profile.levelUnlocked) return rivalColor;
        return '#CBD5E1';
      }
    }
    return '#CBD5E1';
  };

  const homePoly = PAN_INDIA_HUB_POLYGONS.find((p) => p.id === homePolygonId);
  const isIslandState =
    activeOriginState.includes('Andaman') || activeOriginState.includes('Lakshadweep');
  const homePin = activeOriginState.includes('Andaman')
    ? { x: 642, y: 805 }
    : activeOriginState.includes('Lakshadweep')
      ? { x: 185, y: 865 }
      : homePoly?.center ?? { x: 298, y: 874 };

  const conqueredCount = profile.conqueredStates?.length ?? 0;

  return (
    <div className="relative w-full h-full flex items-center justify-center p-1 sm:p-3">
      <svg
        viewBox="40 20 760 950"
        className="w-full h-full max-h-[600px] drop-shadow-[0_12px_20px_rgba(15,23,42,0.12)]"
        role="img"
        aria-label="Map of India regions and selected starting district"
      >
        <defs>
          <radialGradient id="festiveGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={festivalColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={festivalColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle Cartographic Sea Backdrop */}
        <rect x="40" y="20" width="760" height="950" rx="28" fill="#E8F0F7" />

        {profile.activeFestival !== 'NONE' && (
          <circle cx="410" cy="490" r="380" fill="url(#festiveGlow)" />
        )}

        {/* All-India Unification Progress Stamp inside Sea Corner */}
        <g transform="translate(65, 50)">
          <rect
            width="162"
            height="42"
            rx="12"
            fill="#FFFFFF"
            fillOpacity="0.92"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text
            x="81"
            y="18"
            textAnchor="middle"
            fill="#64748B"
            style={{ fontSize: '9.5px', fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            ALL-INDIA CONQUEST
          </text>
          <text
            x="81"
            y="34"
            textAnchor="middle"
            fill="#0F172A"
            style={{ fontSize: '13.5px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}
          >
            {conqueredCount} / 36 States & UTs
          </text>
        </g>

        {/* Maritime Region Labels */}
        <text
          x="130"
          y="750"
          textAnchor="middle"
          className="pointer-events-none select-none fill-sky-800/35 font-bold uppercase tracking-widest"
          style={{ fontSize: '11px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Arabian Sea
        </text>
        <text
          x="615"
          y="725"
          textAnchor="middle"
          className="pointer-events-none select-none fill-sky-800/35 font-bold uppercase tracking-widest"
          style={{ fontSize: '11px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Bay of Bengal
        </text>
        <text
          x="400"
          y="958"
          textAnchor="middle"
          className="pointer-events-none select-none fill-sky-800/35 font-bold uppercase tracking-widest"
          style={{ fontSize: '10px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Indian Ocean
        </text>

        {/* Subtle Sri Lanka Geographical Context */}
        <polygon
          points="440,892 465,910 462,944 438,948 426,918"
          fill="#DDE5EE"
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Lakshadweep Island Cluster */}
        <g>
          {[
            { cx: 175, cy: 842, r: 5 },
            { cx: 188, cy: 862, r: 6 },
            { cx: 182, cy: 886, r: 5 },
          ].map((isl, idx) => (
            <circle
              key={idx}
              cx={isl.cx}
              cy={isl.cy}
              r={isl.r}
              fill={
                activeOriginState === 'Lakshadweep' ||
                profile.conqueredStates?.includes('Lakshadweep')
                  ? playerColor
                  : '#94A3B8'
              }
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
          <text
            x="178"
            y="905"
            textAnchor="middle"
            className="pointer-events-none select-none fill-slate-600/70 font-semibold"
            style={{ fontSize: '9px' }}
          >
            Lakshadweep
          </text>
        </g>

        {/* Andaman & Nicobar Islands Cluster */}
        <g>
          {[
            { cx: 636, cy: 760, rx: 6, ry: 15 },
            { cx: 642, cy: 800, rx: 7, ry: 18 },
            { cx: 648, cy: 842, rx: 5, ry: 12 },
            { cx: 656, cy: 874, rx: 6, ry: 11 },
          ].map((isl, idx) => (
            <ellipse
              key={idx}
              cx={isl.cx}
              cy={isl.cy}
              rx={isl.rx}
              ry={isl.ry}
              fill={
                activeOriginState.includes('Andaman') ||
                profile.conqueredStates?.includes('Andaman and Nicobar Islands')
                  ? playerColor
                  : '#94A3B8'
              }
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
          <text
            x="646"
            y="902"
            textAnchor="middle"
            className="pointer-events-none select-none fill-slate-600/70 font-semibold"
            style={{ fontSize: '9px' }}
          >
            Andaman & Nicobar
          </text>
        </g>

        {/* Partitioned Indian States */}
        {PAN_INDIA_HUB_POLYGONS.map((st) => {
          const pts = st.polygon.map((p) => `${p.x},${p.y}`).join(' ');
          const fill = getPolygonFill(st.id);
          const isHomeState = st.id === homePolygonId && !isIslandState;
          const isContested = contestedPolygonIds.has(st.id);

          return (
            <g key={st.id}>
              <polygon
                points={pts}
                fill={fill}
                stroke={isContested ? '#DC2626' : isHomeState ? '#0F172A' : '#FFFFFF'}
                strokeWidth={isContested || isHomeState ? '3.6' : '2.8'}
                strokeLinejoin="round"
                className="transition-colors duration-300"
              />
              <text
                x={st.center.x}
                y={st.center.y + 4}
                textAnchor="middle"
                className="pointer-events-none select-none fill-slate-900/80 font-bold"
                style={{ fontSize: '11px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {st.label}
              </text>
              {isContested && (
                <g transform={`translate(${st.center.x + 28}, ${st.center.y - 16})`}>
                  <circle r="11" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    y="4"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    style={{ fontSize: '13px', fontWeight: 900 }}
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Clickable Campaign Frontier Pins */}
        {CAMPAIGN_MAPS.map((m) => {
          const pos = LEVEL_PIN_POSITIONS[m.levelNumber];
          if (!pos) return null;
          const isUnlocked = m.levelNumber <= profile.levelUnlocked;
          const isSelected = m.levelNumber === selectedLevel;
          const isCleared = m.levelNumber < profile.levelUnlocked;

          return (
            <g
              key={m.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => isUnlocked && onSelectLevel(m.levelNumber)}
              className={isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-70'}
            >
              {isSelected && (
                <circle
                  r="28"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
              )}
              <circle
                r="20"
                fill={
                  isSelected
                    ? '#0F172A'
                    : isCleared
                      ? '#16A34A'
                      : isUnlocked
                        ? '#EA580C'
                        : '#64748B'
                }
                stroke="#FFFFFF"
                strokeWidth="3.2"
              />
              <text
                y="6"
                textAnchor="middle"
                fill="#FFFFFF"
                style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}
              >
                {m.levelNumber}
              </text>
            </g>
          );
        })}

        {/* User Selected Origin / Active Target District Emblem Marker */}
        <g transform={`translate(${homePin.x}, ${homePin.y - 30})`} className="pointer-events-none">
          <circle
            r="20"
            fill={palettes.player.darkHex}
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <text
            y="7"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{ fontSize: '19px', fontWeight: 700 }}
          >
            {homeSymbolGlyph}
          </text>
          <rect
            x="-82"
            y="-44"
            width="164"
            height="20"
            rx="6"
            fill="#0F172A"
            fillOpacity="0.9"
          />
          <text
            y="-30"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{ fontSize: '10px', fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {(targetStateName && targetStateName !== profile.stateName
              ? targetStateName
              : profile.districtName
            ).slice(0, 24)}
          </text>
        </g>
      </svg>
    </div>
  );
};
