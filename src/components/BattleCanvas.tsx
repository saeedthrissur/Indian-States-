import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  Hand,
  MessageCircle,
  Minus,
  Plane,
  Plus,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { t } from '../data/i18n';
import {
  getBulletSymbolGlyph,
  getDistrictSymbolGlyph,
  getEffectiveCommanders,
  getFactionPalettes,
} from '../data/indianProfiles';
import {
  areAlliedFactions,
  BattleSimulationState,
  dispatchFromNodes,
  findNodeAtPoint,
  formatTroopCount,
  stepBattleSimulation,
  triggerAbility,
  triggerEmote,
} from '../engine/gameEngine';
import { indianAudio } from '../engine/indianAudio';
import { multiplayerClient } from '../services/multiplayerClient';
import {
  ActiveAbilityType,
  EmoteType,
  FactionId,
  FactionPalette,
  FestiveEventId,
  ForeignAidTargetMode,
  PlayerProfile,
  Point,
  PolygonMapNode,
} from '../types/game';

interface BattleCanvasProps {
  initialState: BattleSimulationState;
  profile: PlayerProfile;
  onToggleAudio: () => void;
  onChangeForeignAidMode?: (mode: ForeignAidTargetMode) => void;
  onRequestExit: () => void;
  onBattleComplete: (result: {
    won: boolean;
    captured: number;
    eliminated: number;
    durationSec: number;
  }) => void;
}

const EMOTE_SYMBOLS: Record<EmoteType, string> = {
  FIRE: '🔥',
  ANGRY: '😤',
  SHOCKED: '😮',
  HAPPY: '😄',
  CLAP: '👏',
};

function mixHexWithWhite(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const nr = Math.round(r + (255 - r) * amount);
  const ng = Math.round(g + (255 - g) * amount);
  const nb = Math.round(b + (255 - b) * amount);
  return `rgb(${nr}, ${ng}, ${nb})`;
}

function getFestivalBg(festival: FestiveEventId): string {
  if (festival === 'EID') return '#E7F0EC';
  if (festival === 'CHRISTMAS') return '#ECF0F3';
  if (festival === 'GURPURAB') return '#EFECE4';
  if (festival === 'BUDDHA_PURNIMA') return '#E8EEF6';
  if (festival === 'DIWALI') return '#ECE9E2';
  if (festival === 'HOLI') return '#EDEBF2';
  if (festival === 'HARVEST') return '#E8EFEA';
  return '#E9EDF2';
}

