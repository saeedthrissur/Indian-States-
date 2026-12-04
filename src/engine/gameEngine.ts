import { getEffectiveCommanders } from '../data/indianProfiles';
import {
  ActiveAbilityType,
  ActiveBoosterSelection,
  AirdropPlane,
  EmoteType,
  FactionId,
  FestiveEventId,
  FloatingEmote,
  FloatingText,
  ForeignAidTargetMode,
  HazardZone,
  MapDefinition,
  MatchParticipant,
  ParachuteDrop,
  ParticleBurst,
  PlayerProfile,
  Point,
  PolygonMapNode,
  QueuedDispatch,
  TracerEffect,
  TroopUnit,
} from '../types/game';

export interface BattleSimulationState {
  map: MapDefinition;
  elapsedSec: number;
  nodes: PolygonMapNode[];
  hazards: HazardZone[];
  units: TroopUnit[];
  queuedDispatches: QueuedDispatch[];
  tracers: TracerEffect[];
  particles: ParticleBurst[];
  airdrops: AirdropPlane[];
  parachutes: ParachuteDrop[];
  floatingTexts: FloatingText[];
  emotes: FloatingEmote[];
  participants: MatchParticipant[];
  factionTeams: Record<FactionId, string>;
  abilityCharge: Record<FactionId, number>; // 0..1
  abilityCooldownSec: number;
  speedSurgeUntil: Record<FactionId, number>;
  selectedNodeId: string | null;
  boosters: ActiveBoosterSelection;
  festival: FestiveEventId;
  localFactionId: FactionId;
  isOnlineMultiplayer: boolean;
  stats: {
    playerCaptured: number;
    playerEliminated: number;
  };
  winnerFactionId: FactionId | null;
  aiNextDecisionTime: Record<FactionId, number>;
}

const BASE_UNIT_SPEED = 148;
const ABILITY_COOLDOWN_SEC = 26;

