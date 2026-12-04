import React from 'react';
import { OFFICIAL_INDIA_STATES } from '../data/indiaGeoMaps';
import { CAMPAIGN_MAPS } from '../data/indianMaps';
import { getDistrictSymbolGlyph, getFactionPalettes } from '../data/indianProfiles';
import { FestiveEventId, PlayerProfile } from '../types/game';

interface IndiaHubMapProps {
  profile: PlayerProfile;
  selectedLevel: number;
  onSelectLevel: (levelNumber: number) => void;
  onSelectState?: (stateName: string) => void;
  targetStateName?: string;
}

const LEVEL_PIN_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 276, y: 785 },
  2: { x: 256, y: 565 },
  3: { x: 162, y: 402 },
  4: { x: 334, y: 318 },
  5: { x: 576, y: 382 },
  6: { x: 295, y: 440 },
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

const COMPACT_SHORT_LABELS: Record<string, string> = {
  'Jammu and Kashmir': 'J&K',
  'Himachal Pradesh': 'HP',
  'Uttarakhand': 'UK',
  'Uttar Pradesh': 'UP',
  'Madhya Pradesh': 'MP',
  'Arunachal Pradesh': 'Arunachal',
  'Andhra Pradesh': 'Andhra',
  'Tamil Nadu': 'TN',
  'West Bengal': 'Bengal',
  'Andaman and Nicobar Islands': 'A&N',
  'Dadra and Nagar Haveli and Daman and Diu': 'DNHDD',
};

