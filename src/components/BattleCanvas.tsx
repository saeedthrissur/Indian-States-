import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  MessageCircle,
  Plane,
  Shield,
  Zap,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { t } from '../data/i18n';
import { getFactionPalettes, INDIAN_GENERALS } from '../data/indianProfiles';
import {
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
  PlayerProfile,
  Point,
  PolygonMapNode,
} from '../types/game';

interface BattleCanvasProps {
  initialState: BattleSimulationState;
  profile: PlayerProfile;
  onToggleAudio: () => void;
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

export const BattleCanvas: React.FC<BattleCanvasProps> = ({
  initialState,
  profile,
  onToggleAudio,
  onRequestExit,
  onBattleComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<BattleSimulationState>(initialState);
  const finishedRef = useRef(false);

  // Drag interaction state stored in refs for zero-latency 60fps pointer tracking
  const dragRef = useRef<{
    active: boolean;
    queuedSourceIds: string[];
    pointerVirtual: Point;
    hoverTargetId: string | null;
  }>({
    active: false,
    queuedSourceIds: [],
    pointerVirtual: { x: 0, y: 0 },
    hoverTargetId: null,
  });

  // Lightweight React HUD snapshots updated at ~10fps
  const [hudState, setHudState] = useState<{
    dominance: Array<{ factionId: FactionId; pct: number; color: string }>;
    abilityCharge: number;
    rivalCharges: Array<{
      factionId: FactionId;
      name: string;
      charge: number;
      ability: ActiveAbilityType;
      color: string;
    }>;
    showTutorialHint: boolean;
    speedActive: boolean;
  }>({
    dominance: [],
    abilityCharge: 0.35,
    rivalCharges: [],
    showTutorialHint: initialState.map.levelNumber <= 2,
    speedActive: false,
  });

  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);

  const palettes = getFactionPalettes(profile.playerColorKey);
  const general =
    INDIAN_GENERALS.find((g) => g.id === profile.equippedGeneralId) ?? INDIAN_GENERALS[0];

  // Register incoming live multiplayer commands if this is an online friend / regional match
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
      const padX = 24;
      const padTop = 74;
      const padBottom = 86;
      const availW = Math.max(100, canvasWidth - padX * 2);
      const availH = Math.max(100, canvasHeight - padTop - padBottom);
      const scale = Math.min(availW / vw, availH / vh);
      const offsetX = (canvasWidth - vw * scale) / 2;
      const offsetY = padTop + (availH - vh * scale) / 2;
      return { scale, offsetX, offsetY };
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
      elapsedSec: number
    ) => {
      const { x, y } = node.center;
      ctx.save();
      ctx.translate(x, y - 4);

      // Shield glow ring if fortified
      if (node.shieldUntil > elapsedSec) {
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }

      if (node.structureType === 'turret_base') {
        // Hexagonal Radar Turret Fort
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const rx = Math.cos(a) * 19;
          const ry = Math.sin(a) * 19;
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
        const hazard = simRef.current.hazards.find((h) => h.associatedNodeId === node.id && h.type === 'RADAR_TURRET');
        const angle = hazard ? hazard.scanAngle : 0;
        ctx.rotate(angle);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-5, -5, 19, 10);
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#E2E8F0';
        ctx.fill();
        ctx.restore();
        return;
      }