export function createBattleState(params: {
  map: MapDefinition;
  profile: PlayerProfile;
  participants: MatchParticipant[];
  boosters: ActiveBoosterSelection;
  localFactionId?: FactionId;
  isOnlineMultiplayer?: boolean;
}): BattleSimulationState {
  const {
    map,
    profile,
    participants,
    boosters,
    localFactionId = 'player',
    isOnlineMultiplayer = false,
  } = params;

  const effectiveCommanders = getEffectiveCommanders(profile, isOnlineMultiplayer);
  const general =
    effectiveCommanders.find((g) => g.id === profile.equippedGeneralId) ??
    effectiveCommanders[0];

  const festivalGarrisonBonus = profile.activeFestival === 'GURPURAB' ? 3 : 0;
  const playerCap = 50 + (profile.permanentUpgrades.capacityLevel - 1) * 5;
  const playerProdRate =
    (1.0 + (profile.permanentUpgrades.productionLevel - 1) * 0.25 + general.productionBonus) *
    (boosters.doubleProduction ? 2.0 : 1.0);
  const playerGarrisonBonus =
    (profile.permanentUpgrades.garrisonLevel - 1) * 4 +
    general.garrisonBonus +
    festivalGarrisonBonus;

  const rivalCap = Math.max(55, playerCap - 2);
  const rivalProdRate = Math.max(
    0.95,
    1.0 +
      (profile.permanentUpgrades.productionLevel - 1) * 0.16 +
      (map.difficulty === 'HARD' ? 0.22 : map.difficulty === 'MEDIUM' ? 0.1 : 0)
  );

  const nodes: PolygonMapNode[] = map.nodes.map((tpl) => {
    const isLocalOwner = tpl.ownerId === localFactionId;
    const isNeutral = tpl.ownerId === 'neutral';
    return {
      id: tpl.id,
      label: tpl.label,
      ownerId: tpl.ownerId,
      center: { ...tpl.center },
      polygon: tpl.polygon.map((p) => ({ ...p })),
      extraPolygons: tpl.extraPolygons?.map((ring) => ring.map((p) => ({ ...p }))),
      troopCount: isLocalOwner
        ? tpl.initialTroops + playerGarrisonBonus
        : isNeutral
          ? tpl.initialTroops
          : tpl.initialTroops + Math.floor(playerGarrisonBonus * 0.5),
      maxNativeCap: isLocalOwner ? playerCap : rivalCap,
      productionRate: isLocalOwner ? playerProdRate : rivalProdRate,
      productionAccumulator: 0,
      structureType: tpl.structureType ?? 'standard_base',
      shieldUntil: 0,
      captureFlash: 0,
    };
  });

  // Default selected district is player's starting home district
  const playerStart = nodes.find((n) => n.ownerId === localFactionId) ?? null;

  // Extra Base booster converts nearest neutral node to local player
  if (boosters.extraBase && playerStart) {
    let closestNeutral: PolygonMapNode | null = null;
    let minDist = Infinity;
    for (const n of nodes) {
      if (n.ownerId === 'neutral') {
        const d = Math.hypot(
          n.center.x - playerStart.center.x,
          n.center.y - playerStart.center.y
        );
        if (d < minDist) {
          minDist = d;
          closestNeutral = n;
        }
      }
    }
    if (closestNeutral) {
      closestNeutral.ownerId = localFactionId;
      closestNeutral.troopCount = Math.max(18, Math.floor(playerStart.troopCount * 0.7));
      closestNeutral.maxNativeCap = playerCap;
      closestNeutral.productionRate = playerProdRate;
    }
  }

  const hazards: HazardZone[] = map.hazards.map((h) => ({
    id: h.id,
    type: h.type,
    associatedNodeId: h.associatedNodeId,
    center: { ...h.center },
    radius: h.radius,
    fireRate: h.fireRate ?? 3.8,
    lastFireTimestamp: 0,
    scanAngle: Math.random() * Math.PI * 2,
    speedMultiplier: h.speedMultiplier ?? 0.42,
  }));

  const aiNextDecisionTime: Record<FactionId, number> = {
    neutral: 999999,
    player: 1.4,
    rival_1: 1.2 + Math.random() * 0.6,
    rival_2: 1.4 + Math.random() * 0.7,
    rival_3: 1.6 + Math.random() * 0.7,
  };

  const factionTeams: Record<FactionId, string> = {
    neutral: 'team_neutral',
    player: 'team_player',
    rival_1: 'team_rival_1',
    rival_2: 'team_rival_2',
    rival_3: 'team_rival_3',
  };
  for (const p of participants) {
    if (p.teamId) {
      factionTeams[p.factionId] = p.teamId;
    }
  }

  return {
    map,
    elapsedSec: 0,
    nodes,
    hazards,
    units: [],
    queuedDispatches: [],
    tracers: [],
    particles: [],
    airdrops: [],
    parachutes: [],
    floatingTexts: [],
    emotes: [],
    participants,
    factionTeams,
    abilityCharge: {
      neutral: 0,
      player: 0.4,
      rival_1: 0.25,
      rival_2: 0.22,
      rival_3: 0.28,
    },
    abilityCooldownSec: ABILITY_COOLDOWN_SEC,
    speedSurgeUntil: {
      neutral: 0,
      player: 0,
      rival_1: 0,
      rival_2: 0,
      rival_3: 0,
    },
    selectedNodeId: playerStart?.id ?? null,
    boosters,
    festival: profile.activeFestival,
    localFactionId,
    isOnlineMultiplayer,
    stats: {
      playerCaptured: 0,
      playerEliminated: 0,
    },
    winnerFactionId: null,
    aiNextDecisionTime,
  };
}

export function areAlliedFactions(
  state: BattleSimulationState,
  a: FactionId,
  b: FactionId
): boolean {
  if (a === b) return true;
  if (a === 'neutral' || b === 'neutral') return false;
  return state.factionTeams[a] === state.factionTeams[b];
}