export const BattleCanvas: React.FC<BattleCanvasProps> = ({
  initialState,
  profile,
  onToggleAudio,
  onChangeForeignAidMode,
  onRequestExit,
  onBattleComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<BattleSimulationState>(initialState);
  const finishedRef = useRef(false);

  // Drag & tap interaction state stored in refs for zero-latency 60fps pointer tracking
  const dragRef = useRef<{
    active: boolean;
    startNodeId: string | null;
    startVirtual: Point;
    queuedSourceIds: string[];
    pointerVirtual: Point;
    hoverTargetId: string | null;
    movedDistance: number;
  }>({
    active: false,
    startNodeId: null,
    startVirtual: { x: 0, y: 0 },
    queuedSourceIds: [],
    pointerVirtual: { x: 0, y: 0 },
    hoverTargetId: null,
    movedDistance: 0,
  });

  // Lightweight React HUD snapshots updated at ~8fps
  const [hudState, setHudState] = useState<{
    dominance: Array<{ factionId: FactionId; pct: number; color: string }>;
    abilityCharge: number;
    selectedDistrictLabel: string | null;
    rivalCharges: Array<{
      factionId: FactionId;
      name: string;
      charge: number;
      ability: ActiveAbilityType;
      color: string;
      isAlly: boolean;
      symbolGlyph: string;
    }>;
    showTutorialHint: boolean;
    speedActive: boolean;
    remainingSec: number | null;
  }>({
    dominance: [],
    abilityCharge: 0.4,
    selectedDistrictLabel: null,
    rivalCharges: [],
    showTutorialHint: initialState.map.levelNumber <= 2,
    speedActive: false,
    remainingSec: initialState.map.timeLimitSec ?? null,
  });

  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panMode, setPanMode] = useState(false);

  // Refs synced with React state for zero-latency 60fps canvas rendering & hit-testing
  const zoomRef = useRef(1);
  const panRef = useRef<Point>({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, Point>>(new Map());
  const pinchStateRef = useRef<{
    dist: number;
    mid: Point;
    startZoom: number;
    startPan: Point;
  } | null>(null);
  const singlePanRef = useRef<{
    active: boolean;
    startClient: Point;
    startPan: Point;
  } | null>(null);

  const computeBattleTransform = (
    cw: number,
    ch: number,
    vw: number,
    vh: number,
    zoom: number,
    pan: Point
  ) => {
    const padX = 24;
    const padTop = 74;
    const padBottom = 88;
    const availW = Math.max(100, cw - padX * 2);
    const availH = Math.max(100, ch - padTop - padBottom);
    const baseScale = Math.min(availW / vw, availH / vh);
    const scale = baseScale * zoom;
    const maxPanX = Math.max(40, vw * scale * 0.48);
    const maxPanY = Math.max(40, vh * scale * 0.48);
    const clampedPanX = Math.max(-maxPanX, Math.min(maxPanX, pan.x));
    const clampedPanY = Math.max(-maxPanY, Math.min(maxPanY, pan.y));
    const offsetX = (cw - vw * scale) / 2 + clampedPanX;
    const offsetY = padTop + (availH - vh * scale) / 2 + clampedPanY;
    return { scale, offsetX, offsetY, clampedPanX, clampedPanY, maxPanX, maxPanY };
  };

  const applyZoom = (next: number) => {
    const clamped = Math.max(1, Math.min(3.2, Number(next.toFixed(2))));
    zoomRef.current = clamped;
    if (clamped <= 1.02) {
      panRef.current = { x: 0, y: 0 };
      setPanMode(false);
    }
    setZoomLevel(clamped);
  };

  const nudgePan = (dx: number, dy: number) => {
    const nextX = panRef.current.x + dx;
    const nextY = panRef.current.y + dy;
    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const tRes = computeBattleTransform(
        rect.width,
        rect.height,
        simRef.current.map.viewBox.width,
        simRef.current.map.viewBox.height,
        zoomRef.current,
        { x: nextX, y: nextY }
      );
      panRef.current = { x: tRes.clampedPanX, y: tRes.clampedPanY };
    } else {
      panRef.current = { x: nextX, y: nextY };
    }
  };

  const resetCamera = () => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    setZoomLevel(1);
    setPanMode(false);
  };

  const palettes = useMemo(
    () => getFactionPalettes(profile, initialState.participants),
    [profile, initialState.participants]
  );

  const effectiveCommanders = getEffectiveCommanders(profile, initialState.isOnlineMultiplayer);
  const general =
    effectiveCommanders.find((g) => g.id === profile.equippedGeneralId) ?? effectiveCommanders[0];

  // Register incoming live multiplayer commands if this is an online match
  useEffect(() => {
    if (!initialState.isOnlineMultiplayer) return;
    multiplayerClient.setListeners({
      onRemoteDispatch: ({ factionId, sourceNodeIds, targetNodeId }) => {
        dispatchFromNodes(simRef.current, factionId, sourceNodeIds, targetNodeId);
      },
      onRemoteAbility: ({ factionId, abilityType }) => {
        simRef.current.abilityCharge[factionId] = 1;
        triggerAbility(simRef.current, factionId, abilityType);
      },
      onRemoteEmote: ({ factionId, emote }) => {
        triggerEmote(simRef.current, factionId, emote);
      },
    });
  }, [initialState.isOnlineMultiplayer]);

  // Main 60fps Simulation & Rendering Loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const getTransform = (canvasWidth: number, canvasHeight: number) => {
      const vw = simRef.current.map.viewBox.width;
      const vh = simRef.current.map.viewBox.height;
      const t = computeBattleTransform(
        canvasWidth,
        canvasHeight,
        vw,
        vh,
        zoomRef.current,
        panRef.current
      );
      panRef.current = { x: t.clampedPanX, y: t.clampedPanY };
      return { scale: t.scale, offsetX: t.offsetX, offsetY: t.offsetY };
    };

    const drawPolygon = (ctx: CanvasRenderingContext2D, pts: Point[]) => {
      if (pts.length === 0) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
    };

    const drawEmblem = (
      ctx: CanvasRenderingContext2D,
      node: PolygonMapNode,
      palette: FactionPalette,
      elapsedSec: number,
      isSelected: boolean
    ) => {
      const { x, y } = node.center;
      ctx.save();
      ctx.translate(x, y - 4);

      const state = simRef.current;
      const isAllyNode =
        node.ownerId !== state.localFactionId &&
        node.ownerId !== 'neutral' &&
        areAlliedFactions(state, node.ownerId, state.localFactionId);

      // Selected District Ring (for Foreign Aid targeting & tap-to-dispatch)
      if (isSelected && node.ownerId === state.localFactionId) {
        const pulse = 32 + Math.sin(elapsedSec * 5) * 1.8;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, pulse, 0, Math.PI * 2);
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.restore();
      } else if (isAllyNode) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#16A34A';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }

      // Shield glow ring if fortified
      if (node.shieldUntil > elapsedSec) {
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }

      if (node.structureType === 'turret_base') {
        // Hexagonal Radar Turret Fort
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const rx = Math.cos(a) * 21;
          const ry = Math.sin(a) * 21;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fillStyle = node.ownerId === 'neutral' ? '#64748B' : palette.darkHex;
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Rotating turret barrel
        const hazard = simRef.current.hazards.find(
          (h) => h.associatedNodeId === node.id && h.type === 'RADAR_TURRET'
        );
        const angle = hazard ? hazard.scanAngle : 0;
        ctx.rotate(angle);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-5, -5, 20, 10);
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#E2E8F0';
        ctx.fill();
        ctx.restore();
        return;
      }

      if (node.ownerId === 'neutral') {
        ctx.beginPath();
        ctx.arc(0, 0, 16.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#CBD5E1';
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Large, unmistakable Owned District Citadel Badge displaying the faction's chosen Symbol/Emoji
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 21.5, 0, Math.PI * 2);
      ctx.fillStyle = palette.darkHex;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, 21.5, 0, Math.PI * 2);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = isAllyNode ? '#86EFAC' : '#FFFFFF';
      ctx.stroke();

      const symbolGlyph = getDistrictSymbolGlyph(
        palette.districtSymbol,
        palette.customDistrictEmoji
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 21px "Plus Jakarta Sans", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbolGlyph, 0, 1);

      // Subtle festive halo for Diwali / Eid / Christmas / Gurpurab
      if (
        simRef.current.festival === 'DIWALI' ||
        simRef.current.festival === 'EID' ||
        simRef.current.festival === 'GURPURAB' ||
        simRef.current.festival === 'CHRISTMAS'
      ) {
        const pulse = 0.65 + 0.35 * Math.sin(elapsedSec * 5 + x);
        ctx.beginPath();
        ctx.arc(0, -21, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fillStyle =
          simRef.current.festival === 'EID'
            ? '#34D399'
            : simRef.current.festival === 'CHRISTMAS'
              ? '#F87171'
              : '#FDE047';
        ctx.fill();
      }

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const state = simRef.current;

      if (!finishedRef.current) {
        stepBattleSimulation(state, dt, general.speedBonus, {
          onCapture: (_nodeId, newOwner) => {
            indianAudio.playCapture(newOwner === state.localFactionId);
          },
          onTurretShot: () => {
            indianAudio.playTurretShot();
          },
          onAbilityTriggered: (ownerId) => {
            if (ownerId === state.localFactionId) indianAudio.playAbility();
          },
        });

        if (state.winnerFactionId && !finishedRef.current) {
          finishedRef.current = true;
          const won = state.winnerFactionId === state.localFactionId;
          if (won) indianAudio.playVictory();
          else indianAudio.playDefeat();
          onBattleComplete({
            won,
            captured: state.stats.playerCaptured,
            eliminated: state.stats.playerEliminated,
            durationSec: Math.round(state.elapsedSec),
          });
        }
      }

      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = container.getBoundingClientRect();
        const cw = rect.width;
        const ch = rect.height;

        if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
          canvas.width = Math.round(cw * dpr);
          canvas.height = Math.round(ch * dpr);
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          // 1. Clean cartographic sea backdrop
          ctx.fillStyle = getFestivalBg(state.festival);
          ctx.fillRect(0, 0, cw, ch);

          // Subtle cartographic grid lines
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx < cw; gx += 48) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, ch);
            ctx.stroke();
          }
          for (let gy = 0; gy < ch; gy += 48) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(cw, gy);
            ctx.stroke();
          }

          const { scale, offsetX, offsetY } = getTransform(cw, ch);
          ctx.translate(offsetX, offsetY);
          ctx.scale(scale, scale);

          // 2. Soft drop shadow beneath the territory landmass
          ctx.save();
          ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
          for (const node of state.nodes) {
            const rings = node.extraPolygons
              ? [node.polygon, ...node.extraPolygons]
              : [node.polygon];
            for (const ring of rings) {
              drawPolygon(ctx, ring);
              ctx.fillStyle = '#CBD5E1';
              ctx.fill();
            }
          }
          ctx.restore();

          // 3. Draw Partitioned Territory Polygons with Garrison-Based Saturation Shading
          for (const node of state.nodes) {
            const pal = palettes[node.ownerId];
            const rings = node.extraPolygons
              ? [node.polygon, ...node.extraPolygons]
              : [node.polygon];

            const strengthRatio = Math.min(1, node.troopCount / Math.max(40, node.maxNativeCap));
            const lightenAmt = (1 - strengthRatio) * 0.42;
            const fillColor =
              node.ownerId === 'neutral' ? pal.baseHex : mixHexWithWhite(pal.baseHex, lightenAmt);

            for (const ring of rings) {
              drawPolygon(ctx, ring);
              ctx.fillStyle = fillColor;
              ctx.fill();

              if (node.captureFlash > 0) {
                ctx.fillStyle = `rgba(255, 255, 255, ${node.captureFlash * 0.42})`;
                ctx.fill();
              }

              // Crisp white territory borders
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2.2;
              ctx.lineJoin = 'round';
              ctx.stroke();
            }

            // Clear district name pill-free label below garrison
            ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 3.2;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.strokeText(node.label, node.center.x, node.center.y + 46);
            ctx.fillStyle =
              node.ownerId === 'neutral' ? 'rgba(30,41,59,0.72)' : 'rgba(15,23,42,0.88)';
            ctx.fillText(node.label, node.center.x, node.center.y + 46);
          }

          // 4. Slow-Moving Viscous Fields & Radar Turret Perimeters
          for (const zone of state.hazards) {
            if (zone.type === 'SLOW_FIELD') {
              ctx.save();
              ctx.beginPath();
              ctx.arc(zone.center.x, zone.center.y, zone.radius, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(220, 38, 38, 0.12)';
              ctx.fill();
              ctx.setLineDash([7, 6]);
              ctx.strokeStyle = 'rgba(220, 38, 38, 0.62)';
              ctx.lineWidth = 2.2;
              ctx.stroke();
              ctx.setLineDash([]);

              ctx.save();
              ctx.clip();
              ctx.fillStyle = 'rgba(185, 28, 28, 0.34)';
              const scrollY = (state.elapsedSec * 22) % 28;
              for (let ax = zone.center.x - zone.radius; ax <= zone.center.x + zone.radius; ax += 28) {
                for (
                  let ay = zone.center.y - zone.radius - 28 + scrollY;
                  ay <= zone.center.y + zone.radius + 28;
                  ay += 28
                ) {
                  ctx.beginPath();
                  ctx.moveTo(ax, ay + 10);
                  ctx.lineTo(ax - 6, ay + 2);
                  ctx.lineTo(ax - 2.5, ay + 2);
                  ctx.lineTo(ax - 2.5, ay - 6);
                  ctx.lineTo(ax + 2.5, ay - 6);
                  ctx.lineTo(ax + 2.5, ay + 2);
                  ctx.lineTo(ax + 6, ay + 2);
                  ctx.closePath();
                  ctx.fill();
                }
              }
              ctx.restore();

              // Crisp Slow Zone text indicator so players can read tactical slow areas clearly
              ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.lineWidth = 3;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
              const slowLabel = t(profile.language, 'slowZoneLabel').toUpperCase();
              ctx.strokeText(slowLabel, zone.center.x, zone.center.y);
              ctx.fillStyle = '#B91C1C';
              ctx.fillText(slowLabel, zone.center.x, zone.center.y);

              ctx.restore();
            } else if (zone.type === 'RADAR_TURRET') {
              const ownerId = zone.associatedNodeId
                ? (state.nodes.find((n) => n.id === zone.associatedNodeId)?.ownerId ?? 'neutral')
                : 'neutral';
              const pal = palettes[ownerId];

              ctx.save();
              ctx.beginPath();
              ctx.arc(zone.center.x, zone.center.y, zone.radius, 0, Math.PI * 2);
              ctx.setLineDash([10, 8]);
              ctx.strokeStyle = ownerId === 'neutral' ? 'rgba(71, 85, 105, 0.55)' : pal.darkHex;
              ctx.lineWidth = 2.4;
              ctx.stroke();
              ctx.setLineDash([]);

              ctx.beginPath();
              ctx.moveTo(zone.center.x, zone.center.y);
              ctx.arc(
                zone.center.x,
                zone.center.y,
                zone.radius,
                zone.scanAngle - 0.35,
                zone.scanAngle
              );
              ctx.closePath();
              ctx.fillStyle =
                ownerId === 'neutral'
                  ? 'rgba(100, 116, 139, 0.11)'
                  : 'rgba(37, 99, 235, 0.11)';
              ctx.fill();
              ctx.restore();
            }
          }

          // 5. Drag Selection Preview (Multi-Base Converging Arrows)
          if (dragRef.current.active && dragRef.current.queuedSourceIds.length > 0) {
            const targetNode = dragRef.current.hoverTargetId
              ? state.nodes.find((n) => n.id === dragRef.current.hoverTargetId)
              : null;
            const endPt = targetNode ? targetNode.center : dragRef.current.pointerVirtual;
            const playerPal = palettes[state.localFactionId];

            for (const srcId of dragRef.current.queuedSourceIds) {
              const src = state.nodes.find((n) => n.id === srcId);
              if (!src) continue;

              ctx.beginPath();
              ctx.arc(src.center.x, src.center.y - 4, 28, 0, Math.PI * 2);
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 4;
              ctx.stroke();

              const dx = endPt.x - src.center.x;
              const dy = endPt.y - src.center.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 20) {
                const ang = Math.atan2(dy, dx);
                ctx.save();
                ctx.strokeStyle = playerPal.darkHex;
                ctx.globalAlpha = 0.72;
                ctx.lineWidth = 10;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(src.center.x, src.center.y);
                ctx.lineTo(endPt.x - Math.cos(ang) * 16, endPt.y - Math.sin(ang) * 16);
                ctx.stroke();

                ctx.translate(endPt.x, endPt.y);
                ctx.rotate(ang);
                ctx.fillStyle = playerPal.darkHex;
                ctx.beginPath();
                ctx.moveTo(4, 0);
                ctx.lineTo(-18, -12);
                ctx.lineTo(-18, 12);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
            }

            if (targetNode && !dragRef.current.queuedSourceIds.includes(targetNode.id)) {
              const targetIsFriendly = areAlliedFactions(
                state,
                targetNode.ownerId,
                state.localFactionId
              );
              ctx.beginPath();
              ctx.arc(targetNode.center.x, targetNode.center.y - 4, 36, 0, Math.PI * 2);
              ctx.fillStyle = targetIsFriendly
                ? 'rgba(34, 197, 94, 0.26)'
                : 'rgba(239, 68, 68, 0.26)';
              ctx.fill();
              ctx.strokeStyle = targetIsFriendly ? '#16A34A' : '#DC2626';
              ctx.lineWidth = 3.2;
              ctx.stroke();
            }
          }

          // 6. Active Marching Missiles / Bullets / Units (Large, Glowing & Unmistakable)
          for (const u of state.units) {
            const pal = palettes[u.ownerId];
            const glyph = getBulletSymbolGlyph(pal.bulletSymbol, pal.customBulletEmoji);
            const isDart = pal.bulletSymbol === 'DART';
            const isRocket =
              pal.bulletSymbol === 'MISSILE_ROCKET' && !pal.customBulletEmoji;

            // Tapered glowing comet motion trail behind flying missile/unit
            const tailLen =
              state.speedSurgeUntil[u.ownerId] > state.elapsedSec ? 28 : 20;
            const tx = u.position.x - u.velocity.x * tailLen;
            const ty = u.position.y - u.velocity.y * tailLen;
            ctx.save();
            const grad = ctx.createLinearGradient(tx, ty, u.position.x, u.position.y);
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(1, pal.bulletColorHex);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(u.position.x, u.position.y);
            ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.translate(u.position.x, u.position.y);
            if (isDart) {
              ctx.rotate(u.angle);
            } else if (isRocket) {
              // Rocket emoji 🚀 points at -45deg (top-right), rotate +PI/4 so nose points straight along trajectory
              ctx.rotate(u.angle + Math.PI / 4);
            }

            // Large high-contrast contrast badge so every flying missile/symbol stands out crisply
            ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(0, 0, 11.2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.lineWidth = 2.4;
            ctx.strokeStyle = pal.bulletColorHex;
            ctx.stroke();

            // Crisp Missile / Bullet / Emoji Symbol
            ctx.fillStyle = pal.bulletColorHex;
            ctx.font = '800 15.5px "Plus Jakarta Sans", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(glyph, 0, 0.5);

            ctx.restore();
          }

          // 7. Radar Turret Laser Tracers
          for (const tr of state.tracers) {
            const alpha = 1 - (state.elapsedSec - tr.createdAt) / tr.duration;
            ctx.save();
            ctx.strokeStyle = tr.color;
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(tr.from.x, tr.from.y);
            ctx.lineTo(tr.to.x, tr.to.y);
            ctx.stroke();
            ctx.restore();
          }

          // 8. Node Emblems, Troop Counters, Cap Pause (||) & Boost Badges (↑)
          for (const node of state.nodes) {
            const pal = palettes[node.ownerId];
            drawEmblem(
              ctx,
              node,
              pal,
              state.elapsedSec,
              state.selectedNodeId === node.id
            );

            const troopText = formatTroopCount(node.troopCount);
            ctx.font = '800 18px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
            ctx.strokeText(troopText, node.center.x, node.center.y + 27);
            ctx.fillStyle = '#0F172A';
            ctx.fillText(troopText, node.center.x, node.center.y + 27);

            if (node.ownerId !== 'neutral' && node.troopCount >= node.maxNativeCap) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(node.center.x + 15, node.center.y + 5, 11, 11);
              ctx.fillStyle = '#0F172A';
              ctx.fillRect(node.center.x + 17.5, node.center.y + 7, 2.2, 7);
              ctx.fillRect(node.center.x + 21.5, node.center.y + 7, 2.2, 7);
            } else if (
              node.ownerId === state.localFactionId &&
              state.boosters.doubleProduction
            ) {
              ctx.fillStyle = '#2563EB';
              ctx.beginPath();
              ctx.moveTo(node.center.x + 20, node.center.y + 6);
              ctx.lineTo(node.center.x + 25, node.center.y + 13);
              ctx.lineTo(node.center.x + 15, node.center.y + 13);
              ctx.closePath();
              ctx.fill();
            }
          }

          // 9. Foreign Aid Transport Planes
          for (const plane of state.airdrops) {
            const px = plane.start.x + (plane.end.x - plane.start.x) * plane.progress;
            const py = plane.start.y + (plane.end.y - plane.start.y) * plane.progress;
            const ang = Math.atan2(plane.end.y - plane.start.y, plane.end.x - plane.start.x);
            const pal = palettes[plane.ownerId];

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang);
            ctx.shadowColor = 'rgba(15,23,42,0.28)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 12;

            ctx.fillStyle = pal.baseHex;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(28, 0);
            ctx.lineTo(6, -6);
            ctx.lineTo(-4, -30);
            ctx.lineTo(-14, -30);
            ctx.lineTo(-8, -6);
            ctx.lineTo(-24, -4);
            ctx.lineTo(-30, -14);
            ctx.lineTo(-35, -14);
            ctx.lineTo(-30, 0);
            ctx.lineTo(-35, 14);
            ctx.lineTo(-30, 14);
            ctx.lineTo(-24, 4);
            ctx.lineTo(-8, 6);
            ctx.lineTo(-14, 30);
            ctx.lineTo(-4, 30);
            ctx.lineTo(6, 6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // 9b. Descending Foreign Aid Parachutes
          for (const para of state.parachutes) {
            const pal = palettes[para.ownerId];
            const curY = para.startY + (para.targetPoint.y - para.startY) * para.progress;
            const swayX = para.targetPoint.x + Math.sin(para.progress * Math.PI * 3) * 9;

            ctx.save();
            ctx.translate(swayX, curY);

            // Ground target ring indicator
            ctx.save();
            ctx.translate(para.targetPoint.x - swayX, para.targetPoint.y - curY);
            ctx.beginPath();
            ctx.arc(0, 0, 22 * (1 - para.progress * 0.4), 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(22, 163, 74, 0.45)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();

            // Parachute suspension lines
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-14, -18);
            ctx.lineTo(-5, -2);
            ctx.moveTo(14, -18);
            ctx.lineTo(5, -2);
            ctx.moveTo(0, -21);
            ctx.lineTo(0, -2);
            ctx.stroke();

            // Parachute canopy dome
            ctx.beginPath();
            ctx.arc(0, -18, 15, Math.PI, 0, false);
            ctx.closePath();
            ctx.fillStyle = pal.baseHex;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#FFFFFF';
            ctx.stroke();

            // Supply crate
            ctx.fillStyle = '#F59E0B';
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.8;
            ctx.fillRect(-7, -3, 14, 12);
            ctx.strokeRect(-7, -3, 14, 12);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 10px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('+', 0, 3);

            ctx.restore();
          }

          // 10. Capture & Festive Particle Bursts
          for (const p of state.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 10b. Floating Aid & Bonus Texts
          for (const ft of state.floatingTexts) {
            const age = state.elapsedSec - ft.createdAt;
            const alpha = age > 1.2 ? Math.max(0, (1.8 - age) / 0.6) : 1;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = '800 15px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = '#FFFFFF';
            ctx.strokeText(ft.text, ft.x, ft.y - age * 22);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y - age * 22);
            ctx.restore();
          }

          // 11. Floating Reaction Emotes above Territory Hubs
          for (const em of state.emotes) {
            const age = state.elapsedSec - em.createdAt;
            const lift = age * 14;
            const alpha = age > 2.0 ? Math.max(0, (2.6 - age) / 0.6) : 1;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(15,23,42,0.18)';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(em.position.x, em.position.y - lift, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(EMOTE_SYMBOLS[em.emote], em.position.x, em.position.y - lift + 1);
            ctx.restore();
          }

          // 12. First-level Guided Drag Hint Animation
          if (state.map.levelNumber === 1 && state.stats.playerCaptured === 0) {
            const pNode = state.nodes.find((n) => n.ownerId === state.localFactionId);
            const nNode = state.nodes.find((n) => n.ownerId === 'neutral');
            if (pNode && nNode) {
              const tCycle = (state.elapsedSec * 0.75) % 1;
              const hx = pNode.center.x + (nNode.center.x - pNode.center.x) * tCycle;
              const hy = pNode.center.y + (nNode.center.y - pNode.center.y) * tCycle;
              ctx.save();
              ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
              ctx.lineWidth = 4;
              ctx.setLineDash([8, 6]);
              ctx.beginPath();
              ctx.moveTo(pNode.center.x, pNode.center.y);
              ctx.lineTo(nNode.center.x, nNode.center.y);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.arc(hx, hy, 13, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255,255,255,0.92)';
              ctx.fill();
              ctx.strokeStyle = '#2563EB';
              ctx.lineWidth = 3;
              ctx.stroke();
              ctx.restore();
            }
          }

          ctx.restore();
        }
      }

      // Update React HUD snapshot ~8 times/sec
      hudTimer += dt;
      if (hudTimer >= 0.12) {
        hudTimer = 0;
        const counts: Record<FactionId, number> = {
          player: 0,
          rival_1: 0,
          rival_2: 0,
          rival_3: 0,
          neutral: 0,
        };
        for (const n of state.nodes) counts[n.ownerId] += 1;
        const total = Math.max(1, state.nodes.length);

        const order: FactionId[] = [
          state.localFactionId,
          ...(['player', 'rival_1', 'rival_2', 'rival_3'] as FactionId[]).filter(
            (f) => f !== state.localFactionId
          ),
          'neutral',
        ];
        const dominance = order
          .filter((fid) => counts[fid] > 0)
          .map((fid) => ({
            factionId: fid,
            pct: (counts[fid] / total) * 100,
            color: palettes[fid].baseHex,
          }));

        const rivalCharges = state.participants
          .filter((p) => p.factionId !== state.localFactionId)
          .filter((p) => counts[p.factionId] > 0)
          .map((p) => ({
            factionId: p.factionId,
            name: p.displayName,
            charge: state.abilityCharge[p.factionId] ?? 0,
            ability: p.equippedAbility,
            color: palettes[p.factionId].baseHex,
            isAlly: areAlliedFactions(state, p.factionId, state.localFactionId),
            symbolGlyph: getDistrictSymbolGlyph(p.districtSymbol, p.customDistrictEmoji),
          }));

        const selNode = state.selectedNodeId
          ? state.nodes.find((n) => n.id === state.selectedNodeId)
          : null;

        setHudState({
          dominance,
          abilityCharge: state.abilityCharge[state.localFactionId] ?? 0,
          selectedDistrictLabel: selNode?.label ?? null,
          rivalCharges,
          showTutorialHint: state.map.levelNumber <= 2 && state.stats.playerCaptured < 2,
          speedActive: state.speedSurgeUntil[state.localFactionId] > state.elapsedSec,
          remainingSec: state.map.timeLimitSec
            ? Math.max(0, Math.ceil(state.map.timeLimitSec - state.elapsedSec))
            : null,
        });
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [general.speedBonus, onBattleComplete, palettes]);

  // Convert client pointer coordinates to virtual 800x960 map space
  const toVirtualCoords = (clientX: number, clientY: number): Point | null => {
    const container = containerRef.current;
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    const t = computeBattleTransform(
      rect.width,
      rect.height,
      simRef.current.map.viewBox.width,
      simRef.current.map.viewBox.height,
      zoomRef.current,
      panRef.current
    );
    return {
      x: (clientX - rect.left - t.offsetX) / t.scale,
      y: (clientY - rect.top - t.offsetY) / t.scale,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    indianAudio.unlockAndStartMusic();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch zoom & drag pan
    if (activePointersRef.current.size === 2) {
      dragRef.current.active = false;
      singlePanRef.current = null;
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      pinchStateRef.current = {
        dist,
        mid,
        startZoom: zoomRef.current,
        startPan: { ...panRef.current },
      };
      return;
    }

    // Single-finger / mouse Pan Cursor Mode
    if (panMode && activePointersRef.current.size === 1) {
      singlePanRef.current = {
        active: true,
        startClient: { x: e.clientX, y: e.clientY },
        startPan: { ...panRef.current },
      };
      return;
    }

    const pt = toVirtualCoords(e.clientX, e.clientY);
    if (!pt) return;

    const hit = findNodeAtPoint(simRef.current.nodes, pt);
    const localFid = simRef.current.localFactionId;

    if (hit && hit.ownerId === localFid) {
      simRef.current.selectedNodeId = hit.id;
      dragRef.current = {
        active: true,
        startNodeId: hit.id,
        startVirtual: pt,
        queuedSourceIds: [hit.id],
        pointerVirtual: pt,
        hoverTargetId: hit.id,
        movedDistance: 0,
      };
      indianAudio.playSelectNode();
    } else if (hit && simRef.current.selectedNodeId) {
      // Tap-target after selecting an owned district
      const sel = simRef.current.selectedNodeId;
      if (sel !== hit.id) {
        const ok = dispatchFromNodes(simRef.current, localFid, [sel], hit.id);
        if (ok) {
          indianAudio.playDispatch();
          if (simRef.current.isOnlineMultiplayer) {
            multiplayerClient.sendDispatch(localFid, [sel], hit.id);
          }
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointersRef.current.size === 2 && pinchStateRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const newDist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const newMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const ratio = newDist / pinchStateRef.current.dist;
      const nextZoom = Math.max(
        1,
        Math.min(3.2, Number((pinchStateRef.current.startZoom * ratio).toFixed(2)))
      );
      zoomRef.current = nextZoom;
      setZoomLevel(nextZoom);

      const dx = newMid.x - pinchStateRef.current.mid.x;
      const dy = newMid.y - pinchStateRef.current.mid.y;
      panRef.current = {
        x: pinchStateRef.current.startPan.x + dx,
        y: pinchStateRef.current.startPan.y + dy,
      };
      return;
    }

    if (singlePanRef.current?.active) {
      const dx = e.clientX - singlePanRef.current.startClient.x;
      const dy = e.clientY - singlePanRef.current.startClient.y;
      panRef.current = {
        x: singlePanRef.current.startPan.x + dx,
        y: singlePanRef.current.startPan.y + dy,
      };
      return;
    }

    if (!dragRef.current.active) return;
    const pt = toVirtualCoords(e.clientX, e.clientY);
    if (!pt) return;

    dragRef.current.movedDistance = Math.max(
      dragRef.current.movedDistance,
      Math.hypot(pt.x - dragRef.current.startVirtual.x, pt.y - dragRef.current.startVirtual.y)
    );
    dragRef.current.pointerVirtual = pt;
    const hit = findNodeAtPoint(simRef.current.nodes, pt);

    if (hit) {
      dragRef.current.hoverTargetId = hit.id;
      if (
        hit.ownerId === simRef.current.localFactionId &&
        !dragRef.current.queuedSourceIds.includes(hit.id)
      ) {
        dragRef.current.queuedSourceIds.push(hit.id);
        indianAudio.playSelectNode();
      }
    } else {
      dragRef.current.hoverTargetId = null;
    }
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (e) {
      activePointersRef.current.delete(e.pointerId);
    } else {
      activePointersRef.current.clear();
    }
    if (activePointersRef.current.size < 2) {
      pinchStateRef.current = null;
    }
    if (singlePanRef.current?.active) {
      singlePanRef.current = null;
      return;
    }
    if (!dragRef.current.active) return;
    const { queuedSourceIds, hoverTargetId, startNodeId, movedDistance } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.queuedSourceIds = [];
    dragRef.current.hoverTargetId = null;

    // Simple tap on an owned district keeps it selected (e.g. for Foreign Aid or tap-to-attack)
    if (movedDistance < 12 && hoverTargetId === startNodeId) {
      return;
    }

    if (hoverTargetId && queuedSourceIds.length > 0) {
      const localFid = simRef.current.localFactionId;
      const sources = queuedSourceIds.filter((id) => id !== hoverTargetId);
      if (sources.length > 0) {
        const ok = dispatchFromNodes(simRef.current, localFid, sources, hoverTargetId);
        if (ok) {
          indianAudio.playDispatch();
          if (simRef.current.isOnlineMultiplayer) {
            multiplayerClient.sendDispatch(localFid, sources, hoverTargetId);
          }
        }
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    applyZoom(zoomRef.current + delta);
  };

  const handleActivateAbility = () => {
    const localFid = simRef.current.localFactionId;
    const ok = triggerAbility(
      simRef.current,
      localFid,
      profile.equippedAbility,
      profile.foreignAidTargetMode,
      simRef.current.selectedNodeId
    );
    if (ok) {
      indianAudio.playAbility();
      if (simRef.current.isOnlineMultiplayer) {
        multiplayerClient.sendAbility(localFid, profile.equippedAbility);
      }
    }
  };

  const handleSendEmote = (emote: EmoteType) => {
    const localFid = simRef.current.localFactionId;
    triggerEmote(simRef.current, localFid, emote);
    setEmoteMenuOpen(false);
    indianAudio.playSelectNode();
    if (simRef.current.isOnlineMultiplayer) {
      multiplayerClient.sendEmote(localFid, emote);
    }
  };

  const abilityReady = hudState.abilityCharge >= 0.99;
  const AbilityIcon =
    profile.equippedAbility === 'AIRDROP'
      ? Plane
      : profile.equippedAbility === 'SPEED_SURGE'
        ? Zap
        : Shield;

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden select-none">
      {/* Main Full-Viewport Interactive Vector Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`w-full h-full block game-canvas-touch ${
          panMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
        }`}
      />

      {/* Battle Map Zoom (+/-), Hand Pan Cursor & Directional Arrow Controls */}
      <div className="pointer-events-auto absolute top-20 left-3 z-10 flex flex-col gap-1.5 items-start">
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl shadow-sm p-1">
          <button
            type="button"
            aria-label="Zoom In"
            onClick={() => applyZoom(zoomLevel + 0.35)}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom Out"
            onClick={() => applyZoom(zoomLevel - 0.35)}
            disabled={zoomLevel <= 1}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Toggle Move Map Cursor"
            title={panMode ? 'Switch to Attack Mode' : 'Move Map Window'}
            onClick={() => setPanMode((v) => !v)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
              panMode
                ? 'bg-slate-900 text-white'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
          </button>
          {zoomLevel > 1.02 && (
            <button
              type="button"
              aria-label="Reset Zoom"
              onClick={resetCamera}
              className="w-7 h-7 rounded-lg hover:bg-slate-100 active:scale-95 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Directional Cursor Arrows when zoomed in */}
        {zoomLevel > 1.02 && (
          <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl shadow-sm p-1 grid grid-cols-3 gap-0.5 w-[84px]">
            <div />
            <button
              type="button"
              aria-label="Move Map Up"
              onClick={() => nudgePan(0, 85)}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Map Left"
              onClick={() => nudgePan(85, 0)}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <div className="text-[9px] font-bold text-slate-500 flex items-center justify-center tabular-nums">
              {zoomLevel.toFixed(1)}x
            </div>
            <button
              type="button"
              aria-label="Move Map Right"
              onClick={() => nudgePan(-85, 0)}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Map Down"
              onClick={() => nudgePan(0, -85)}
              className="w-6 h-6 rounded hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <div />
          </div>
        )}
      </div>

      {/* Top HUD Bar: Exit + Dominance Meter + Sound Toggle */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 px-4 pt-3 flex items-center justify-between gap-3">
        <button
          onClick={onRequestExit}
          aria-label="Leave battle"
          className="pointer-events-auto px-3 h-11 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm flex items-center justify-center gap-1 text-slate-700 hover:bg-white active:scale-95 transition cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-xs font-extrabold">{t(profile.language, 'back')}</span>
        </button>

        {/* Territory Dominance Bar */}
        <div className="flex-1 max-w-md flex flex-col items-center gap-1">
          <div className="w-full h-4 rounded-full bg-white p-0.5 shadow-sm border border-slate-200 flex overflow-hidden gap-0.5">
            {hudState.dominance.map((seg) => (
              <div
                key={seg.factionId}
                style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-200"
              />
            ))}
          </div>
          <div className="text-xs font-semibold text-slate-600 flex items-center gap-2">
            <span>{simRef.current.map.fallbackName}</span>
            <span aria-hidden="true">·</span>
            <span>{simRef.current.map.regionLabel}</span>
            {hudState.remainingSec !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-extrabold font-mono tabular-nums px-2 py-0.5 rounded-md ${
                    hudState.remainingSec <= 30
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {String(Math.floor(hudState.remainingSec / 60)).padStart(2, '0')}:
                  {String(hudState.remainingSec % 60).padStart(2, '0')}
                </span>
              </>
            )}
          </div>
        </div>

        <button
          onClick={onToggleAudio}
          aria-label="Toggle music"
          className="pointer-events-auto w-11 h-11 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 hover:bg-white active:scale-95 transition cursor-pointer"
        >
          {profile.musicEnabled ? (
            <Volume2 className="w-5 h-5" />
          ) : (
            <VolumeX className="w-5 h-5 text-slate-400" />
          )}
        </button>
      </div>

      {/* Right-side Rival Power-Up Telemetry */}
      {hudState.rivalCharges.length > 0 && (
        <div className="pointer-events-none absolute top-20 right-3 flex flex-col gap-2">
          {hudState.rivalCharges.map((r) => {
            const RIcon =
              r.ability === 'AIRDROP' ? Plane : r.ability === 'SPEED_SURGE' ? Zap : Shield;
            return (
              <div
                key={r.factionId}
                className="flex items-center gap-2 bg-white/92 backdrop-blur-xs pl-2 pr-2.5 py-1.5 rounded-xl border border-slate-200/80 shadow-xs"
              >
                <div
                  className="relative w-8 h-8 rounded-full flex items-center justify-center text-white"
                  style={{
                    background: `conic-gradient(#F59E0B ${Math.round(r.charge * 360)}deg, #E2E8F0 0deg)`,
                    padding: '2.5px',
                  }}
                >
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center"
                    style={{ backgroundColor: r.color }}
                  >
                    <RIcon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-700 max-w-[115px] truncate flex items-center gap-1">
                    <span>{r.symbolGlyph}</span>
                    <span className="truncate">{r.name}</span>
                  </div>
                  {r.isAlly && (
                    <div className="text-[10px] font-extrabold text-emerald-700 leading-tight">
                      {t(profile.language, 'alliedTeam')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle Tutorial Tip on Levels 1-2 */}
      {hudState.showTutorialHint && (
        <div className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-slate-900/85 text-white text-xs sm:text-sm font-medium shadow-md whitespace-nowrap">
          {simRef.current.map.levelNumber === 1
            ? t(profile.language, 'dragHint1')
            : t(profile.language, 'dragHint2')}
        </div>
      )}

      {/* Bottom Controls: Left Emote Wheel, Right Active Tactical Ability + Foreign Aid Target Selector */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
        {/* Quick Emote Wheel */}
        <div className="pointer-events-auto relative">
          {emoteMenuOpen && (
            <div className="absolute bottom-14 left-0 flex items-center gap-1.5 bg-white p-1.5 rounded-2xl shadow-lg border border-slate-200">
              {(Object.keys(EMOTE_SYMBOLS) as EmoteType[]).map((em) => (
                <button
                  key={em}
                  onClick={() => handleSendEmote(em)}
                  className="w-10 h-10 rounded-xl hover:bg-slate-100 active:scale-90 flex items-center justify-center text-xl transition cursor-pointer"
                >
                  {EMOTE_SYMBOLS[em]}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setEmoteMenuOpen((v) => !v)}
            aria-label="Send emote"
            className="w-12 h-12 rounded-2xl bg-[#3B82F6] text-white shadow-md flex items-center justify-center hover:bg-blue-600 active:scale-95 transition border-2 border-white cursor-pointer"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Active Ability Circular Charge Slot + Foreign Aid Target Toggle */}
        <div className="pointer-events-auto flex items-end gap-2.5">
          {profile.equippedAbility === 'AIRDROP' && onChangeForeignAidMode && (
            <div className="bg-white/95 border border-slate-200 rounded-xl p-1 shadow-sm flex flex-col gap-1">
              <button
                onClick={() => onChangeForeignAidMode('SELECTED')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                  profile.foreignAidTargetMode === 'SELECTED'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t(profile.language, 'foreignAidSelected')}
                {hudState.selectedDistrictLabel ? `: ${hudState.selectedDistrictLabel}` : ''}
              </button>
              <button
                onClick={() => onChangeForeignAidMode('ALL_CONQUERED')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                  profile.foreignAidTargetMode === 'ALL_CONQUERED'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t(profile.language, 'foreignAidAll')}
              </button>
            </div>
          )}

          <div className="flex flex-col items-center gap-1">
            <button
              onClick={handleActivateAbility}
              disabled={!abilityReady}
              aria-label={t(
                profile.language,
                profile.equippedAbility === 'AIRDROP'
                  ? 'airdrop'
                  : profile.equippedAbility === 'SPEED_SURGE'
                    ? 'speedSurge'
                    : 'fortShield'
              )}
              className={`relative w-16 h-16 rounded-full p-1 transition-transform ${
                abilityReady
                  ? 'scale-105 cursor-pointer shadow-lg hover:scale-110 active:scale-95'
                  : 'opacity-85 cursor-not-allowed'
              }`}
              style={{
                background: `conic-gradient(${
                  abilityReady ? '#F59E0B' : '#3B82F6'
                } ${Math.round(hudState.abilityCharge * 360)}deg, #CBD5E1 0deg)`,
              }}
            >
              <div
                className={`w-full h-full rounded-full flex flex-col items-center justify-center border-2 border-white ${
                  abilityReady
                    ? 'bg-gradient-to-b from-orange-500 to-amber-600 text-white'
                    : 'bg-slate-700 text-slate-200'
                }`}
              >
                <AbilityIcon className="w-6 h-6" />
                <span className="text-[10px] font-bold tabular-nums leading-none mt-0.5">
                  {abilityReady ? 'GO' : `${Math.round(hudState.abilityCharge * 100)}%`}
                </span>
              </div>
            </button>
            <span className="text-[11px] font-bold text-slate-700 bg-white/90 px-2 py-0.5 rounded-md shadow-xs whitespace-nowrap">
              {hudState.speedActive
                ? '2x Speed'
                : t(
                    profile.language,
                    profile.equippedAbility === 'AIRDROP'
                      ? 'airdrop'
                      : profile.equippedAbility === 'SPEED_SURGE'
                        ? 'speedSurge'
                        : 'fortShield'
                  )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
