import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Coins,
  Copy,
  MapPin,
  Play,
  Share2,
  Star,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { localizePlaceLabel, localizeStateName, t } from '../data/i18n';
import { FESTIVE_EVENT_MAP, PVP_ARENA_MAP } from '../data/indianMaps';
import { getDistrictSymbolGlyph, getFactionPalettes } from '../data/indianProfiles';
import {
  FriendRoomState,
  MatchFormat,
  MatchParticipant,
  PlayerProfile,
} from '../types/game';

interface MatchmakingOverlayProps {
  profile: PlayerProfile;
  participants: MatchParticipant[];
  readyToLaunch: boolean;
  matchFormat: MatchFormat;
  lobbyElapsedSec: number;
  allowFormatSwitch?: boolean;
  targetPlaceLabel?: string;
  selectedStateName?: string;
  availableStates?: string[];
  durationModeLabel?: string;
  onChangeTargetState?: (stateName: string) => void;
  onChangeFormat?: (fmt: MatchFormat) => void;
  onStartNow: () => void;
  onCancel: () => void;
}

const FORMAT_SLOTS: Record<MatchFormat, number> = {
  SOLO: 1,
  DUEL_1V1: 2,
  ARENA_4P: 4,
  TEAM_2V2: 4,
};

export const RegionalMatchmakingOverlay: React.FC<MatchmakingOverlayProps> = ({
  profile,
  participants,
  readyToLaunch,
  matchFormat,
  lobbyElapsedSec,
  allowFormatSwitch = true,
  targetPlaceLabel,
  selectedStateName,
  availableStates,
  durationModeLabel,
  onChangeTargetState,
  onChangeFormat,
  onStartNow,
  onCancel,
}) => {
  const lang = profile.language;
  const palettes = getFactionPalettes(profile, participants);
  const slotCount = FORMAT_SLOTS[matchFormat] ?? 4;
  const slots = Array.from({ length: slotCount }, (_, idx) => idx);

  const formattedClock = `00:${String(Math.min(60, lobbyElapsedSec)).padStart(2, '0')}`;
  const originLabel =
    targetPlaceLabel ??
    localizePlaceLabel(profile.districtName, profile.stateName, lang);

  const statusText = readyToLaunch
    ? t(lang, 'matchReady')
    : matchFormat !== 'SOLO' && lobbyElapsedSec < 10
      ? t(lang, 'lobbyWaitingFirst10')
      : `${t(lang, 'lobbyJoiningProgress')} (${participants.length}/${slotCount})`;

  return (
    <div className="fixed inset-0 z-50 bg-[#EEF1F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5 max-h-[94vh] overflow-y-auto">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                disabled={readyToLaunch}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t(lang, 'back')}</span>
              </button>
              <h2 className="text-2xl font-extrabold text-slate-900 font-display">
                {t(lang, 'findingOpponents')}
              </h2>
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
              <span>
                {t(lang, 'sameRegionPriority')}{' '}
                <strong className="text-slate-800">{originLabel}</strong>
                {durationModeLabel ? ` · ${durationModeLabel}` : ''}
              </span>
            </p>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2 font-mono font-bold text-slate-800 tabular-nums shrink-0">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>{formattedClock}</span>
          </div>
        </div>

        {/* State / Map Picker inside Lobby */}
        {availableStates && availableStates.length > 0 && onChangeTargetState && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <label className="text-xs font-bold text-slate-700 whitespace-nowrap">
              {t(lang, 'chooseState')}:
            </label>
            <select
              disabled={readyToLaunch}
              value={selectedStateName ?? profile.stateName}
              onChange={(e) => onChangeTargetState(e.target.value)}
              className="flex-1 sm:max-w-xs px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
            >
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {localizeStateName(st, lang)}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Match Format Selector Strip */}
        {allowFormatSwitch && onChangeFormat && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'SOLO' as MatchFormat, key: 'matchModeSolo' },
                { id: 'DUEL_1V1' as MatchFormat, key: 'matchModeDuel' },
                { id: 'ARENA_4P' as MatchFormat, key: 'matchMode4P' },
                { id: 'TEAM_2V2' as MatchFormat, key: 'matchMode2v2' },
              ]
            ).map((opt) => {
              const active = matchFormat === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={readyToLaunch}
                  onClick={() => onChangeFormat(opt.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t(lang, opt.key)}
                </button>
              );
            })}
          </div>
        )}

        {/* Lobby Status & Auto-Team Hint */}
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="font-bold text-blue-900">{statusText}</span>
          <span className="font-semibold text-emerald-700">
            {t(lang, 'autoTeamRuleHint')}
          </span>
        </div>

        {/* Regional Player Slots (1, 2, or 4 depending on mode) */}
        <div
          className={`grid gap-3.5 ${
            slotCount === 1
              ? 'grid-cols-1 max-w-md mx-auto w-full'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {slots.map((slotIdx) => {
            const p = participants[slotIdx];
            if (!p) {
              return (
                <div
                  key={slotIdx}
                  className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center gap-3.5"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-200 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-28 bg-slate-200 rounded" />
                    <div className="h-3 w-20 bg-slate-200 rounded" />
                  </div>
                </div>
              );
            }

            const fColor = palettes[p.factionId]?.baseHex ?? '#3B82F6';
            const symGlyph = getDistrictSymbolGlyph(
              p.districtSymbol,
              p.customDistrictEmoji
            );
            const locationLabel = localizePlaceLabel(
              p.districtName,
              p.stateName,
              lang
            );
            const isAlliedTeammate =
              p.factionId !== 'player' && p.teamId === 'team_player';

            return (
              <div
                key={p.id}
                className={`p-4 rounded-xl border flex items-center gap-3.5 shadow-2xs ${
                  isAlliedTeammate
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div
                  className="relative w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-base shrink-0 border-2 border-white shadow-xs"
                  style={{ backgroundColor: fColor }}
                >
                  <span>{p.avatarInitials}</span>
                  <span
                    className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-white text-slate-900 border border-slate-200 flex items-center justify-center text-xs shadow-2xs"
                    aria-hidden="true"
                  >
                    {symGlyph}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 truncate">
                      {p.displayName}
                    </span>
                    {isAlliedTeammate && (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shrink-0">
                        {t(lang, 'alliedTeam')}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5 truncate">
                    <span className="truncate font-medium">{locationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-semibold text-slate-700 shrink-0">
                      {p.mmr} MMR
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums shrink-0">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{p.stars}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            onClick={onCancel}
            disabled={readyToLaunch}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
          >
            {t(lang, 'cancel')}
          </button>
          <button
            onClick={onStartNow}
            disabled={readyToLaunch}
            className="px-6 py-2.5 rounded-xl btn-tactile-green text-white text-sm font-bold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{t(lang, 'lobbyStartNow')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface FriendLobbyModalProps {
  profile: PlayerProfile;
  room: FriendRoomState | null;
  myClientId: string | null;
  errorMsg: string | null;
  isConnected: boolean;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onSelectMap: (mapId: string) => void;
  onStartMatch: () => void;
  onStartInstantLocalFriends: (mapId: string) => void;
  onClose: () => void;
}

export const FriendLobbyOverlay: React.FC<FriendLobbyModalProps> = ({
  profile,
  room,
  myClientId,
  errorMsg,
  isConnected,
  onCreateRoom,
  onJoinRoom,
  onSelectMap,
  onStartMatch,
  onStartInstantLocalFriends,
  onClose,
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [offlineMapId, setOfflineMapId] = useState(PVP_ARENA_MAP.id);
  const lang = profile.language;
  const palettes = getFactionPalettes(profile);

  const isHost = room?.players.some((p) => p.clientId === myClientId && p.isHost) ?? false;

  const handleCopy = () => {
    if (!room) return;
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'back')}</span>
            </button>
            <Users className="w-5 h-5 text-blue-600 shrink-0" />
            <h2 className="text-lg font-bold text-slate-900 font-display truncate">
              {t(lang, 'playWithFriends')}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!room ? (
            <>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    if (isConnected) onCreateRoom();
                    else onStartInstantLocalFriends(offlineMapId);
                  }}
                  className="w-full py-3.5 px-5 rounded-xl btn-tactile-blue text-white font-bold text-base cursor-pointer"
                >
                  {t(lang, 'createRoom')}
                </button>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={t(lang, 'roomCode') + ' (e.g. IND482)'}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    maxLength={8}
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm font-bold tracking-wider uppercase focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => joinCode.trim() && onJoinRoom(joinCode.trim())}
                    disabled={!joinCode.trim() || !isConnected}
                    className="px-5 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 transition whitespace-nowrap cursor-pointer"
                  >
                    {t(lang, 'joinRoom')}
                  </button>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
                )}

                {!isConnected && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
                    <p className="text-xs text-amber-800 font-medium">
                      Offline Arena ready! Pick a map to launch a 4-player match immediately:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[PVP_ARENA_MAP, FESTIVE_EVENT_MAP].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setOfflineMapId(m.id)}
                          className={`p-2 rounded-lg text-xs font-bold border cursor-pointer ${
                            offlineMapId === m.id
                              ? 'bg-white border-amber-500 text-slate-900'
                              : 'bg-amber-100/40 border-transparent text-slate-600'
                          }`}
                        >
                          {m.fallbackName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-5">
              {/* Shareable Room Code Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500">{t(lang, 'roomCode')}</div>
                  <div className="text-2xl font-extrabold font-mono tracking-widest text-slate-900 mt-0.5">
                    {room.code}
                  </div>
                </div>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t(lang, 'copied') : t(lang, 'copyCode')}</span>
                </button>
              </div>

              <p className="text-xs text-slate-500">{t(lang, 'waitingFriends')}</p>

              {/* Map Choice (Host) */}
              {isHost && (
                <div className="grid grid-cols-2 gap-2">
                  {[PVP_ARENA_MAP, FESTIVE_EVENT_MAP].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => onSelectMap(m.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        room.mapId === m.id
                          ? 'bg-blue-50 border-blue-500 text-blue-800'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {m.fallbackName}
                    </button>
                  ))}
                </div>
              )}

              {/* Connected Players List */}
              <div className="space-y-2">
                {room.players.map((pl) => (
                  <div
                    key={pl.clientId}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: palettes[pl.factionId].baseHex }}
                      />
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {pl.displayName} {pl.isHost ? '(Host)' : ''}
                        </div>
                        <div className="text-xs text-slate-500">
                          {localizeStateName(pl.stateName, lang)}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-700">{t(lang, 'ready')}</span>
                  </div>
                ))}
              </div>

              {isHost ? (
                <button
                  onClick={onStartMatch}
                  className="w-full py-3.5 rounded-xl btn-tactile-green text-white font-bold text-base cursor-pointer"
                >
                  {t(lang, 'startMatch')}
                </button>
              ) : (
                <div className="text-center text-sm font-semibold text-slate-500 py-2">
                  Waiting for host to start the match...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BattleResultModalProps {
  profile: PlayerProfile;
  result: {
    won: boolean;
    captured: number;
    eliminated: number;
    durationSec: number;
    coinsEarned: number;
    silverEarned?: number;
    techEarned?: number;
    starsEarned: number;
    hasNextLevel: boolean;
    subtitle?: string;
    nextButtonLabel?: string;
  };
  participants?: MatchParticipant[];
  friendNames?: string[];
  onAddFriend?: (participant: MatchParticipant) => void;
  onInspectParticipant?: (participant: MatchParticipant) => void;
  onShareToWall?: () => void;
  bonusClaimed: boolean;
  onClaimBonus: () => void;
  onNextOrReplay: () => void;
  onBackToMap: () => void;
}

export const BattleResultModal: React.FC<BattleResultModalProps> = ({
  profile,
  result,
  participants = [],
  friendNames = [],
  onAddFriend,
  onInspectParticipant,
  onShareToWall,
  bonusClaimed,
  onClaimBonus,
  onNextOrReplay,
  onBackToMap,
}) => {
  const [sharedToWall, setSharedToWall] = useState(false);
  const lang = profile.language;
  const rivals = participants.filter((p) => p.factionId !== 'player');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-7 text-center space-y-4">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onBackToMap}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'back')}</span>
          </button>
        </div>
        <div
          className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
            result.won ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-3xl font-extrabold font-display text-slate-900">
            {result.won ? t(lang, 'victory') : t(lang, 'defeat')}
          </h2>
          {result.subtitle && (
            <p className="text-sm font-bold text-emerald-700 mt-1">{result.subtitle}</p>
          )}
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            {result.captured} districts captured · {result.eliminated} forces defeated ·{' '}
            {result.durationSec}s
          </p>
        </div>

        {/* Rewards Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <div className="text-xs font-semibold text-amber-700">{t(lang, 'goldCoins')}</div>
            <div className="text-2xl font-extrabold text-amber-800 font-display tabular-nums flex items-center justify-center gap-1.5 mt-0.5">
              <Coins className="w-5 h-5 text-amber-500" />
              <span>+{bonusClaimed ? result.coinsEarned * 2 : result.coinsEarned}</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <div className="text-xs font-semibold text-blue-700">Regional Stars</div>
            <div className="text-2xl font-extrabold text-blue-800 font-display tabular-nums flex items-center justify-center gap-1.5 mt-0.5">
              <Star className="w-5 h-5 fill-blue-500 text-blue-500" />
              <span>{result.starsEarned >= 0 ? `+${result.starsEarned}` : result.starsEarned}</span>
            </div>
          </div>
        </div>

        {(result.silverEarned || result.techEarned) && (
          <div className="flex items-center justify-center gap-4 text-xs font-bold text-slate-600 tabular-nums">
            {result.silverEarned ? (
              <span>
                +{result.silverEarned} {t(lang, 'silverCoins')}
              </span>
            ) : null}
            {result.techEarned ? (
              <span className="text-blue-700">
                +{result.techEarned} {t(lang, 'techTokens')}
              </span>
            ) : null}
          </div>
        )}

        {/* Match Challengers -> View Profile & Add Friend */}
        {rivals.length > 0 && onAddFriend && (
          <div className="text-left space-y-2 pt-1 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-600">Match Challengers</div>
            <div className="space-y-1.5">
              {rivals.map((rv) => {
                const isFriend = friendNames.includes(rv.displayName);
                const sym = getDistrictSymbolGlyph(rv.districtSymbol, rv.customDistrictEmoji);
                return (
                  <div
                    key={rv.id}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onInspectParticipant?.(rv)}
                      className="min-w-0 flex items-center gap-2 text-left cursor-pointer group"
                    >
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs shrink-0"
                        style={{ backgroundColor: rv.avatarBg }}
                      >
                        {sym}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                          {rv.displayName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {localizePlaceLabel(rv.districtName, rv.stateName, lang)}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={isFriend}
                      onClick={() => onAddFriend(rv)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        isFriend
                          ? 'bg-emerald-100 text-emerald-700 cursor-default'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isFriend ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>{t(lang, 'addedFriend')}</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          <span>{t(lang, 'addFriend')}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          {result.won && !bonusClaimed && (
            <button
              onClick={onClaimBonus}
              className="w-full py-3 rounded-xl btn-tactile-saffron text-white font-bold text-sm cursor-pointer"
            >
              {t(lang, 'getTriple')} (+{result.coinsEarned} Festival Bonus)
            </button>
          )}

          {onShareToWall && (
            <button
              type="button"
              disabled={sharedToWall}
              onClick={() => {
                setSharedToWall(true);
                onShareToWall();
              }}
              className={`w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                sharedToWall
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{sharedToWall ? 'Shared on Social Wall' : 'Share Result to Social Wall'}</span>
            </button>
          )}

          <button
            onClick={onNextOrReplay}
            className="w-full py-3.5 rounded-xl btn-tactile-green text-white font-bold text-base cursor-pointer"
          >
            {result.nextButtonLabel ??
              (result.won && result.hasNextLevel ? t(lang, 'nextLevel') : t(lang, 'playAgain'))}
          </button>

          <button
            onClick={onBackToMap}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            {t(lang, 'backToMap')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ExitConfirmModalProps {
  profile: PlayerProfile;
  onStay: () => void;
  onLeave: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  profile,
  onStay,
  onLeave,
}) => {
  const lang = profile.language;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-xl p-6 text-center space-y-4">
        <h3 className="text-xl font-extrabold font-display text-slate-900">
          {t(lang, 'leaveBattleTitle')}
        </h3>
        <p className="text-sm text-slate-500">{t(lang, 'leaveBattleDesc')}</p>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={onStay}
            className="py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition cursor-pointer"
          >
            {t(lang, 'stay')}
          </button>
          <button
            onClick={onLeave}
            className="py-2.5 px-4 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-sm hover:bg-red-100 transition cursor-pointer"
          >
            {t(lang, 'leave')}
          </button>
        </div>
      </div>
    </div>
  );
};