export function dispatchFromNodes(
  state: BattleSimulationState,
  ownerId: FactionId,
  sourceNodeIds: string[],
  targetNodeId: string
): boolean {
  const target = state.nodes.find((n) => n.id === targetNodeId);
  if (!target) return false;

  let dispatchedAny = false;
  for (const srcId of sourceNodeIds) {
    if (srcId === targetNodeId) continue;
    const src = state.nodes.find((n) => n.id === srcId);
    if (!src || src.ownerId !== ownerId) continue;
    const sendCount = Math.floor(src.troopCount * 0.5);
    if (sendCount < 1) continue;

    src.troopCount -= sendCount;
    state.queuedDispatches.push({
      ownerId,
      sourceNodeId: src.id,
      targetNodeId: target.id,
      remainingUnits: sendCount,
      nextSpawnTime: state.elapsedSec,
    });
    dispatchedAny = true;
  }

  return dispatchedAny;
}

/**
 * Triggers tactical ability.
 * For AIRDROP (Foreign Aid), drops supply parachutes either on the selected district
 * (+32 units) or across all conquered districts (+12 units each).
 */
export function triggerAbility(
  state: BattleSimulationState,
  ownerId: FactionId,
  abilityType: ActiveAbilityType,
  foreignAidTargetMode: ForeignAidTargetMode = 'ALL_CONQUERED',
  selectedNodeId?: string | null
): boolean {
  if ((state.abilityCharge[ownerId] ?? 0) < 0.99) return false;
  const ownedNodes = state.nodes.filter((n) => n.ownerId === ownerId);
  if (ownedNodes.length === 0) return false;

  state.abilityCharge[ownerId] = 0;

  if (abilityType === 'AIRDROP') {
    let targetNodes: PolygonMapNode[] = ownedNodes;
    let bonusPerNode = 13;

    if (foreignAidTargetMode === 'SELECTED') {
      const picked =
        ownedNodes.find((n) => n.id === (selectedNodeId ?? state.selectedNodeId)) ??
        ownedNodes.sort((a, b) => b.troopCount - a.troopCount)[0];
      targetNodes = picked ? [picked] : [];
      bonusPerNode = 32;
    }

    if (targetNodes.length === 0) return false;

    const avgY =
      targetNodes.reduce((sum, n) => sum + n.center.y, 0) / targetNodes.length;

    state.airdrops.push({
      id: `aid_${ownerId}_${Date.now()}_${Math.random()}`,
      ownerId,
      start: { x: -70, y: Math.min(860, avgY + 90) },
      end: { x: 870, y: Math.max(90, avgY - 90) },
      progress: 0,
      targetNodeIds: targetNodes.map((n) => n.id),
      droppedNodeIds: [],
      bonusPerNode,
    });
  } else if (abilityType === 'SPEED_SURGE') {
    state.speedSurgeUntil[ownerId] = state.elapsedSec + 7.5;
  } else if (abilityType === 'SHIELD') {
    for (const node of ownedNodes) {
      node.shieldUntil = state.elapsedSec + 6.5;
    }
  }
  return true;
}

export function triggerEmote(
  state: BattleSimulationState,
  ownerId: FactionId,
  emote: EmoteType
) {
  const home = state.nodes.find((n) => n.ownerId === ownerId);
  if (!home) return;
  state.emotes.push({
    id: `emote_${ownerId}_${Date.now()}_${Math.random()}`,
    ownerId,
    emote,
    position: { x: home.center.x, y: home.center.y - 34 },
    createdAt: state.elapsedSec,
  });
}

function spawnParticles(
  state: BattleSimulationState,
  center: Point,
  color: string,
  count: number,
  festive: FestiveEventId
) {
  const festivePalette =
    festive === 'HOLI'
      ? ['#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6']
      : festive === 'EID'
        ? ['#10B981', '#FDE047', '#34D399', color]
        : festive === 'CHRISTMAS'
          ? ['#EF4444', '#22C55E', '#FDE047', '#FFFFFF']
          : festive === 'GURPURAB'
            ? ['#F59E0B', '#3B82F6', '#FDE047', color]
            : festive === 'BUDDHA_PURNIMA'
              ? ['#60A5FA', '#FDE047', '#F9A8D4', color]
              : festive === 'DIWALI'
                ? ['#F59E0B', '#FDE047', '#FB923C', color]
                : festive === 'HARVEST'
                  ? ['#EAB308', '#22C55E', '#F97316', color]
                  : [color, '#FFFFFF'];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 45 + Math.random() * 115;
    state.particles.push({
      id: `p_${Math.random()}`,
      x: center.x,
      y: center.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: festivePalette[i % festivePalette.length],
      size: 3 + Math.random() * 4,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
    });
  }
}