      if (node.ownerId === 'neutral') {
        ctx.beginPath();
        ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#CBD5E1';
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Owned Base Citadel Emblem
      ctx.fillStyle = palette.darkHex;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;

      if (palette.emblem === 'PEACOCK') {
        // Stylized Indian Peacock / Garuda Wing Emblem
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(6, -6);
        ctx.lineTo(17, -11);
        ctx.lineTo(11, 4);
        ctx.lineTo(0, 15);
        ctx.lineTo(-11, 4);
        ctx.lineTo(-17, -11);
        ctx.lineTo(-6, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (palette.emblem === 'LION') {
        // Ashoka Lion Crown Shield
        ctx.beginPath();
        ctx.moveTo(-13, -10);
        ctx.lineTo(-6, -4);
        ctx.lineTo(0, -15);
        ctx.lineTo(6, -4);
        ctx.lineTo(13, -10);
        ctx.lineTo(11, 8);
        ctx.lineTo(0, 15);
        ctx.lineTo(-11, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (palette.emblem === 'TIGER') {
        // Bengal Tiger Chevron Diamond
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(15, -2);
        ctx.lineTo(8, 14);
        ctx.lineTo(0, 8);
        ctx.lineTo(-8, 14);
        ctx.lineTo(-15, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Royal Elephant Bastion Circle
        ctx.beginPath();
        ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fillStyle = palette.lightHex;
        ctx.fill();
      }

      // Diwali Diya Golden Halo on owned fortresses
      if (simRef.current.festival === 'DIWALI') {
        const pulse = 0.65 + 0.35 * Math.sin(elapsedSec * 5 + x);
        ctx.beginPath();
        ctx.arc(0, -18, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#FDE047';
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

          // 1. Clean cartographic sea backdrop (subtle festive warmth for Diwali/Holi)
          const bgFill =
            state.festival === 'DIWALI'
              ? '#ECE9E2'
              : state.festival === 'HOLI'
                ? '#EDEBF2'
                : '#E9EDF2';
          ctx.fillStyle = bgFill;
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

          // 2. Soft drop shadow beneath the entire Indian territory landmass
          ctx.save();
          ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
          for (const node of state.nodes) {
            drawPolygon(ctx, node.polygon);
            ctx.fillStyle = '#CBD5E1';
            ctx.fill();
          }
          ctx.restore();

          // 3. Draw Partitioned Territory Polygons with Garrison-Based Saturation Shading
          for (const node of state.nodes) {
            const pal = palettes[node.ownerId];
            drawPolygon(ctx, node.polygon);

            if (node.ownerId === 'neutral') {
              ctx.fillStyle = pal.baseHex;
            } else {
              // More troops = richer, deeper color; low troops = lighter pastel tone
              const strengthRatio = Math.min(1, node.troopCount / Math.max(40, node.maxNativeCap));
              const lightenAmt = (1 - strengthRatio) * 0.42;
              ctx.fillStyle = mixHexWithWhite(pal.baseHex, lightenAmt);
            }
            ctx.fill();

            if (node.captureFlash > 0) {
              ctx.fillStyle = `rgba(255, 255, 255, ${node.captureFlash * 0.42})`;
              ctx.fill();
            }

            // Crisp State.io white territory borders
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.6;
            ctx.lineJoin = 'round';
            ctx.stroke();

            // Subtle state name watermark below garrison
            ctx.fillStyle =
              node.ownerId === 'neutral' ? 'rgba(30,41,59,0.52)' : 'rgba(15,23,42,0.58)';
            ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(node.label, node.center.x, node.center.y + 42);
          }

          // 4. Slow-Moving Viscous Fields (Down-Arrow Decals) & Radar Turret Perimeters
          for (const zone of state.hazards) {
            if (zone.type === 'SLOW_FIELD') {
              ctx.save();
              ctx.beginPath();
              ctx.arc(zone.center.x, zone.center.y, zone.radius, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(220, 38, 38, 0.10)';
              ctx.fill();
              ctx.setLineDash([7, 6]);
              ctx.strokeStyle = 'rgba(220, 38, 38, 0.58)';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.setLineDash([]);

              // Clip & draw down-arrow grid inside slow field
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

              // Subtle rotating radar sweep beam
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

              // Queued origin ring
              ctx.beginPath();
              ctx.arc(src.center.x, src.center.y - 4, 28, 0, Math.PI * 2);
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 4;
              ctx.stroke();

              // Thick translucent command vector arrow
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

                // Arrowhead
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

            // Target highlight halo
            if (targetNode && !dragRef.current.queuedSourceIds.includes(targetNode.id)) {
              ctx.beginPath();
              ctx.arc(targetNode.center.x, targetNode.center.y - 4, 34, 0, Math.PI * 2);
              ctx.fillStyle =
                targetNode.ownerId === state.localFactionId
                  ? 'rgba(34, 197, 94, 0.25)'
                  : 'rgba(239, 68, 68, 0.25)';
              ctx.fill();
              ctx.strokeStyle =
                targetNode.ownerId === state.localFactionId ? '#16A34A' : '#DC2626';
              ctx.lineWidth = 3;
              ctx.stroke();
            }
          }

          // 6. Active Marching Troop Units (Distinct Indian Faction Projectile Silhouettes)
          for (const u of state.units) {
            const pal = palettes[u.ownerId];
            ctx.save();
            ctx.translate(u.position.x, u.position.y);
            ctx.rotate(u.angle);

            if (pal.projectile === 'GARUDA_DART') {
              ctx.fillStyle = pal.darkHex;
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(7.5, 0);
              ctx.lineTo(-5.5, -5.5);
              ctx.lineTo(-2.5, 0);
              ctx.lineTo(-5.5, 5.5);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else if (pal.projectile === 'CRESCENT_WAVE') {
              ctx.fillStyle = pal.darkHex;
              ctx.beginPath();
              ctx.arc(0, 0, 5.5, -1.1, 1.1);
              ctx.arc(-2.2, 0, 4.2, 1.1, -1.1, true);
              ctx.closePath();
              ctx.fill();
            } else if (pal.projectile === 'SURYA_ORB') {
              ctx.fillStyle = pal.darkHex;
              ctx.beginPath();
              ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#FEF08A';
              ctx.beginPath();
              ctx.arc(1, 0, 2.1, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = pal.darkHex;
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(0, 0, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }

            // Speed surge wind streak
            if (state.speedSurgeUntil[u.ownerId] > state.elapsedSec) {
              ctx.strokeStyle = 'rgba(255,255,255,0.75)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(-6, 0);
              ctx.lineTo(-14, 0);
              ctx.stroke();
            }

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
            drawEmblem(ctx, node, pal, state.elapsedSec);

            // Troop numeral with crisp contrast outline
            const troopText = formatTroopCount(node.troopCount);
            ctx.font = '800 18px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.strokeText(troopText, node.center.x, node.center.y + 23);
            ctx.fillStyle = '#0F172A';
            ctx.fillText(troopText, node.center.x, node.center.y + 23);

            // Pause symbol (||) when native self-production reaches cap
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
              // Upward boost chevron badge
              ctx.fillStyle = '#2563EB';
              ctx.beginPath();
              ctx.moveTo(node.center.x + 20, node.center.y + 6);
              ctx.lineTo(node.center.x + 25, node.center.y + 13);
              ctx.lineTo(node.center.x + 15, node.center.y + 13);
              ctx.closePath();
              ctx.fill();
            }
          }

          // 9. Strategic Airdrop Transport Planes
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

          // 12. First-level Guided Drag Hint Animation (disappears after first player capture)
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
          }));

        setHudState({
          dominance,
          abilityCharge: state.abilityCharge[state.localFactionId] ?? 0,
          rivalCharges,
          showTutorialHint: state.map.levelNumber <= 2 && state.stats.playerCaptured < 2,
          speedActive: state.speedSurgeUntil[state.localFactionId] > state.elapsedSec,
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
    const cw = rect.width;
    const ch = rect.height;
    const vw = simRef.current.map.viewBox.width;
    const vh = simRef.current.map.viewBox.height;
    const padX = 24;
    const padTop = 74;
    const padBottom = 86;
    const availW = Math.max(100, cw - padX * 2);
    const availH = Math.max(100, ch - padTop - padBottom);
    const scale = Math.min(availW / vw, availH / vh);
    const offsetX = (cw - vw * scale) / 2;
    const offsetY = padTop + (availH - vh * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    indianAudio.unlockAndStartMusic();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toVirtualCoords(e.clientX, e.clientY);
    if (!pt) return;

    const hit = findNodeAtPoint(simRef.current.nodes, pt);
    if (hit && hit.ownerId === simRef.current.localFactionId) {
      dragRef.current = {
        active: true,
        queuedSourceIds: [hit.id],
        pointerVirtual: pt,
        hoverTargetId: null,
      };
      indianAudio.playSelectNode();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const pt = toVirtualCoords(e.clientX, e.clientY);
    if (!pt) return;

    dragRef.current.pointerVirtual = pt;
    const hit = findNodeAtPoint(simRef.current.nodes, pt);

    if (hit) {
      dragRef.current.hoverTargetId = hit.id;
      // Multi-base drag chaining: intersect additional friendly states to queue simultaneous strike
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

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const { queuedSourceIds, hoverTargetId } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.queuedSourceIds = [];
    dragRef.current.hoverTargetId = null;

    if (hoverTargetId && queuedSourceIds.length > 0) {
      const localFid = simRef.current.localFactionId;
      // If releasing on the last-added friendly base during a chain, treat it as reinforcement destination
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

  const handleActivateAbility = () => {
    const localFid = simRef.current.localFactionId;
    const ok = triggerAbility(simRef.current, localFid, profile.equippedAbility);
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
        className="w-full h-full block game-canvas-touch cursor-crosshair"
      />

      {/* Top HUD Bar: Exit + Dominance Meter + Sound Toggle */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 px-4 pt-3 flex items-center justify-between gap-3">
        <button
          onClick={onRequestExit}
          aria-label="Leave battle"
          className="pointer-events-auto w-11 h-11 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 hover:bg-white active:scale-95 transition"
        >
          <ChevronLeft className="w-6 h-6" />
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
          </div>
        </div>

        <button
          onClick={onToggleAudio}
          aria-label="Toggle music"
          className="pointer-events-auto w-11 h-11 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 hover:bg-white active:scale-95 transition"
        >
          {profile.musicEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
        </button>
      </div>

      {/* Right-side Rival Power-Up Telemetry (PvP / 4P Arena / Friends) */}
      {hudState.rivalCharges.length > 0 && (
        <div className="pointer-events-none absolute top-20 right-3 flex flex-col gap-2">
          {hudState.rivalCharges.map((r) => {
            const RIcon = r.ability === 'AIRDROP' ? Plane : r.ability === 'SPEED_SURGE' ? Zap : Shield;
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
                <span className="text-xs font-semibold text-slate-700 max-w-[92px] truncate">
                  {r.name}
                </span>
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

      {/* Bottom Controls: Left Emote Wheel, Right Active Tactical Ability */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between">
        {/* Quick Emote Wheel */}
        <div className="pointer-events-auto relative">
          {emoteMenuOpen && (
            <div className="absolute bottom-14 left-0 flex items-center gap-1.5 bg-white p-1.5 rounded-2xl shadow-lg border border-slate-200">
              {(Object.keys(EMOTE_SYMBOLS) as EmoteType[]).map((em) => (
                <button
                  key={em}
                  onClick={() => handleSendEmote(em)}
                  className="w-10 h-10 rounded-xl hover:bg-slate-100 active:scale-90 flex items-center justify-center text-xl transition"
                >
                  {EMOTE_SYMBOLS[em]}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setEmoteMenuOpen((v) => !v)}
            aria-label="Send emote"
            className="w-12 h-12 rounded-2xl bg-[#3B82F6] text-white shadow-md flex items-center justify-center hover:bg-blue-600 active:scale-95 transition border-2 border-white"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Active Ability Circular Charge Slot */}
        <div className="pointer-events-auto flex flex-col items-center gap-1">
          <button
            onClick={handleActivateAbility}
            disabled={!abilityReady}
            aria-label={t(profile.language, profile.equippedAbility === 'AIRDROP' ? 'airdrop' : profile.equippedAbility === 'SPEED_SURGE' ? 'speedSurge' : 'fortShield')}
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
          <span className="text-[11px] font-bold text-slate-700 bg-white/90 px-2 py-0.5 rounded-md shadow-xs">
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
  );
};