export const IndiaHubMap: React.FC<IndiaHubMapProps> = ({
  profile,
  selectedLevel,
  onSelectLevel,
  onSelectState,
  targetStateName,
}) => {
  const palettes = getFactionPalettes(profile);
  const playerColor = palettes.player.baseHex;
  const playerLight = palettes.player.lightHex;
  const festivalColor = getFestivalTint(profile.activeFestival);

  const activeOriginState = targetStateName ?? profile.stateName;
  const homeSymbolGlyph = getDistrictSymbolGlyph(
    profile.districtSymbol,
    profile.customDistrictEmoji
  );

  const conqueredSet = new Set((profile.conqueredStates ?? []).map((s) => s.toLowerCase()));
  const contestedSet = new Set((profile.contestedStates ?? []).map((s) => s.toLowerCase()));

  const homeGeo =
    OFFICIAL_INDIA_STATES.find(
      (s) => s.stateName.toLowerCase() === activeOriginState.toLowerCase()
    ) ?? OFFICIAL_INDIA_STATES.find((s) => s.stateName === 'Kerala')!;

  const homePin = { x: homeGeo.center[0], y: homeGeo.center[1] };
  const conqueredCount = profile.conqueredStates?.length ?? 0;

  return (
    <div className="relative w-full h-full flex items-center justify-center p-1 sm:p-2">
      <svg
        viewBox="30 62 742 842"
        className="w-full h-full max-h-[600px] drop-shadow-[0_12px_20px_rgba(15,23,42,0.12)]"
        role="img"
        aria-label="Official Map of India States and Union Territories"
      >
        <defs>
          <radialGradient id="festiveGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={festivalColor} stopOpacity="0.16" />
            <stop offset="100%" stopColor={festivalColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle Cartographic Sea Backdrop */}
        <rect x="30" y="62" width="742" height="842" rx="28" fill="#E8F0F7" />

        {profile.activeFestival !== 'NONE' && (
          <circle cx="380" cy="480" r="360" fill="url(#festiveGlow)" />
        )}

        {/* Season & Unification Progress Stamp in Arabian Sea */}
        <g transform="translate(46, 610)">
          <rect
            width="148"
            height="46"
            rx="12"
            fill="#FFFFFF"
            fillOpacity="0.94"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text
            x="74"
            y="18"
            textAnchor="middle"
            fill="#64748B"
            style={{ fontSize: '9px', fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            SEASON {profile.seasonId || 1} CONQUEST
          </text>
          <text
            x="74"
            y="36"
            textAnchor="middle"
            fill="#0F172A"
            style={{ fontSize: '13.5px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}
          >
            {conqueredCount} / 36 States & UTs
          </text>
        </g>

        {/* Maritime Region Labels */}
        <text
          x="118"
          y="745"
          textAnchor="middle"
          className="pointer-events-none select-none fill-sky-800/35 font-bold uppercase tracking-widest"
          style={{ fontSize: '10.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Arabian Sea
        </text>
        <text
          x="525"
          y="710"
          textAnchor="middle"
          className="pointer-events-none select-none fill-sky-800/35 font-bold uppercase tracking-widest"
          style={{ fontSize: '10.5px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Bay of Bengal
        </text>

        {/* Official Survey-of-India / DataMeet 36 States & Union Territories */}
        {OFFICIAL_INDIA_STATES.map((st) => {
          const stLower = st.stateName.toLowerCase();
          const isTarget = stLower === activeOriginState.toLowerCase();
          const isConquered = conqueredSet.has(stLower);
          const isContested = contestedSet.has(stLower);
          const isSmallUt =
            st.stateName === 'Lakshadweep' ||
            st.stateName === 'Puducherry' ||
            st.stateName === 'Chandigarh' ||
            st.stateName === 'Dadra and Nagar Haveli and Daman and Diu';

          const fill = isContested
            ? '#FCA5A5'
            : isTarget
              ? playerColor
              : isConquered
                ? playerLight
                : '#CBD5E1';

          const shortLabel = COMPACT_SHORT_LABELS[st.stateName] ?? st.stateName;

          return (
            <g
              key={st.stateName}
              onClick={() => onSelectState?.(st.stateName)}
              className={onSelectState ? 'cursor-pointer' : ''}
            >
              {st.polygons.map((ring, idx) => (
                <polygon
                  key={idx}
                  points={ring.map(([x, y]) => `${x},${y}`).join(' ')}
                  fill={fill}
                  stroke={isContested ? '#DC2626' : isTarget ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={isTarget || isContested ? '2.4' : '1.4'}
                  strokeLinejoin="round"
                  className="transition-colors duration-200 hover:brightness-95"
                />
              ))}

              {/* Subtle island clickable markers for tiny island/UT groups */}
              {isSmallUt && (
                <circle
                  cx={st.center[0]}
                  cy={st.center[1]}
                  r={st.stateName === 'Lakshadweep' ? 9 : 6}
                  fill={fill}
                  stroke={isTarget ? '#0F172A' : '#FFFFFF'}
                  strokeWidth="1.6"
                />
              )}

              {!isSmallUt &&
                st.stateName !== 'Goa' &&
                st.stateName !== 'Delhi' &&
                st.stateName !== 'Sikkim' && (
                  <text
                    x={st.center[0]}
                    y={st.center[1] + 3}
                    textAnchor="middle"
                    className="pointer-events-none select-none fill-slate-900/80 font-bold"
                    style={{
                      fontSize:
                        st.stateName === 'Kerala' ||
                        st.stateName === 'Tripura' ||
                        st.stateName === 'Mizoram' ||
                        st.stateName === 'Nagaland' ||
                        st.stateName === 'Manipur' ||
                        st.stateName === 'Meghalaya'
                          ? '8px'
                          : '9.5px',
                      fontFamily: 'Plus Jakarta Sans, sans-serif',
                    }}
                  >
                    {shortLabel}
                  </text>
                )}

              {isContested && (
                <g transform={`translate(${st.center[0] + 16}, ${st.center[1] - 12})`}>
                  <circle r="9" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    style={{ fontSize: '11px', fontWeight: 900 }}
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
                  r="22"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
              )}
              <circle
                r="15"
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
                strokeWidth="2.6"
              />
              <text
                y="5"
                textAnchor="middle"
                fill="#FFFFFF"
                style={{ fontSize: '12.5px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}
              >
                {m.levelNumber}
              </text>
            </g>
          );
        })}

        {/* User Selected Origin / Target State Emblem Marker */}
        <g transform={`translate(${homePin.x}, ${Math.max(115, homePin.y - 24)})`} className="pointer-events-none">
          <circle
            r="18"
            fill={palettes.player.darkHex}
            stroke="#FFFFFF"
            strokeWidth="2.8"
          />
          <text
            y="6"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{ fontSize: '17px', fontWeight: 700 }}
          >
            {homeSymbolGlyph}
          </text>
          <rect
            x="-78"
            y="-40"
            width="156"
            height="19"
            rx="6"
            fill="#0F172A"
            fillOpacity="0.92"
          />
          <text
            y="-27"
            textAnchor="middle"
            fill="#FFFFFF"
            style={{ fontSize: '9.5px', fontWeight: 700, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {(targetStateName && targetStateName !== profile.stateName
              ? targetStateName
              : `${profile.districtName}, ${profile.stateName}`
            ).slice(0, 24)}
          </text>
        </g>
      </svg>
    </div>
  );
};