export interface SimulationCallbacks {
  onCapture?: (nodeId: string, newOwner: FactionId, oldOwner: FactionId) => void;
  onTurretShot?: () => void;
  onAbilityTriggered?: (ownerId: FactionId) => void;
}

export function stepBattleSimulation(
  state: BattleSimulationState,
  dtRaw: number,
  playerSpeedBonus: number,
  callbacks: SimulationCallbacks = {}
) {
  if (state.winnerFactionId) return;
  const dt = Math.min(dtRaw, 0.05);
  state.elapsedSec += dt;

  // Keep selectedNodeId valid if player loses that node
  if (
    state.selectedNodeId &&
    !state.nodes.some(
      (n) => n.id === state.selectedNodeId && n.ownerId === state.localFactionId
    )
  ) {
    state.selectedNodeId =
      state.nodes.find((n) => n.ownerId === state.localFactionId)?.id ?? null;
  }

  // 1. Base unit production + passive neutral growth
  for (const node of state.nodes) {
    if (node.captureFlash > 0) {
      node.captureFlash = Math.max(0, node.captureFlash - dt * 2.5);
    }

    if (node.ownerId !== 'neutral') {
      if (node.troopCount < node.maxNativeCap) {
        node.productionAccumulator += node.productionRate * dt;
        if (node.productionAccumulator >= 1.0) {
          const gen = Math.floor(node.productionAccumulator);
          node.troopCount = Math.min(node.maxNativeCap, node.troopCount + gen);
          node.productionAccumulator -= gen;
        }
      }
    } else if (state.map.neutralGrowthRate && node.troopCount < 55) {
      node.productionAccumulator += state.map.neutralGrowthRate * dt;
      if (node.productionAccumulator >= 1.0) {
        const gen = Math.floor(node.productionAccumulator);
        node.troopCount = Math.min(55, node.troopCount + gen);
        node.productionAccumulator -= gen;
      }
    }
  }

  // 2. Ability charge progression
  const factions: FactionId[] = ['player', 'rival_1', 'rival_2', 'rival_3'];
  for (const f of factions) {
    const ownsAny = state.nodes.some((n) => n.ownerId === f);
    if (ownsAny && state.abilityCharge[f] < 1) {
      state.abilityCharge[f] = Math.min(
        1,
        state.abilityCharge[f] + dt / state.abilityCooldownSec
      );
    }
  }

  // 3. Emit queued dispatch streams
  for (let i = state.queuedDispatches.length - 1; i >= 0; i--) {
    const q = state.queuedDispatches[i];
    if (state.elapsedSec >= q.nextSpawnTime) {
      const src = state.nodes.find((n) => n.id === q.sourceNodeId);
      const tgt = state.nodes.find((n) => n.id === q.targetNodeId);
      if (!src || !tgt) {
        state.queuedDispatches.splice(i, 1);
        continue;
      }

      const batchSize = Math.min(q.remainingUnits, 3);
      const dx = tgt.center.x - src.center.x;
      const dy = tgt.center.y - src.center.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const nx = dx / dist;
      const ny = dy / dist;
      const perpX = -ny;
      const perpY = nx;
      const angle = Math.atan2(dy, dx);

      const isLocal = q.ownerId === state.localFactionId;
      const festivalSpeedMult =
        state.festival === 'HARVEST' || state.festival === 'BUDDHA_PURNIMA' ? 1.12 : 1;
      const speedMultiplier =
        (isLocal ? 1 + playerSpeedBonus : 1) *
        (isLocal && state.boosters.doubleSpeed ? 1.65 : 1) *
        festivalSpeedMult;

      for (let b = 0; b < batchSize; b++) {
        const lateralOffset = (b - (batchSize - 1) / 2) * 11 + (Math.random() - 0.5) * 3;
        state.units.push({
          id: `u_${q.ownerId}_${state.elapsedSec}_${Math.random()}`,
          ownerId: q.ownerId,
          sourceNodeId: q.sourceNodeId,
          targetNodeId: q.targetNodeId,
          position: {
            x: src.center.x + nx * 14 + perpX * lateralOffset,
            y: src.center.y + ny * 14 + perpY * lateralOffset,
          },
          velocity: { x: nx, y: ny },
          baseSpeed: BASE_UNIT_SPEED * speedMultiplier,
          currentSpeed: BASE_UNIT_SPEED * speedMultiplier,
          distanceRemaining: Math.max(8, dist - 22),
          isAlive: true,
          isSlowed: false,
          angle,
        });
      }

      q.remainingUnits -= batchSize;
      q.nextSpawnTime = state.elapsedSec + 0.085;

      if (q.remainingUnits <= 0) {
        state.queuedDispatches.splice(i, 1);
      }
    }
  }

  // 4. Advance Foreign Aid planes -> release descending Parachute supply crates
  for (let i = state.airdrops.length - 1; i >= 0; i--) {
    const plane = state.airdrops[i];
    plane.progress += dt * 0.55;

    for (const nodeId of plane.targetNodeIds) {
      if (plane.droppedNodeIds.includes(nodeId)) continue;
      const node = state.nodes.find((n) => n.id === nodeId);
      if (node && node.ownerId === plane.ownerId) {
        const threshold = Math.min(0.84, Math.max(0.14, (node.center.x + 70) / 940));
        if (plane.progress >= threshold) {
          plane.droppedNodeIds.push(nodeId);
          state.parachutes.push({
            id: `para_${nodeId}_${Math.random()}`,
            ownerId: plane.ownerId,
            targetNodeId: nodeId,
            targetPoint: { ...node.center },
            startY: Math.max(20, node.center.y - 115),
            progress: 0,
            bonusAmount: plane.bonusPerNode,
            landed: false,
          });
        }
      }
    }

    if (plane.progress >= 1.05) {
      for (const nodeId of plane.targetNodeIds) {
        if (!plane.droppedNodeIds.includes(nodeId)) {
          const node = state.nodes.find((n) => n.id === nodeId);
          if (node && node.ownerId === plane.ownerId) {
            state.parachutes.push({
              id: `para_${nodeId}_${Math.random()}`,
              ownerId: plane.ownerId,
              targetNodeId: nodeId,
              targetPoint: { ...node.center },
              startY: Math.max(20, node.center.y - 115),
              progress: 0,
              bonusAmount: plane.bonusPerNode,
              landed: false,
            });
          }
        }
      }
      state.airdrops.splice(i, 1);
    }
  }

  // 4b. Advance descending Foreign Aid Parachutes onto districts
  for (let i = state.parachutes.length - 1; i >= 0; i--) {
    const para = state.parachutes[i];
    para.progress += dt * 0.85;
    if (para.progress >= 1 && !para.landed) {
      para.landed = true;
      const node = state.nodes.find((n) => n.id === para.targetNodeId);
      if (node && node.ownerId === para.ownerId) {
        node.troopCount += para.bonusAmount;
        node.captureFlash = 0.9;
        spawnParticles(state, node.center, '#FDE047', 14, state.festival);
        state.floatingTexts.push({
          id: `ft_${Math.random()}`,
          x: node.center.x,
          y: node.center.y - 26,
          text: `+${para.bonusAmount} Aid`,
          color: '#16A34A',
          createdAt: state.elapsedSec,
        });
      }
      state.parachutes.splice(i, 1);
    }
  }

  // 5. Move active units
  for (const unit of state.units) {
    if (!unit.isAlive) continue;

    let speedMult = state.speedSurgeUntil[unit.ownerId] > state.elapsedSec ? 1.85 : 1.0;
    let slowed = false;

    for (const zone of state.hazards) {
      if (zone.type === 'SLOW_FIELD') {
        const dx = unit.position.x - zone.center.x;
        const dy = unit.position.y - zone.center.y;
        if (dx * dx + dy * dy <= zone.radius * zone.radius) {
          speedMult *= zone.speedMultiplier;
          slowed = true;
        }
      }
    }

    unit.isSlowed = slowed;
    unit.currentSpeed = unit.baseSpeed * speedMult;
    const moveDist = unit.currentSpeed * dt;
    unit.position.x += unit.velocity.x * moveDist;
    unit.position.y += unit.velocity.y * moveDist;
    unit.distanceRemaining -= moveDist;

    if (unit.distanceRemaining <= 0) {
      unit.isAlive = false;
      const target = state.nodes.find((n) => n.id === unit.targetNodeId);
      if (target) {
        if (areAlliedFactions(state, target.ownerId, unit.ownerId)) {
          target.troopCount += 1;
        } else {
          const shielded = target.shieldUntil > state.elapsedSec;
          const dmg = shielded ? (Math.random() < 0.5 ? 1 : 0) : 1;
          target.troopCount -= dmg;

          if (unit.ownerId === state.localFactionId && dmg > 0) {
            state.stats.playerEliminated += 1;
          }

          if (target.troopCount < 0) {
            const oldOwner = target.ownerId;
            target.ownerId = unit.ownerId;
            target.troopCount = 1;
            target.captureFlash = 1.0;

            if (unit.ownerId === state.localFactionId) {
              state.stats.playerCaptured += 1;
            }

            spawnParticles(state, target.center, '#F59E0B', 14, state.festival);
            callbacks.onCapture?.(target.id, unit.ownerId, oldOwner);
          }
        }
      }
    }
  }

  // 6. Radar Turret interception
  for (const zone of state.hazards) {
    if (zone.type !== 'RADAR_TURRET') continue;
    zone.scanAngle = (zone.scanAngle + dt * 1.9) % (Math.PI * 2);

    const turretOwner: FactionId = zone.associatedNodeId
      ? (state.nodes.find((n) => n.id === zone.associatedNodeId)?.ownerId ?? 'neutral')
      : 'neutral';

    const fireInterval = 1 / zone.fireRate;
    if (state.elapsedSec - zone.lastFireTimestamp >= fireInterval) {
      let nearestUnit: TroopUnit | null = null;
      let bestDistSq = zone.radius * zone.radius;

      for (const u of state.units) {
        if (!u.isAlive || areAlliedFactions(state, turretOwner, u.ownerId)) continue;
        const dx = u.position.x - zone.center.x;
        const dy = u.position.y - zone.center.y;
        const dSq = dx * dx + dy * dy;
        if (dSq <= bestDistSq) {
          bestDistSq = dSq;
          nearestUnit = u;
        }
      }

      if (nearestUnit) {
        nearestUnit.isAlive = false;
        zone.lastFireTimestamp = state.elapsedSec;
        state.tracers.push({
          id: `tr_${Math.random()}`,
          from: { ...zone.center },
          to: { ...nearestUnit.position },
          color: turretOwner === 'neutral' ? '#F97316' : '#38BDF8',
          createdAt: state.elapsedSec,
          duration: 0.16,
        });
        spawnParticles(state, nearestUnit.position, '#FB923C', 4, 'NONE');
        callbacks.onTurretShot?.();
      }
    }
  }

  // 7. Cleanup Particles, Tracers, Emotes, FloatingTexts
  state.units = state.units.filter((u) => u.isAlive);
  state.tracers = state.tracers.filter((tr) => state.elapsedSec - tr.createdAt < tr.duration);
  state.emotes = state.emotes.filter((em) => state.elapsedSec - em.createdAt < 2.6);
  state.floatingTexts = state.floatingTexts.filter(
    (ft) => state.elapsedSec - ft.createdAt < 1.8
  );

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  // 8. Rival player simulation
  updateRivalPlayers(state, callbacks);

  // 9. Team-aware Victory / Defeat checks
  const activeFactions = new Set<FactionId>();
  for (const n of state.nodes) {
    if (n.ownerId !== 'neutral') activeFactions.add(n.ownerId);
  }
  for (const u of state.units) {
    if (u.ownerId !== 'neutral') activeFactions.add(u.ownerId);
  }
  for (const q of state.queuedDispatches) {
    if (q.ownerId !== 'neutral') activeFactions.add(q.ownerId);
  }

  const activeTeams = new Set<string>();
  for (const f of activeFactions) {
    activeTeams.add(state.factionTeams[f] ?? `team_${f}`);
  }
  const playerTeam = state.factionTeams[state.localFactionId] ?? 'team_player';

  if (!activeTeams.has(playerTeam)) {
    const remaining = Array.from(activeFactions);
    state.winnerFactionId = remaining[0] ?? 'rival_1';
  } else if (activeTeams.size === 1 && activeTeams.has(playerTeam)) {
    state.winnerFactionId = state.localFactionId;
  } else if (state.map.timeLimitSec && state.elapsedSec >= state.map.timeLimitSec) {
    // Timed 5-Min Blitz resolution: team with highest territory + garrison score wins
    const teamScores = new Map<string, number>();
    const factionScores = new Map<FactionId, number>();
    for (const n of state.nodes) {
      if (n.ownerId === 'neutral') continue;
      const tId = state.factionTeams[n.ownerId] ?? `team_${n.ownerId}`;
      const pts = 100 + n.troopCount;
      teamScores.set(tId, (teamScores.get(tId) ?? 0) + pts);
      factionScores.set(n.ownerId, (factionScores.get(n.ownerId) ?? 0) + pts);
    }
    let bestTeam = playerTeam;
    let bestScore = teamScores.get(playerTeam) ?? -1;
    for (const [tId, sc] of teamScores.entries()) {
      if (sc > bestScore) {
        bestScore = sc;
        bestTeam = tId;
      }
    }
    if (bestTeam === playerTeam) {
      state.winnerFactionId = state.localFactionId;
    } else {
      let topRival: FactionId = 'rival_1';
      let topRivalScore = -1;
      for (const [fid, sc] of factionScores.entries()) {
        if ((state.factionTeams[fid] ?? `team_${fid}`) === bestTeam && sc > topRivalScore) {
          topRivalScore = sc;
          topRival = fid;
        }
      }
      state.winnerFactionId = topRival;
    }
  }
}

