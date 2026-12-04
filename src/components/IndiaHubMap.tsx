import React from 'react';
import { CAMPAIGN_MAPS, PAN_INDIA_HUB_POLYGONS } from '../data/indianMaps';
import { getFactionPalettes } from '../data/indianProfiles';
import { FestiveEventId, PlayerProfile } from '../types/game';

interface IndiaHubMapProps {
  profile: PlayerProfile;
  selectedLevel: number;
  onSelectLevel: (levelNumber: number) => void;
}

const LEVEL_STATE_MAPPING: Record<number, string[]> = {
  1: ['kerala', 'tamilnadu'],
  2: ['karnataka', 'andhra', 'telangana', 'maharashtra'],
  3: ['gujarat', 'rajasthan'],
  4: ['punjab_hp', 'jk', 'up'],
  5: ['bihar', 'bengal', 'odisha', 'assam_ne'],
  6: ['mp'],
};

const LEVEL_PIN_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 345, y: 868 },
  2: { x: 325, y: 660 },
  3: { x: 205, y: 440 },
  4: { x: 390, y: 295 },
  5: { x: 635, y: 420 },
  6: { x: 380, y: 470 },
};

function getFestivalTint(festival: FestiveEventId): string {
  if (festival === 'DIWALI') return '#F59E0B';
  if (festival === 'HOLI') return '#EC4899';
  if (festival === 'HARVEST') return '#10B981';
  return '#3B82F6';
}

export const IndiaHubMap: React.FC<IndiaHubMapProps> = ({
  profile,
  selectedLevel,
  onSelectLevel,
}) => {
  const palettes = getFactionPalettes(profile.playerColorKey);
  const playerColor = palettes.player.baseHex;
  const playerLight = palettes.player.lightHex;
  const rivalColor = palettes.rival_1.baseHex;
  const festivalColor = getFestivalTint(profile.activeFestival);

  const getPolygonFill = (stateId: string): string => {
    for (let lvl = 1; lvl <= 6; lvl++) {
      if (LEVEL_STATE_MAPPING[lvl]?.includes(stateId)) {
        if (lvl < profile.levelUnlocked) return playerLight;
        if (lvl === selectedLevel) return playerColor;
        if (lvl === profile.levelUnlocked) return rivalColor;
        return '#94A3B8';
      }
    }
    return '#94A3B8';
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-4">
      <svg
        viewBox="40 20 760 940"
        className="w-full h-full max-h-[620px] drop-shadow-[0_12px_20px_rgba(15,23,42,0.12)]"
        role="img"
        aria-label="Map of India campaign regions"
      >
        <defs>
          <radialGradient id="festiveGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={festivalColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={festivalColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {profile.activeFestival !== 'NONE' && (
          <circle cx="410" cy="490" r="380" fill="url(#festiveGlow)" />
        )}

        {/* Partitioned Indian States */}
        {PAN_INDIA_HUB_POLYGONS.map((st) => {
          const pts = st.polygon.map((p) => `${p.x},${p.y}`).join(' ');
          const fill = getPolygonFill(st.id);
          return (
            <g key={st.id}>
              <polygon
                points={pts}
                fill={fill}
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinejoin="round"
                className="transition-colors duration-300"
              />
              <text
                x={st.center.x}
                y={st.center.y + 4}
                textAnchor="middle"
                className="pointer-events-none select-none fill-slate-900/60 font-semibold"
                style={{ fontSize: '12px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {st.label}
              </text>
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
                  r="30"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
              )}
              <circle
                r="22"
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
                strokeWidth="3.5"
              />
              <text
                y="6"
                textAnchor="middle"
                fill="#FFFFFF"
                style={{ fontSize: '16px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}
              >
                {m.levelNumber}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