function updateRivalPlayers(
  state: BattleSimulationState,
  callbacks: SimulationCallbacks
) {
  for (const participant of state.participants) {
    if (!participant._isAutonomous) continue;
    const fid = participant.factionId;
    if (state.elapsedSec < (state.aiNextDecisionTime[fid] ?? 0)) continue;

    const latencyJitter = ((participant._reactionDelayMs ?? 380) / 1000) + Math.random() * 0.55;
    const baseCadence =
      participant._personality === 'RUSHER'
        ? 1.05
        : participant._personality === 'CONSOLIDATOR'
          ? 1.55
          : 1.25;
    state.aiNextDecisionTime[fid] = state.elapsedSec + baseCadence + latencyJitter;

    const myNodes = state.nodes.filter((n) => n.ownerId === fid);
    if (myNodes.length === 0) continue;

    if (state.abilityCharge[fid] >= 0.99 && Math.random() < 0.72) {
      const triggered = triggerAbility(
        state,
        fid,
        participant.equippedAbility,
        Math.random() < 0.5 ? 'SELECTED' : 'ALL_CONQUERED'
      );
      if (triggered) {
        callbacks.onAbilityTriggered?.(fid);
        if (Math.random() < 0.45) {
          triggerEmote(state, fid, 'FIRE');
        }
      }
    }

    if (Math.random() < 0.065) {
      const emotes: EmoteType[] = ['FIRE', 'HAPPY', 'CLAP', 'SHOCKED', 'ANGRY'];
      triggerEmote(state, fid, emotes[Math.floor(Math.random() * emotes.length)]);
    }

    const nonAlliedNodes = state.nodes.filter((n) => !areAlliedFactions(state, fid, n.ownerId));
    if (nonAlliedNodes.length === 0) continue;

    const strongBases = myNodes
      .filter((n) => n.troopCount >= (participant._personality === 'RUSHER' ? 14 : 18))
      .sort((a, b) => b.troopCount - a.troopCount);

    if (strongBases.length === 0) continue;

    let bestTarget: PolygonMapNode | null = null;
    let bestScore = -Infinity;
    let bestSources: PolygonMapNode[] = [];

    for (const candidate of nonAlliedNodes) {
      const nearestSources = strongBases
        .map((src) => ({
          src,
          dist: Math.hypot(candidate.center.x - src.center.x, candidate.center.y - src.center.y),
        }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, candidate.troopCount > 35 ? 3 : 2);

      if (nearestSources.length === 0) continue;
      const availableAttack = nearestSources.reduce(
        (sum, s) => sum + Math.floor(s.src.troopCount * 0.5),
        0
      );

      const guardedByTurret = state.hazards.some(
        (h) =>
          h.type === 'RADAR_TURRET' &&
          h.associatedNodeId === candidate.id &&
          !areAlliedFactions(state, fid, candidate.ownerId)
      );
      const requiredRatio = guardedByTurret ? 1.8 : 1.15;
      if (availableAttack < candidate.troopCount * requiredRatio) continue;

      const avgDist =
        nearestSources.reduce((sum, s) => sum + s.dist, 0) / nearestSources.length;

      let score = (availableAttack - candidate.troopCount) * 2.2 - avgDist * 0.28;

      if (candidate.ownerId === 'neutral' && candidate.troopCount < 20) {
        score += 36;
      }
      if (candidate.structureType === 'turret_base' && availableAttack > candidate.troopCount * 1.9) {
        score += 30;
      }
      if (participant._personality === 'FLANKER' && candidate.ownerId !== 'neutral') {
        score += 18;
      }

      if (score > bestScore) {
        bestScore = score;
        bestTarget = candidate;
        bestSources = nearestSources.map((s) => s.src);
      }
    }

    if (bestTarget && bestSources.length > 0) {
      dispatchFromNodes(
        state,
        fid,
        bestSources.map((s) => s.id),
        bestTarget.id
      );
    } else if (myNodes.length >= 2) {
      const nearCap = myNodes.find((n) => n.troopCount >= n.maxNativeCap * 0.72);
      if (nearCap) {
        const alliedOrOwnNodes = state.nodes.filter((n) =>
          areAlliedFactions(state, fid, n.ownerId)
        );
        const frontline = alliedOrOwnNodes
          .filter((n) => n.id !== nearCap.id)
          .sort((a, b) => {
            const minEnemyA = Math.min(
              ...nonAlliedNodes.map((e) => Math.hypot(e.center.x - a.center.x, e.center.y - a.center.y))
            );
            const minEnemyB = Math.min(
              ...nonAlliedNodes.map((e) => Math.hypot(e.center.x - b.center.x, e.center.y - b.center.y))
            );
            return minEnemyA - minEnemyB;
          })[0];

        if (frontline) {
          dispatchFromNodes(state, fid, [nearCap.id], frontline.id);
        }
      }
    }
  }
}

export function pointInPolygon(pt: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function findNodeAtPoint(nodes: PolygonMapNode[], pt: Point): PolygonMapNode | null {
  for (const node of nodes) {
    if (Math.hypot(pt.x - node.center.x, pt.y - node.center.y) <= 38) {
      return node;
    }
  }
  for (const node of nodes) {
    if (pointInPolygon(pt, node.polygon)) {
      return node;
    }
    if (node.extraPolygons && node.extraPolygons.some((ep) => pointInPolygon(pt, ep))) {
      return node;
    }
  }
  return null;
}

export function formatTroopCount(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
